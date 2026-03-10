import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaBed, FaBath, FaRulerCombined, FaHeart, FaRegHeart } from 'react-icons/fa';
import { getDisplayImageUrl } from '@/lib/image';
import { PROPERTY_STATUS_BADGE_STYLES, PROPERTY_STATUS_LABELS, PropertyStatus } from '@/lib/property';

export interface Property {
    id: number;
    title: string;
    description: string;
    price: number;
    address: string;
    city: string;
    propertyType: string;
    bedrooms: number;
    bathrooms: number;
    areaSize: number;
    imageUrl: string | null;
    latitude: number;
    longitude: number;
    status: PropertyStatus;
    createdAt?: string;
}

interface PropertyCardProps {
    property: Property;
    isFavorite?: boolean;
    onToggleFavorite?: (id: number) => void;
    imageLoading?: 'eager' | 'lazy';
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
    property,
    isFavorite = false,
    onToggleFavorite,
    imageLoading = 'lazy',
}) => {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(price);
    };

    const imageSrc = getDisplayImageUrl(property.imageUrl, `property-card-${property.id}`);

    return (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-lg transition-all duration-300 relative group">
            <Link href={`/properties/${property.id}`} className="block relative h-48 w-full overflow-hidden">
                <Image
                    src={imageSrc}
                    alt={property.title}
                    fill
                    unoptimized
                    loading={imageLoading}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase shadow-sm z-10">
                    {property.propertyType}
                </div>
            </Link>

            {/* Favorite Button */}
            {onToggleFavorite && (
                <button
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleFavorite(property.id); }}
                    className="absolute top-4 right-4 z-20 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow hover:bg-white transition-colors"
                >
                    {isFavorite ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-600" />}
                </button>
            )}

            <div className="p-5">
                <div className="mb-2 flex justify-between items-start">
                    <div>
                        <p className="text-xl font-bold text-gray-900">{formatPrice(property.price)}</p>
                        <p className="text-sm text-gray-500 truncate mt-1">{property.city}</p>
                    </div>
                    {property.status !== 'published' && (
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${PROPERTY_STATUS_BADGE_STYLES[property.status]}`}>
                            {PROPERTY_STATUS_LABELS[property.status]}
                        </span>
                    )}
                </div>

                <Link href={`/properties/${property.id}`}>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 hover:text-blue-600 line-clamp-1 transition-colors">
                        {property.title}
                    </h3>
                </Link>

                <div className="flex items-center justify-between text-gray-600 text-sm border-t border-gray-100 pt-4">
                    <div className="flex items-center gap-1.5" title="Bedrooms">
                        <FaBed className="text-blue-500" />
                        <span className="font-medium">{property.bedrooms}</span>
                    </div>
                    <div className="flex items-center gap-1.5" title="Bathrooms">
                        <FaBath className="text-blue-500" />
                        <span className="font-medium">{property.bathrooms}</span>
                    </div>
                    <div className="flex items-center gap-1.5" title="Area Size">
                        <FaRulerCombined className="text-blue-500" />
                        <span className="font-medium">{property.areaSize} m&sup2;</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
