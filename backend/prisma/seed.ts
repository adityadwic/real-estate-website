import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const propertyImages = [
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1600585154526-990dced4ea0d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1628624747186-a941c476b7ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
];

const cities = ['Jakarta Selatan', 'Jakarta Pusat', 'Jakarta Barat', 'Bali', 'Bandung', 'Surabaya'];
const types: ('house' | 'apartment' | 'land')[] = ['house', 'house', 'apartment', 'house', 'apartment', 'land'];
const statuses = ['published', 'published', 'published', 'published', 'sold', 'rented', 'draft', 'archived'];

const generateRandomProperty = (adminId: number) => {
    const isLuxury = Math.random() > 0.5;
    const type = types[Math.floor(Math.random() * types.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];
    const beds = type === 'land' ? 0 : Math.floor(Math.random() * 4) + 1;
    const baths = type === 'land' ? 0 : Math.floor(Math.random() * 3) + 1;
    
    let priceMultiplier = 1;
    if (city === 'Jakarta Selatan') priceMultiplier = 2;
    if (city === 'Bali') priceMultiplier = 1.5;

    const basePrice = Math.floor(Math.random() * 2000000000) + 500000000;
    const price = isLuxury ? basePrice * 2 * priceMultiplier : basePrice * priceMultiplier;

    const titles = [
        `Beautiful ${type} in the heart of ${city}`,
        `Modern Minimalist ${type}`,
        `Affordable ${type} near downtown`,
        `Luxury ${type} with amazing view`,
        `Spacious ${type} perfect for family`,
        `Cozy and aesthetic ${type}`,
        `Investment Opportunity: ${type} in ${city}`
    ];
    
    return {
        title: titles[Math.floor(Math.random() * titles.length)],
        description: `This is a highly sought-after ${type} located in ${city}. It features modern amenities, great neighborhood, and excellent investment potential. Contact us today for a viewing!`,
        price: Math.floor(price),
        address: `Jl. Random Street No. ${Math.floor(Math.random() * 100)}`,
        city: city,
        propertyType: type,
        bedrooms: beds,
        bathrooms: baths,
        areaSize: type === 'land' ? Math.floor(Math.random() * 400 + 100) : Math.floor(Math.random() * 150 + 40),
        status: statuses[Math.floor(Math.random() * statuses.length)],
        imageUrl: propertyImages[Math.floor(Math.random() * propertyImages.length)],
        // Randomize around Indonesia
        latitude: -6.2 + (Math.random() * 0.1 - 0.05),
        longitude: 106.8 + (Math.random() * 0.1 - 0.05),
        createdBy: adminId,
    };
};

async function main() {
    console.log('Seeding database with realistic data...');
    
    // Clear existing
    await prisma.message.deleteMany();
    await prisma.chatRoom.deleteMany();
    await prisma.savedProperty.deleteMany();
    await prisma.property.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash('password123', 10);

    // Users
    const admin = await prisma.user.create({
        data: {
            name: 'Agent Smith',
            email: 'agent@homespot.com',
            passwordHash,
            role: 'agent',
        },
    });

    const visitor = await prisma.user.create({
        data: {
            name: 'John Doe',
            email: 'visitor@homespot.com',
            passwordHash,
            role: 'visitor',
        },
    });

    // Create 12 random properties
    const propertiesData = Array.from({ length: 12 }).map(() => generateRandomProperty(admin.id));
    
    for (const propData of propertiesData) {
        await prisma.property.create({ data: propData });
    }

    console.log(`✅ Seeded 12 properties for Agent Smith`);
    console.log(`Test logins:`);
    console.log(`Agent: agent@homespot.com / password123`);
    console.log(`Visitor: visitor@homespot.com / password123`);
}

main()
    .catch((e) => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
