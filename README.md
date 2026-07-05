# TodayFix

A premium, dynamic Business Directory and Local Service Marketplace Platform (similar to IndiaMART, Justdial, and Urban Company) designed for finding trusted suppliers, products, and services across India.

## Description
**TodayFix** is a full-stack, enterprise-grade web application built to connect customers with local service providers and businesses. It features a robust Next.js frontend integrated with an Express.js REST API server using Prisma ORM and MySQL. The project is designed with modular layers (Controllers, Routes, Middlewares, Services) to ensure scalability, ease of maintenance, and clean separation of concerns.

## Features
- **User & Admin Authentication**: Secure authentication system utilizing JSON Web Tokens (JWT) with role-based access control (RBAC).
- **Interactive Directory & Search**: Dynamic search with multi-level filtering by Category, City, and Local Area.
- **Business Listings Management**: Complete CRUD operations for business profiles, including uploading logos and product galleries.
- **Enquiry & Lead Generation**: Direct lead generation system (Enquiry Modal) linking customers with businesses.
- **Interactive Review System**: Rating and commenting engine for verified feedback on listed services.
- **Robust Admin Dashboard**: Dedicated administrative panels for managing categories, cities, areas, users, business approvals, enquiries, and reviews.
- **Dual-mode File Uploads**: Hybrid image uploading module (Cloudinary API integration with local disk filesystem fallback).

## Tech Stack
- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS v4, Lucide React, Framer Motion, Axios.
- **Backend**: Node.js, Express.js, TypeScript.
- **Database & ORM**: MySQL, Prisma ORM.
- **Libraries & Services**: JSONWebToken, Bcrypt (for password hashing), Multer, Cloudinary.

## Folder Structure
```
todayfix/
├── backend/                        # Express.js Server
│   ├── prisma/
│   │   ├── schema.prisma           # Relational Database Schema
│   │   └── seed.ts                 # Mock Database Seeder Script
│   ├── src/
│   │   ├── config/                 # DB Client & Upload configurations
│   │   ├── controllers/            # Controller layer handling business logic
│   │   ├── middlewares/            # JWT validation & role permissions gates
│   │   ├── routes/                 # Endpoints router definitions
│   │   └── utils/                  # Hashing & JWT helpers
│   ├── tsconfig.json               # Backend TypeScript config
│   ├── package.json                # Backend dependencies
│   └── .env                        # Server environments configuration
│
└── frontend/                       # Next.js 16 Client App (App Router)
    ├── app/                        # Next.js Router pages
    ├── components/                 # Reusable UI components (Navbar, Cards, Modals)
    ├── services/                   # Axios API service client modules
    ├── constants/                  # Theme details, branding, static text
    ├── types/                      # TypeScript typings
    ├── tsconfig.json               # Frontend TypeScript configurations
    ├── package.json                # Frontend dependencies
    └── .env.local                  # Client env variables configuration
```

## Installation

### Prerequisites
- Node.js (v18 or higher)
- MySQL database server running on port `3306`

### Clone the Repository
```bash
git clone https://github.com/chandegrarushil/todayfix.git
cd todayfix
```

### Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory (see [Environment Variables](#environment-variables) below).
4. Initialize database schemas & seed mock data:
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   npx prisma db seed
   ```
5. Run the backend server in development mode:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the `frontend/` directory (see [Environment Variables](#environment-variables) below).
4. Run the Next.js client in development mode:
   ```bash
   npm run dev
   ```

## Production Build

### Backend Production Build
Inside the `backend/` folder:
```bash
npm run build
npm start
```

### Frontend Production Build
Inside the `frontend/` folder:
```bash
npm run build
npm start
```

## Screenshots Section
*(Add screenshots representing different sections of the app)*

#### Homepage & Search Directory
![Homepage Placeholder](https://via.placeholder.com/800x450?text=TodayFix+Homepage+and+Search+Directory)

#### Business Profile & Gallery Details
![Business Profile Placeholder](https://via.placeholder.com/800x450?text=Business+Profile+and+Reviews)

#### Multi-step Business Listing Registration Form
![List Your Business Form](https://via.placeholder.com/800x450?text=Listing+Registration+Form)

#### Admin Dashboard Management Console
![Admin Panel Console](https://via.placeholder.com/800x450?text=Admin+Panel+Dashboard)

## Environment Variables

### Backend Configuration (`backend/.env`)
```env
PORT=5000
DATABASE_URL="mysql://username:password@localhost:3306/todayfix"
JWT_SECRET="your_secure_jwt_secret_key"
JWT_EXPIRES_IN="7d"

# Optional Cloudinary upload service setup (leave empty to fallback to local uploads)
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

### Frontend Configuration (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
NEXT_PUBLIC_BACKEND_URL="http://localhost:5000"
```

## Future Improvements
- **Real-time Messaging**: Built-in chat channel connecting customer leads directly to business owners.
- **SMS/WhatsApp Lead Alerts**: Automated SMS notifications to listing owners when an enquiry is made.
- **Geolocal Search**: Integrating Google Maps API to search based on user's current GPS location radius.
- **Subscription Tiers**: Implementing payment gateways (e.g. Razorpay or Stripe) for premium listing highlights.

## Author

**Rushil Chandegra**
- **GitHub**: [chandegrarushil](https://github.com/chandegrarushil)
