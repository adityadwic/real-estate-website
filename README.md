# HomeSpot - Real Estate Platform

A modern, full-stack real estate platform built with Next.js, Node.js/Express, Prisma, and PostgreSQL/SQLite. This application features property browsing with interactive maps, agent dashboards, real-time secure communication (chat), and more.

## 🌟 Key Features

- **Authentication & Authorization:** Secure JWT-based User and Agent roles.
- **Interactive Maps:** Browse properties visually using integration with Leaflet Maps.
- **Advanced Search & Filter:** Filter properties by location, type, price, bedrooms, and more.
- **Agent Dashboard:** Powerful CRM-like dashboard for agents to Manage, Edit, and monitor their Property Listings (with Statuses like Draft, Published, Sold, Rented).
- **Real-Time Chat:** Integrated Socket.io enables instant, real-time messaging between prospective buyers/visitors and property agents.
- **Favorites System:** Users can easily bookmark / save properties to view them later.
- **Robust & Type-Safe:** Built entirely with TypeScript, utilizing Zod for robust input validation.

## 💻 Tech Stack

**Frontend:**
- [Next.js (App Router)](https://nextjs.org) - React Framework
- [Tailwind CSS](https://tailwindcss.com/) - Styling & Responsive UI
- [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) - Form Handling & Validation
- [React Leaflet](https://react-leaflet.js.org/) - Interactive Maps
- [Socket.io Client](https://socket.io/) - Real-time client messaging

**Backend:**
- [Node.js](https://nodejs.org) + [Express.js](https://expressjs.com/) - REST API Web Server
- [Prisma ORM](https://www.prisma.io/) - Database interaction
- SQLite (for local development) - easily migratable to PostgreSQL
- [Socket.io](https://socket.io/) - WebSockets handling
- JWT (JSON Web Tokens) - Authentication

---

## 🚀 Getting Started

To run this project locally, follow these steps:

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/real-estate-platform.git
cd real-estate-platform
```

### 2. Backend Setup

Open a terminal window and navigate to the backend directory:

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your specific secrets if needed

# Run Prisma database migrations
npx prisma migrate dev --name init

# Seed the database with mock properties and test accounts
npx ts-node prisma/seed.ts

# Start the backend development server
npm run dev
```

*The backend server will run on `http://localhost:5001`.*

### 3. Frontend Setup

Open another terminal window and navigate to the frontend directory:

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Make sure NEXT_PUBLIC_API_URL and NEXT_PUBLIC_SOCKET_URL point to your backend server

# Start the frontend development server
npm run dev
```

*The frontend server will run on `http://localhost:3000`.*

---

## 🧪 Test Accounts

The seed script creates the following default test accounts:

**Agent Account** (For creating and managing properties, chatting with visitors)
- **Email:** `agent@homespot.com`
- **Password:** `password123`

**Visitor Account** (For saving favorites and inquiring about properties)
- **Email:** `visitor@homespot.com`
- **Password:** `password123`

---

## 📂 Project Structure

```text
real-estate-platform/
├── backend/                  # Express.js REST API
│   ├── prisma/               # Database schemas and seeders 
│   └── src/
│       ├── controllers/      # Route controllers (Auth, Chat, Properties)
│       ├── middlewares/      # JWT validation blocks
│       ├── routes/           # API endpoints
│       └── index.ts          # Server entry & Socket.io setup
│
└── frontend/                 # Next.js Application
    ├── src/
    │   ├── app/              # Next.js 14 App Router Pages
    │   ├── components/       # Reusable UI Components
    │   ├── context/          # Global Context (AuthContext)
    │   └── lib/              # Axios API setup, Types, & Utils
    └── public/               # Static assets & Leaflet map markers
```

---

## 🛠 Features in Development (To-Do)

- [x] Initial setup and database schema
- [x] JWT Authentication flow
- [x] Proper API CRUD structure
- [x] Map Integration
- [x] Real-time Messaging
- [x] Agent Listing CRM tools 
- [ ] Multiple image uploads per listing (Cloudinary/S3 Integration)
- [ ] Comprehensive Unit & Integration Tests (Jest / Playwright)
- [ ] CI/CD Pipeline Setup
- [ ] Migrate database from SQLite to PostgreSQL

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).
