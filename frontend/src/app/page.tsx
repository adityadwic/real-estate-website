'use client';

import React, { useEffect, useState } from 'react';
import { PropertyCard, Property } from '@/components/PropertyCard';
import api from '@/lib/api';
import { getDisplayImageUrl } from '@/lib/image';
import dynamic from 'next/dynamic';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

const PAGE_SIZE = 6;

type PaginationState = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const defaultPagination: PaginationState = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
};

type PropertyListResponse = {
  items: Property[];
  pagination: PaginationState;
};

type SearchFilters = {
  minPrice: string;
  maxPrice: string;
  city: string;
  propertyType: string;
  minBedrooms: string;
  minBathrooms: string;
  sort: string;
};

const defaultFilters: SearchFilters = {
  minPrice: '',
  maxPrice: '',
  city: '',
  propertyType: 'all',
  minBedrooms: 'any',
  minBathrooms: 'any',
  sort: 'newest',
};

// Next.js requires dynamic import with ssr: false for react-leaflet components
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => {
    import('leaflet').then((L) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: '/marker-icon-2x.png',
        iconUrl: '/marker-icon.png',
        shadowUrl: '/marker-shadow.png',
      });
    });
    return mod.MapContainer;
  }),
  { ssr: false, loading: () => <div className="w-full h-full bg-blue-50 flex items-center justify-center text-blue-400">Loading Map...</div> }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);
const MapUpdater = dynamic(
  () => import('@/components/MapUtils').then((mod) => mod.MapUpdater),
  { ssr: false }
);

export default function Home() {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedPropertyIds, setSavedPropertyIds] = useState<number[]>([]);
  const [pagination, setPagination] = useState<PaginationState>(defaultPagination);

  const [minPrice, setMinPrice] = useState(defaultFilters.minPrice);
  const [maxPrice, setMaxPrice] = useState(defaultFilters.maxPrice);
  const [city, setCity] = useState(defaultFilters.city);
  const [propertyType, setPropertyType] = useState(defaultFilters.propertyType);
  const [minBedrooms, setMinBedrooms] = useState(defaultFilters.minBedrooms);
  const [minBathrooms, setMinBathrooms] = useState(defaultFilters.minBathrooms);
  const [sort, setSort] = useState(defaultFilters.sort);

  const defaultCenter: [number, number] = [-6.200000, 106.816666];
  const [mapCenter, setMapCenter] = useState<[number, number]>(defaultCenter);

  const fetchProperties = async (page = 1, overrides?: Partial<SearchFilters>) => {
    setLoading(true);

    const activeFilters = {
      minPrice,
      maxPrice,
      city,
      propertyType,
      minBedrooms,
      minBathrooms,
      sort,
      ...overrides,
    };

    try {
      const params: Record<string, string | number> = {
        page,
        limit: PAGE_SIZE,
        sort: activeFilters.sort,
      };

      if (activeFilters.minPrice) params.minPrice = activeFilters.minPrice;
      if (activeFilters.maxPrice) params.maxPrice = activeFilters.maxPrice;
      if (activeFilters.city) params.city = activeFilters.city;
      if (activeFilters.propertyType !== 'all') params.type = activeFilters.propertyType;
      if (activeFilters.minBedrooms !== 'any') params.minBedrooms = activeFilters.minBedrooms;
      if (activeFilters.minBathrooms !== 'any') params.minBathrooms = activeFilters.minBathrooms;

      const res = await api.get<PropertyListResponse>('/properties', { params });
      setProperties(res.data.items);
      setPagination(res.data.pagination);

      if (res.data.items.length > 0) {
        setMapCenter([res.data.items[0].latitude, res.data.items[0].longitude]);
      } else {
        setMapCenter(defaultCenter);
      }
    } catch (error) {
      console.error('Error fetching properties', error);
      toast.error('Failed to load properties.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) {
      api.get('/properties/saved/me').then((res) => {
        setSavedPropertyIds(res.data.map((p: Property) => p.id));
      }).catch((err) => console.error(err));
    } else {
      setSavedPropertyIds([]);
    }
  }, [user]);

  const handleToggleFavorite = async (id: number) => {
    if (!user) {
      toast.error('Please login to save properties');
      return;
    }

    const isCurrentlySaved = savedPropertyIds.includes(id);
    setSavedPropertyIds((prev) =>
      isCurrentlySaved ? prev.filter((pid) => pid !== id) : [...prev, id]
    );

    try {
      const res = await api.post(`/properties/${id}/favorite`);
      if (res.data.isSaved) {
        toast.success(res.data.message);
      } else {
        toast.success(res.data.message, { icon: '💔' });
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to update favorites');
      setSavedPropertyIds((prev) =>
        isCurrentlySaved ? [...prev, id] : prev.filter((pid) => pid !== id)
      );
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProperties(1);
  };

  const handleReset = () => {
    setMinPrice(defaultFilters.minPrice);
    setMaxPrice(defaultFilters.maxPrice);
    setCity(defaultFilters.city);
    setPropertyType(defaultFilters.propertyType);
    setMinBedrooms(defaultFilters.minBedrooms);
    setMinBathrooms(defaultFilters.minBathrooms);
    setSort(defaultFilters.sort);
    fetchProperties(1, defaultFilters);
  };

  const resultStart = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const resultEnd = pagination.total === 0 ? 0 : Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <div className="flex flex-col md:flex-row flex-1 h-[calc(100vh-64px)] overflow-hidden">
      <div className="w-full md:w-1/2 lg:w-2/5 flex flex-col bg-white border-r shadow-z-10 z-10 overflow-hidden">
        <div className="p-4 bg-white border-b shadow-sm z-20">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-xl font-bold text-gray-800">Find Properties</h1>
              <p className="text-sm text-gray-500 mt-1">Search published listings with richer filters.</p>
            </div>
            <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {pagination.total} listings
            </div>
          </div>

          <form onSubmit={handleSearch} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="City (e.g. Jakarta)"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <select
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="house">House</option>
                <option value="apartment">Apartment</option>
                <option value="land">Land</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="Min Price"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                type="number"
                placeholder="Max Price"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <select
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
                value={minBedrooms}
                onChange={(e) => setMinBedrooms(e.target.value)}
              >
                <option value="any">Any Beds</option>
                <option value="1">1+ Beds</option>
                <option value="2">2+ Beds</option>
                <option value="3">3+ Beds</option>
                <option value="4">4+ Beds</option>
              </select>
              <select
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
                value={minBathrooms}
                onChange={(e) => setMinBathrooms(e.target.value)}
              >
                <option value="any">Any Baths</option>
                <option value="1">1+ Baths</option>
                <option value="2">2+ Baths</option>
                <option value="3">3+ Baths</option>
              </select>
              <select
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Area: Largest</option>
                <option value="area_asc">Area: Smallest</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition"
              >
                Search
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition"
              >
                Reset
              </button>
            </div>
          </form>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-sm text-gray-500 font-medium">
              Showing {resultStart}-{resultEnd} of {pagination.total}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              Page {pagination.page} / {pagination.totalPages}
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white p-4 rounded-xl shadow-sm animate-pulse h-48"></div>
              ))}
            </div>
          ) : properties.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {properties.map((property, index) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isFavorite={savedPropertyIds.includes(property.id)}
                    onToggleFavorite={handleToggleFavorite}
                    imageLoading={index < 4 ? 'eager' : 'lazy'}
                  />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3">
                  <button
                    type="button"
                    disabled={!pagination.hasPreviousPage}
                    onClick={() => fetchProperties(pagination.page - 1)}
                    className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 transition enabled:hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <div className="text-sm text-gray-500">
                    Page <span className="font-semibold text-gray-900">{pagination.page}</span> of {pagination.totalPages}
                  </div>
                  <button
                    type="button"
                    disabled={!pagination.hasNextPage}
                    onClick={() => fetchProperties(pagination.page + 1)}
                    className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 transition enabled:hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No published properties match your search.</p>
            </div>
          )}
        </div>
      </div>

      <div className="w-full md:w-1/2 lg:w-3/5 h-64 md:h-auto relative z-0">
        <MapContainer center={defaultCenter} zoom={13} scrollWheelZoom={true} className="w-full h-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapUpdater center={mapCenter} />

          {properties.map((property) => (
            <Marker key={property.id} position={[property.latitude, property.longitude]}>
              <Popup>
                <div className="w-48 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getDisplayImageUrl(property.imageUrl, `map-popup-${property.id}`)}
                    alt={property.title}
                    className="w-full h-24 object-cover"
                  />
                  <div className="p-2">
                    <p className="font-bold text-sm truncate">{property.title}</p>
                    <p className="text-blue-600 font-semibold mb-1">
                      Rp {(property.price / 1000000).toFixed(0)}M
                    </p>
                    <a href={`/properties/${property.id}`} className="text-xs text-center block w-full bg-blue-50 text-blue-700 py-1 rounded hover:bg-blue-100 transition">View Details</a>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
