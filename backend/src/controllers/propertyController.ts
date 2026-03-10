import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const VALID_PROPERTY_STATUSES = ['draft', 'published', 'sold', 'rented', 'archived'] as const;
const VALID_SORT_OPTIONS = ['newest', 'oldest', 'price_asc', 'price_desc', 'area_asc', 'area_desc'] as const;

const isValidStatus = (value: string): value is (typeof VALID_PROPERTY_STATUSES)[number] => {
  return VALID_PROPERTY_STATUSES.includes(value as (typeof VALID_PROPERTY_STATUSES)[number]);
};

const getRequestedStatuses = (value: unknown) => {
  if (!value) {
    return [];
  }

  return String(value)
    .split(',')
    .map((status) => status.trim().toLowerCase())
    .filter(isValidStatus);
};

const getSortOrder = (sortValue: unknown) => {
  const sort = String(sortValue || 'newest');

  if (!VALID_SORT_OPTIONS.includes(sort as (typeof VALID_SORT_OPTIONS)[number])) {
    return { createdAt: 'desc' as const };
  }

  switch (sort) {
    case 'oldest':
      return { createdAt: 'asc' as const };
    case 'price_asc':
      return { price: 'asc' as const };
    case 'price_desc':
      return { price: 'desc' as const };
    case 'area_asc':
      return { areaSize: 'asc' as const };
    case 'area_desc':
      return { areaSize: 'desc' as const };
    case 'newest':
    default:
      return { createdAt: 'desc' as const };
  }
};

const getPagination = (pageValue: unknown, limitValue: unknown) => {
  const page = Math.max(1, Number.parseInt(String(pageValue || '1'), 10) || 1);
  const limit = Math.min(24, Math.max(1, Number.parseInt(String(limitValue || '6'), 10) || 6));

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const buildPropertyFilters = (query: Request['query'], options?: { createdBy?: number; includeAllStatuses?: boolean }) => {
  const { minPrice, maxPrice, city, type, minBedrooms, minBathrooms, status } = query;
  const filterOptions: Record<string, unknown> = {};

  if (typeof options?.createdBy === 'number') {
    filterOptions.createdBy = options.createdBy;
  }

  if (minPrice || maxPrice) {
    filterOptions.price = {};
    if (minPrice) {
      (filterOptions.price as Record<string, number>).gte = Number(minPrice);
    }
    if (maxPrice) {
      (filterOptions.price as Record<string, number>).lte = Number(maxPrice);
    }
  }

  if (city) {
    filterOptions.city = {
      contains: String(city).trim(),
    };
  }

  if (type) {
    filterOptions.propertyType = String(type);
  }

  if (minBedrooms) {
    filterOptions.bedrooms = {
      gte: Number(minBedrooms),
    };
  }

  if (minBathrooms) {
    filterOptions.bathrooms = {
      gte: Number(minBathrooms),
    };
  }

  const requestedStatuses = getRequestedStatuses(status);
  if (requestedStatuses.length > 0) {
    filterOptions.status = { in: requestedStatuses };
  } else if (!options?.includeAllStatuses) {
    filterOptions.status = 'published';
  }

  return filterOptions;
};

const getListResponse = async (query: Request['query'], options?: { createdBy?: number; includeAllStatuses?: boolean }) => {
  const where = buildPropertyFilters(query, options);
  const { page, limit, skip } = getPagination(query.page, query.limit);
  const orderBy = getSortOrder(query.sort);

  const [items, total] = await Promise.all([
    prisma.property.findMany({
      where,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.property.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasNextPage: skip + items.length < total,
      hasPreviousPage: page > 1,
    },
  };
};

export const createProperty = async (req: any, res: Response) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'agent') {
      return res.status(403).json({ error: 'Only agents or admins can create properties' });
    }

    const { title, description, price, address, city, propertyType, bedrooms, bathrooms, areaSize, status, imageUrl, latitude, longitude } = req.body;
    const normalizedStatus = isValidStatus(String(status || '').toLowerCase()) ? String(status).toLowerCase() : 'published';

    const property = await prisma.property.create({
      data: {
        title,
        description,
        price: Number(price),
        address,
        city,
        propertyType: propertyType || 'house',
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        areaSize: Number(areaSize),
        status: normalizedStatus,
        imageUrl,
        latitude: Number(latitude),
        longitude: Number(longitude),
        createdBy: req.user.id
      }
    });

    res.status(201).json(property);
  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getProperties = async (req: Request, res: Response) => {
  try {
    const response = await getListResponse(req.query);
    res.json(response);
  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyProperties = async (req: any, res: Response) => {
  try {
    const response = await getListResponse(req.query, {
      createdBy: req.user.id,
      includeAllStatuses: true,
    });

    res.json(response);
  } catch (error) {
    console.error('Get my properties error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPropertyById = async (req: Request, res: Response) => {
  try {
    const propertyId = Number(req.params.id);
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        agent: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    res.json(property);
  } catch (error) {
    console.error('Get property by id error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateProperty = async (req: any, res: Response) => {
  try {
    const propertyId = Number(req.params.id);
    const existing = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!existing) return res.status(404).json({ error: 'Property not found' });
    
    if (req.user.role !== 'admin' && existing.createdBy !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to edit this property' });
    }

    const { title, description, price, address, city, propertyType, bedrooms, bathrooms, areaSize, status, imageUrl, latitude, longitude } = req.body;
    const normalizedStatus = isValidStatus(String(status || '').toLowerCase()) ? String(status).toLowerCase() : existing.status;
    
    const updated = await prisma.property.update({
      where: { id: propertyId },
      data: {
        title, description, price: Number(price), address, city, propertyType,
        bedrooms: Number(bedrooms), bathrooms: Number(bathrooms), areaSize: Number(areaSize),
        status: normalizedStatus,
        imageUrl, latitude: Number(latitude), longitude: Number(longitude)
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteProperty = async (req: any, res: Response) => {
  try {
    const propertyId = Number(req.params.id);
    const existing = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!existing) return res.status(404).json({ error: 'Property not found' });
    
    if (req.user.role !== 'admin' && existing.createdBy !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this property' });
    }

    await prisma.property.delete({ where: { id: propertyId } });
    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const toggleFavorite = async (req: any, res: Response) => {
  try {
    const propertyId = Number(req.params.id);
    const userId = req.user.id;

    const existing = await prisma.savedProperty.findUnique({
      where: { userId_propertyId: { userId, propertyId } }
    });

    if (existing) {
      await prisma.savedProperty.delete({ where: { id: existing.id } });
      res.json({ message: 'Removed from favorites', isSaved: false });
    } else {
      await prisma.savedProperty.create({ data: { userId, propertyId } });
      res.json({ message: 'Added to favorites', isSaved: true });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getFavorites = async (req: any, res: Response) => {
  try {
    const favorites = await prisma.savedProperty.findMany({
      where: { userId: req.user.id },
      include: { property: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(favorites.map(f => f.property));
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
