Got it. We will use a **local database setup** instead of a cloud database.

Here is a **focused MVP PRD in English** for your **personal GitHub portfolio project**.

---

# Product Requirements Document

## Product Name

**HomeSpot MVP - Real Estate Platform**

## 1. Product Overview

HomeSpot is a real estate web platform where users can browse property listings, search by location on a map, filter by price range, and chat with a property agent in real time.

This MVP is designed as a **portfolio-quality fullstack project** that highlights modern web development skills using Next.js, Node.js, PostgreSQL, maps integration, and real-time communication.

---

## 2. Product Goal

The goal of this MVP is to build a practical real estate platform with the most important user-facing features:

* Browse house/property listings
* Search properties on an interactive map
* Filter properties by price
* Chat with an agent in real time

This project should feel realistic, visually polished, and strong enough to showcase on GitHub.

---

## 3. Target Users

### Property Buyer / Visitor

A user who wants to explore available properties.

Main needs:

* View property listings
* Search properties by area
* See property location on a map
* Filter listings by budget
* Contact or chat with an agent

### Agent / Admin

A user who manages listings and responds to inquiries.

Main needs:

* Add and manage property listings
* View listing details
* Chat with users interested in a property

---

## 4. MVP Scope

### In Scope

* Property listing page
* Property detail page
* Map-based property search
* Price range filtering
* Real-time chat between user and agent
* Admin can create, edit, and delete listings

### Out of Scope

* Mortgage calculator
* Saved properties / wishlist
* Advanced authentication providers
* Image upload optimization pipeline
* Booking property visits
* Payment features
* AI recommendations
* Multi-agent assignment
* Full geospatial ranking logic

---

## 5. Core Features

## 5.1 Property Listings

Users can browse available property listings.

Each listing includes:

* Title
* Price
* Address
* City
* Property type
* Number of bedrooms
* Number of bathrooms
* Area size
* Main image
* Latitude and longitude
* Short description

Requirements:

* Listings displayed in card format
* Users can click a listing to open property details
* Listings should support pagination or simple load-more behavior

---

## 5.2 Property Detail Page

Users can view full information about a property.

Displayed details:

* Property title
* Price
* Full description
* Address/location
* Bedrooms
* Bathrooms
* Area size
* Property images
* Map location
* Agent contact entry point
* Chat button

This page should be one of the key polished pages for portfolio presentation.

---

## 5.3 Map Search

Users can search properties visually using a map.

Requirements:

* Display property markers on the map
* Clicking a marker opens a small property preview
* Map should sync with current filtered results
* User can explore listings by location

Map provider:

* Mapbox or Google Maps

For MVP:

* Basic marker rendering is enough
* Optional: center map based on selected city or default location

---

## 5.4 Price Filter

Users can filter listings by price range.

Requirements:

* Minimum price input
* Maximum price input
* Apply filter button or instant update
* Filtered results shown in both listing grid and map markers

Optional simple filters for MVP:

* City
* Property type

But the main required filter is:

* Price range

---

## 5.5 Real-Time Chat with Agent

Users can chat with an agent regarding a property.

Requirements:

* User can open a chat room from a property detail page
* Agent can receive and reply to messages in real time
* Messages should be stored in the database
* Socket.io should handle real-time message delivery

MVP assumptions:

* One default agent account is enough
* Chat can be property-specific
* No need for advanced unread tracking or typing indicators

---

## 5.6 Admin Listing Management

Admin can manage property listings.

Requirements:

* Create listing
* Edit listing
* Delete listing
* View all listings in dashboard

This is important for showing CRUD capability in your portfolio.

---

## 6. User Stories

### Visitor

* As a visitor, I want to browse available properties so I can explore options.
* As a visitor, I want to filter by price so I can find homes within my budget.
* As a visitor, I want to see properties on a map so I can understand their location.
* As a visitor, I want to chat with an agent so I can ask questions quickly.

### Admin / Agent

* As an admin, I want to create and manage listings so the platform stays updated.
* As an agent, I want to receive chat messages in real time so I can respond to interested users.
* As an admin, I want each listing to include map coordinates so users can search by location.

---

## 7. User Flow

### Visitor Flow

Home page
→ Browse listings
→ Apply price filter
→ Explore map
→ Open property details
→ Start chat with agent

### Admin Flow

Admin login
→ Dashboard
→ Create or edit listing
→ Publish listing
→ Receive chat from visitor
→ Reply in real time

---

## 8. Functional Requirements

### Listing Management

* Admin can create a listing
* Admin can edit a listing
* Admin can delete a listing
* System stores listing coordinates for map display

### Listing Discovery

* Users can view all active listings
* Users can filter listings by price range
* Users can open listing detail pages
* Users can view listing markers on a map

### Chat

* User can send a message to an agent from a listing page
* Agent can respond in real time
* Messages are persisted in the database
* Each chat belongs to a property and participants

### Map

* System displays all relevant listings as markers
* Clicking a marker reveals property preview info
* Map results stay consistent with current filters

---

## 9. Non-Functional Requirements

* Responsive UI for desktop and mobile
* Fast listing retrieval
* Clean and modern user interface
* Reliable real-time chat delivery
* Simple and maintainable architecture for local development
* Secure validation for listing input and chat messages

---

## 10. Tech Stack

### Frontend

* Next.js
* Tailwind CSS
* Axios
* Socket.io-client

### Backend

* Node.js
* Express.js
* Socket.io

### Database

* PostgreSQL

### Maps

* Mapbox or Google Maps

### Local Database Setup

Use **local PostgreSQL** for development and portfolio setup.

Example local environment:

* PostgreSQL installed locally
* Database name: `homespot_db`
* Backend connected through environment variables

Optional tools:

* Prisma or Drizzle ORM
* pg driver if using raw SQL

---

## 11. Data Model (MVP)

### User

```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "passwordHash": "hashed_password",
  "role": "admin | visitor | agent",
  "createdAt": "2026-03-09T10:00:00Z"
}
```

### Property

```json
{
  "id": 1,
  "title": "Modern Family House",
  "description": "A comfortable family home in a strategic area.",
  "price": 250000,
  "address": "123 Sunset Street",
  "city": "Jakarta",
  "propertyType": "house",
  "bedrooms": 3,
  "bathrooms": 2,
  "areaSize": 120,
  "imageUrl": "/images/property-1.jpg",
  "latitude": -6.200000,
  "longitude": 106.816666,
  "createdBy": 1,
  "createdAt": "2026-03-09T10:00:00Z"
}
```

### ChatRoom

```json
{
  "id": 1,
  "propertyId": 1,
  "visitorId": 2,
  "agentId": 3,
  "createdAt": "2026-03-09T10:00:00Z"
}
```

### Message

```json
{
  "id": 1,
  "chatRoomId": 1,
  "senderId": 2,
  "messageText": "Is this property still available?",
  "createdAt": "2026-03-09T10:05:00Z"
}
```

---

## 12. Suggested Database Tables

For local PostgreSQL MVP, you can start with:

* `users`
* `properties`
* `chat_rooms`
* `messages`

Optional later:

* `property_images`
* `favorites`
* `inquiries`

---

## 13. API Endpoints

### Auth

```http
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me
```

### Properties

```http
GET /api/properties
GET /api/properties/:id
POST /api/properties
PUT /api/properties/:id
DELETE /api/properties/:id
```

### Filtering

```http
GET /api/properties?minPrice=100000&maxPrice=300000
GET /api/properties?city=jakarta&minPrice=100000&maxPrice=300000
```

### Chat

```http
POST /api/chat/rooms
GET /api/chat/rooms/:id/messages
POST /api/chat/messages
```

### Socket Events

```txt
chat:joinRoom
chat:sendMessage
chat:newMessage
```

---

## 14. MVP Pages

### Public

* Home / Listing Page
* Property Detail Page
* Map Search Page or map section on home page
* Chat panel or chat modal

### Admin

* Admin Login
* Admin Dashboard
* Create Property Page
* Edit Property Page

---

## 15. Success Criteria for MVP

The MVP is successful if:

* Admin can create and manage property listings
* Users can browse and filter listings by price
* Users can see listings on a map
* Users can open a property detail page
* Users can send and receive chat messages in real time
* The app runs smoothly with a local PostgreSQL database
* The project is polished enough for a GitHub portfolio demo

---

## 16. Portfolio Positioning

This MVP is strong for your GitHub portfolio because it demonstrates:

* Fullstack CRUD application
* Real-world search and filtering
* Map integration
* Real-time communication with Socket.io
* Relational database modeling with PostgreSQL
* Practical local development workflow

You can pitch it like this in your README:

> HomeSpot is a fullstack real estate platform built with Next.js, Node.js, PostgreSQL, Socket.io, and Mapbox/Google Maps. It includes property listings, map-based search, price filtering, and real-time chat with agents. This project was built as a portfolio application to demonstrate modern fullstack engineering skills with a local PostgreSQL setup.

---

## 17. Recommended Local Development Setup

For your portfolio project, a clean local setup would be:

* Frontend: Next.js
* Backend: Express + Socket.io
* Database: local PostgreSQL
* ORM: Prisma or Drizzle
* Environment variables in `.env`
* Seed script for sample property data

Example local database env:

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/homespot_db"
```

---

## 18. Optional MVP Simplification

To keep it portfolio-friendly and finishable, you can simplify with these decisions:

* Use one default admin and one default agent
* Use one image per property at first
* Use a single city dataset initially
* Use a simple chat room model without typing status
* Use basic map markers only, no clustering yet

That keeps the project realistic but still manageable.

If you want, next I can turn this into a more practical build plan with:
**feature breakdown, local PostgreSQL schema, and folder structure for Next.js + Express**.
