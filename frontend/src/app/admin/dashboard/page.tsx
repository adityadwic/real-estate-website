'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Property } from '@/components/PropertyCard';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-hot-toast';
import Image from 'next/image';
import { getDisplayImageUrl } from '@/lib/image';
import { PROPERTY_STATUSES, PROPERTY_STATUS_BADGE_STYLES, PROPERTY_STATUS_LABELS, PropertyStatus } from '@/lib/property';

const PAGE_SIZE = 8;

const propertySchema = z.object({
    title: z.string().min(5, 'Title must be at least 5 characters'),
    price: z.coerce.number().min(1, 'Price must be greater than 0'),
    address: z.string().min(5, 'Address is required'),
    city: z.string().min(2, 'City is required'),
    propertyType: z.string().min(1, 'Property type is required'),
    bedrooms: z.coerce.number().min(0, 'Cannot be negative'),
    bathrooms: z.coerce.number().min(0, 'Cannot be negative'),
    areaSize: z.coerce.number().min(1, 'Area size must be positive'),
    status: z.enum(PROPERTY_STATUSES),
    imageUrl: z.string().url('Must be a valid URL').or(z.literal('')),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
    description: z.string().optional(),
});

type PaginationState = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
};

type PropertyListResponse = {
    items: Property[];
    pagination: PaginationState;
};

const defaultPagination: PaginationState = {
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
};

export default function AdminDashboard() {
    const { user, loading: authLoading, logout } = useAuth();
    const router = useRouter();

    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [statusFilter, setStatusFilter] = useState<'all' | PropertyStatus>('all');
    const [sort, setSort] = useState('newest');
    const [pagination, setPagination] = useState<PaginationState>(defaultPagination);

    type PropertyFormValues = z.infer<typeof propertySchema>;

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PropertyFormValues>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(propertySchema) as any,
        defaultValues: {
            propertyType: 'house',
            status: 'published',
            latitude: -6.200,
            longitude: 106.816,
        }
    });

    const fetchProperties = async (page = 1, overrides?: { statusFilter?: 'all' | PropertyStatus; sort?: string }) => {
        setLoading(true);

        const activeStatusFilter = overrides?.statusFilter ?? statusFilter;
        const activeSort = overrides?.sort ?? sort;

        try {
            const params: Record<string, string | number> = {
                page,
                limit: PAGE_SIZE,
                sort: activeSort,
            };

            if (activeStatusFilter !== 'all') {
                params.status = activeStatusFilter;
            }

            const res = await api.get<PropertyListResponse>('/properties/mine', { params });
            setProperties(res.data.items);
            setPagination(res.data.pagination);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load properties');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!authLoading) {
            if (!user || (user.role !== 'admin' && user.role !== 'agent')) {
                router.push('/');
            } else {
                fetchProperties(1);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, authLoading, router]);

    const handleOpenAdd = () => {
        reset({
            propertyType: 'house',
            status: 'published',
            latitude: -6.2,
            longitude: 106.816,
            title: '',
            price: 0,
            address: '',
            city: '',
            bedrooms: 1,
            bathrooms: 1,
            areaSize: 60,
            imageUrl: '',
            description: '',
        });
        setEditId(null);
        setIsAdding(!isAdding);
    };

    const handleEdit = (p: Property) => {
        setEditId(p.id);
        const data: PropertyFormValues = {
            title: p.title,
            price: p.price,
            address: p.address,
            city: p.city,
            propertyType: p.propertyType,
            bedrooms: p.bedrooms,
            bathrooms: p.bathrooms,
            areaSize: p.areaSize,
            status: p.status,
            imageUrl: p.imageUrl || '',
            latitude: p.latitude,
            longitude: p.longitude,
            description: p.description
        };
        reset(data);
        setIsAdding(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this property?')) return;

        const toastId = toast.loading('Deleting property...');
        try {
            await api.delete(`/properties/${id}`);
            toast.success('Property deleted successfully', { id: toastId });

            const nextPage = pagination.page > 1 && properties.length === 1 ? pagination.page - 1 : pagination.page;
            fetchProperties(nextPage);
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete property', { id: toastId });
        }
    };

    const onSubmit = async (data: PropertyFormValues) => {
        const toastId = toast.loading(editId ? 'Updating property...' : 'Creating property...');
        try {
            if (editId) {
                await api.put(`/properties/${editId}`, data);
                toast.success('Property updated successfully', { id: toastId });
            } else {
                await api.post('/properties', data);
                toast.success('Property created successfully', { id: toastId });
            }
            setIsAdding(false);
            setEditId(null);
            reset({
                propertyType: 'house',
                status: 'published',
                latitude: -6.2,
                longitude: 106.816,
            });
            fetchProperties(1);
        } catch (error) {
            console.error(error);
            toast.error(editId ? 'Failed to update property' : 'Failed to create property', { id: toastId });
        }
    };

    const handleStatusFilterChange = (nextStatus: 'all' | PropertyStatus) => {
        setStatusFilter(nextStatus);
        fetchProperties(1, { statusFilter: nextStatus });
    };

    const handleSortChange = (nextSort: string) => {
        setSort(nextSort);
        fetchProperties(1, { sort: nextSort });
    };

    if (authLoading || loading) {
        return <div className="p-8 text-center text-xl font-bold flex items-center justify-center h-screen"><span className="animate-pulse">Loading Dashboard...</span></div>;
    }

    return (
        <div className="flex-1 bg-gray-50 min-h-screen">
            <div className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row justify-between items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Agent Dashboard</h1>
                        <p className="text-sm text-gray-500">Welcome back, {user?.name}. Manage listing status, sorting, and visibility from one place.</p>
                    </div>
                    <div className="flex gap-4 relative z-10">
                        <button
                            type="button"
                            onClick={handleOpenAdd}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition cursor-pointer"
                        >
                            {isAdding ? 'Cancel' : '+ Add New Listing'}
                        </button>
                        <button
                            type="button"
                            onClick={logout}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-medium transition cursor-pointer"
                        >
                            Log Out
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {isAdding && (
                    <div className="bg-white p-6 rounded-xl shadow-md mb-8 border border-blue-100 transition-all">
                        <h2 className="text-xl font-bold mb-4">{editId ? 'Edit Property Listing' : 'Create New Property Listing'}</h2>
                        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <input {...register('title')} placeholder="Title" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
                            </div>
                            <div>
                                <input type="number" {...register('price')} placeholder="Price (IDR)" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
                            </div>
                            <div>
                                <input {...register('address')} placeholder="Address" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                            </div>
                            <div>
                                <input {...register('city')} placeholder="City" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                            </div>

                            <div className="flex gap-2">
                                <div className="w-1/3">
                                    <input type="number" {...register('bedrooms')} placeholder="Beds" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                    {errors.bedrooms && <p className="text-red-500 text-xs mt-1">{errors.bedrooms.message}</p>}
                                </div>
                                <div className="w-1/3">
                                    <input type="number" {...register('bathrooms')} placeholder="Baths" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                    {errors.bathrooms && <p className="text-red-500 text-xs mt-1">{errors.bathrooms.message}</p>}
                                </div>
                                <div className="w-1/3">
                                    <input type="number" {...register('areaSize')} placeholder="Area (m2)" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                    {errors.areaSize && <p className="text-red-500 text-xs mt-1">{errors.areaSize.message}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <select {...register('propertyType')} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 bg-white">
                                        <option value="house">House</option>
                                        <option value="apartment">Apartment</option>
                                        <option value="land">Land</option>
                                    </select>
                                    {errors.propertyType && <p className="text-red-500 text-xs mt-1">{errors.propertyType.message}</p>}
                                </div>
                                <div>
                                    <select {...register('status')} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 bg-white">
                                        {PROPERTY_STATUSES.map((status) => (
                                            <option key={status} value={status}>
                                                {PROPERTY_STATUS_LABELS[status]}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.status && <p className="text-red-500 text-xs mt-1">{errors.status.message}</p>}
                                </div>
                            </div>

                            <div>
                                <input {...register('imageUrl')} placeholder="Image URL (Unsplash link works best)" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                {errors.imageUrl && <p className="text-red-500 text-xs mt-1">{errors.imageUrl.message}</p>}
                            </div>

                            <div className="flex gap-2">
                                <div className="w-1/2">
                                    <input type="number" step="any" {...register('latitude')} placeholder="Latitude (-6.2)" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                    {errors.latitude && <p className="text-red-500 text-xs mt-1">{errors.latitude.message}</p>}
                                </div>
                                <div className="w-1/2">
                                    <input type="number" step="any" {...register('longitude')} placeholder="Longitude (106.8)" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                    {errors.longitude && <p className="text-red-500 text-xs mt-1">{errors.longitude.message}</p>}
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <textarea {...register('description')} placeholder="Description" rows={3} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" />
                                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
                            </div>

                            <div className="md:col-span-2 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsAdding(false)} className="text-gray-600 px-4 py-2 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" disabled={isSubmitting} className="bg-blue-600 text-white px-8 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:bg-blue-400 min-w-[150px]">
                                    {isSubmitting ? 'Saving...' : (editId ? 'Update Listing' : 'Submit Listing')}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="bg-white rounded-xl shadow-md overflow-hidden border">
                    <div className="px-6 py-4 border-b bg-gray-50 flex flex-col lg:flex-row justify-between items-center gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-gray-800">Your Active Listings</h2>
                            <p className="text-sm text-gray-500">
                                Showing page {pagination.page} of {pagination.totalPages} · {pagination.total} total listings
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                            <select
                                value={statusFilter}
                                onChange={(e) => handleStatusFilterChange(e.target.value as 'all' | PropertyStatus)}
                                className="rounded-lg border px-3 py-2 text-sm bg-white"
                            >
                                <option value="all">All Statuses</option>
                                {PROPERTY_STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {PROPERTY_STATUS_LABELS[status]}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={sort}
                                onChange={(e) => handleSortChange(e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm bg-white"
                            >
                                <option value="newest">Newest</option>
                                <option value="oldest">Oldest</option>
                                <option value="price_asc">Price: Low to High</option>
                                <option value="price_desc">Price: High to Low</option>
                                <option value="area_desc">Area: Largest</option>
                                <option value="area_asc">Area: Smallest</option>
                            </select>
                        </div>
                    </div>

                    {properties.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            No listings match the current filter. Try a different status or create a new listing.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property Name</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (Rp)</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {properties.map((p) => (
                                        <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 flex-shrink-0 relative">
                                                        <Image unoptimized fill sizes="40px" className="rounded-md object-cover border" src={getDisplayImageUrl(p.imageUrl, `dashboard-thumb-${p.id}`)} alt={p.title} />
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{p.title}</div>
                                                        <div className="text-sm text-gray-500 capitalize">{p.propertyType}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${PROPERTY_STATUS_BADGE_STYLES[p.status]}`}>
                                                    {PROPERTY_STATUS_LABELS[p.status]}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {p.city}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                                {(p.price / 1000000).toLocaleString('id-ID')} Jt
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3 relative z-10">
                                                <a href={`/properties/${p.id}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-900 cursor-pointer">View</a>
                                                <button type="button" onClick={() => handleEdit(p)} className="text-orange-500 hover:text-orange-700 cursor-pointer">Edit</button>
                                                <button type="button" onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-900 cursor-pointer">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between gap-3 border-t bg-white px-6 py-4">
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
                </div>
            </div>
        </div>
    );
}
