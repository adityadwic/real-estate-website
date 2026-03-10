'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Property } from '@/components/PropertyCard';
import { FaBed, FaBath, FaRulerCombined, FaMapMarkerAlt, FaComments } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { getDisplayImageUrl } from '@/lib/image';
import { PROPERTY_STATUS_BADGE_STYLES, PROPERTY_STATUS_LABELS } from '@/lib/property';

const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const MapUpdater = dynamic(() => import('@/components/MapUtils').then(mod => mod.MapUpdater), { ssr: false });

export default function PropertyDetailPage() {
    const params = useParams();
    const id = params.id as string;
    const router = useRouter();
    const { user } = useAuth();

    const [property, setProperty] = useState<Property & { agent?: { name: string, email: string } } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const res = await api.get(`/properties/${id}`);
                setProperty(res.data);
            } catch (error) {
                console.error('Error fetching property data:', error);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchProperty();
    }, [id]);

    const handleChatClick = async () => {
        if (property?.status !== 'published') {
            return;
        }

        if (!user) {
            router.push('/login');
            return;
        }

        // In a full app, this would redirect to a unified chat interface.
        // Given the MVP nature, we will show a placeholder UI or a modal, or redirect to a dedicated chat page for this property.
        // For now, let's redirect to a dedicated chat route (we will create it).
        router.push(`/chat/${id}`);
    };

    if (loading) {
        return (
            <div className="flex-1 bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 overflow-y-auto w-full animate-pulse">
                <div className="max-w-5xl mx-auto space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border">
                        <div className="h-[400px] w-full bg-gray-200" />
                        <div className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div className="space-y-3 w-1/2">
                                <div className="h-10 bg-gray-200 rounded w-1/2" />
                                <div className="h-6 bg-gray-200 rounded w-3/4" />
                            </div>
                            <div className="h-12 bg-gray-200 rounded w-48" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!property) {
        return <div className="flex-1 flex justify-center items-center h-full"><p className="text-xl text-gray-500">Property not found.</p></div>;
    }

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(price);
    };

    const isContactDisabled = property.status !== 'published';

    return (
        <div className="flex-1 bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 overflow-y-auto">
            <div className="max-w-5xl mx-auto space-y-6">

                {/* Header & Main Image */}
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden border">
                    <div className="h-[400px] w-full relative bg-gray-200">
                        <Image
                            src={getDisplayImageUrl(property.imageUrl, `property-detail-${property.id}`)}
                            alt={property.title}
                            fill
                            unoptimized
                            className="object-cover"
                            sizes="(max-width: 1024px) 100vw, 1024px"
                            priority
                        />
                        <div className="absolute top-4 left-4 bg-blue-600 text-white px-4 py-2 rounded-full font-bold shadow-md z-10">
                            {property.propertyType.toUpperCase()}
                        </div>
                        <div className={`absolute top-4 right-4 px-4 py-2 rounded-full font-bold shadow-md z-10 ${PROPERTY_STATUS_BADGE_STYLES[property.status]}`}>
                            {PROPERTY_STATUS_LABELS[property.status]}
                        </div>
                        <div className="absolute bottom-4 left-4">
                            <h1 className="text-3xl font-extrabold text-white bg-black/50 px-4 py-2 rounded-lg inline-block backdrop-blur-sm">
                                {property.title}
                            </h1>
                        </div>
                    </div>

                    <div className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <p className="text-4xl font-bold text-blue-600 mb-2">{formatPrice(property.price)}</p>
                            <div className="flex items-center text-gray-600 gap-2">
                                <FaMapMarkerAlt className="text-red-500" />
                                <span>{property.address}, {property.city}</span>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleChatClick}
                                disabled={isContactDisabled}
                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-sm transition-colors disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600"
                            >
                                <FaComments className="text-xl" />
                                {isContactDisabled ? 'Listing Not Available' : 'Chat with Agent'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Layout Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* Main Info Column */}
                    <div className="md:col-span-2 space-y-6">

                        {/* Features Box */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border flex justify-around items-center">
                            <div className="flex flex-col items-center gap-2">
                                <div className="bg-blue-50 p-3 rounded-full text-blue-600 text-2xl">
                                    <FaBed />
                                </div>
                                <span className="font-bold text-gray-800">{property.bedrooms} Beds</span>
                            </div>
                            <div className="w-px h-12 bg-gray-200"></div>
                            <div className="flex flex-col items-center gap-2">
                                <div className="bg-blue-50 p-3 rounded-full text-blue-600 text-2xl">
                                    <FaBath />
                                </div>
                                <span className="font-bold text-gray-800">{property.bathrooms} Baths</span>
                            </div>
                            <div className="w-px h-12 bg-gray-200"></div>
                            <div className="flex flex-col items-center gap-2">
                                <div className="bg-blue-50 p-3 rounded-full text-blue-600 text-2xl">
                                    <FaRulerCombined />
                                </div>
                                <span className="font-bold text-gray-800">{property.areaSize} m&sup2;</span>
                            </div>
                        </div>

                        {/* Description Box */}
                        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">Description</h2>
                            <div className="prose prose-blue max-w-none text-gray-700">
                                <p className="whitespace-pre-line">{property.description}</p>
                            </div>
                        </div>

                    </div>

                    {/* Sidebar Area */}
                    <div className="space-y-6">

                        {/* Agent Info Panel */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border">
                            <h3 className="font-bold text-gray-900 mb-4">Listed By</h3>
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center text-xl font-bold text-gray-500">
                                    {property.agent?.name?.charAt(0).toUpperCase() || 'A'}
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800">{property.agent?.name || 'Agent User'}</p>
                                    <p className="text-sm text-gray-500">{property.agent?.email}</p>
                                </div>
                            </div>
                            <button
                                onClick={handleChatClick}
                                disabled={isContactDisabled}
                                className="w-full mt-6 bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                            >
                                {isContactDisabled ? 'Unavailable for Inquiry' : 'Send Message'}
                            </button>
                            {isContactDisabled && (
                                <p className="mt-3 text-xs text-gray-500">
                                    This listing is currently {PROPERTY_STATUS_LABELS[property.status].toLowerCase()} and no longer accepting new inquiries.
                                </p>
                            )}
                        </div>

                        {/* Small Map View */}
                        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden h-[300px] z-0">
                            <MapContainer
                                center={[property.latitude, property.longitude]}
                                zoom={15}
                                scrollWheelZoom={false}
                                className="w-full h-full"
                            >
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <MapUpdater />
                                <Marker position={[property.latitude, property.longitude]} />
                            </MapContainer>
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );
}
