'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { PropertyCard, Property } from '@/components/PropertyCard';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function FavoritesPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        } else if (user) {
            fetchFavorites();
        }
    }, [user, authLoading, router]);

    const fetchFavorites = async () => {
        setLoading(true);
        try {
            const res = await api.get('/properties/saved/me');
            setProperties(res.data);
        } catch (error) {
            console.error('Failed to load favorites', error);
            toast.error('Could not load your saved properties.');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleFavorite = async (id: number) => {
        try {
            const res = await api.post(`/properties/${id}/favorite`);
            if (!res.data.isSaved) {
                // Remove from local state
                setProperties(prev => prev.filter(p => p.id !== id));
                toast.success('Removed from favorites', { icon: '💔' });
            } else {
                // If added back (edge case), re-fetch
                fetchFavorites();
                toast.success('Added to favorites');
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to update favorites');
        }
    };

    if (authLoading || loading) {
        return (
            <div className="flex-1 bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto space-y-8">
                    <div className="h-8 w-64 bg-gray-200 animate-pulse rounded"></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map(n => (
                            <div key={n} className="bg-white rounded-xl shadow-sm border h-80 animate-pulse"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-900">Your Saved Properties</h1>
                    <span className="bg-blue-100 text-blue-800 font-bold px-3 py-1 rounded-full">{properties.length}</span>
                </div>

                {properties.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border p-12 text-center flex flex-col items-center justify-center">
                        <div className="text-6xl mb-4">🏠</div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">No saved properties yet</h2>
                        <p className="text-gray-500 mb-6 max-w-md mx-auto">
                            When you find a property you like, click the heart icon, and it will be saved here for you to check out later.
                        </p>
                        <button
                            onClick={() => router.push('/')}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition-colors"
                        >
                            Explore Properties
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {properties.map(property => (
                            <PropertyCard
                                key={property.id}
                                property={property}
                                isFavorite={true}
                                onToggleFavorite={handleToggleFavorite}
                                imageLoading={properties.indexOf(property) < 4 ? 'eager' : 'lazy'}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
