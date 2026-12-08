# VoltMate – Peer-to-Peer Portable Device Charging Platform

VoltMate is a web-based peer-to-peer charging marketplace designed to connect people who need to charge their portable electronic devices with nearby individuals who can provide charging services.

The platform allows users to discover nearby charging providers, request charging services, manage bookings, and coordinate charging sessions. It also provides a dedicated provider workspace and an administrative dashboard for managing platform activities.

VoltMate aims to make portable-device charging more accessible, convenient, and community-driven, particularly in urban areas of Bangladesh.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Supported Devices and Connectors](#supported-devices-and-connectors)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Database](#database)
- [API Structure](#api-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Deployment](#deployment)
- [Security](#security)
- [Current Limitations](#current-limitations)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

Portable electronic devices have become essential in everyday life. However, finding an available charging point outside the home can sometimes be difficult.

VoltMate addresses this problem through a peer-to-peer charging marketplace.

Instead of depending entirely on traditional charging stations, users can find nearby individuals who are willing to share their charging facilities.

The platform has three main user roles:

- Power Seeker
- Power Provider
- Administrator

A registered user can use the seeker and provider functionalities through the appropriate workspaces.

---

## Key Features

### Authentication and User Management
- User registration and login.
- Password validation.
- Secure password hashing.
- JWT-based authentication.
- Role-based access control.
- User profile management.
- Terms and Conditions agreement during registration.

### Power Seeker Features
- Discover nearby charging providers.
- Search providers based on location and distance.
- Expand the search radius.
- View provider information.
- Check provider availability.
- Request charging services.
- Manage booking requests.
- View booking history.
- Complete simulated payments.
- Submit reports and complaints.

### Power Provider Features
- Create and manage provider profiles.
- Register charging service information.
- Set charging location.
- Provide location coordinates.
- Manage charging ports.
- Control availability.
- Accept or reject booking requests.
- Manage bookings.
- View booking statistics.
- Submit reports and complaints.

### Administrator Features
- Administrative dashboard.
- Platform overview and statistics.
- User management.
- Provider verification.
- Approve or reject provider applications.
- Booking management.
- Report management.
- Complaint management.
- Monitor platform activities.

### Location and Map Features
- Interactive map integration.
- Provider location visualization.
- Geographic coordinates.
- Location-based provider discovery.
- Search radius filtering.

### Additional Features
- Responsive user interface.
- Light and dark themes.
- Separate seeker and provider workspaces.
- Booking status management.
- Simulated payment records.
- User-facing report and complaint submission pages.

---

## User Roles

### 1. Power Seeker

A Power Seeker is a user who needs charging services.

The seeker can:
- Search for nearby providers.
- View charging service details.
- Request charging services.
- Manage bookings.
- Complete simulated payments.
- Submit reports and complaints.

### 2. Power Provider

A Power Provider is a user who shares charging facilities with other users.

The provider can:
- Create a provider profile.
- Register a charging location.
- Manage charging ports.
- Set availability.
- Receive booking requests.
- Accept or reject requests.
- Manage bookings.

Provider profiles require administrator verification before becoming available for discovery.

### 3. Administrator

The Administrator manages and monitors the platform.

The administrator can:
- Manage users.
- Verify providers.
- Monitor bookings.
- Review reports.
- Handle complaints.
- Monitor platform statistics.

Administrative access is restricted and is not available through public registration.

---

## Supported Devices and Connectors

### Devices
- Smartphones
- Laptops
- Tablets
- Smartwatches
- Power Banks

### Charging Connectors
- USB Type-C
- Lightning
- Micro-USB
- USB-A
- Wireless Charging

---

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- React Router
- CSS
- Leaflet
- React-Leaflet

### Backend
- Node.js
- Express.js
- TypeScript
- Mongoose
- Zod
- JSON Web Token (JWT)
- bcrypt

### Database
- MongoDB Atlas

### Maps and Location
- Leaflet
- OpenStreetMap
- Nominatim

### Deployment
- Vercel
- GitHub

---

## Project Architecture

VoltMate follows a client-server architecture.

The frontend communicates with the backend through RESTful API endpoints. The backend processes requests, validates data, applies authentication and authorization rules, and communicates with MongoDB.

The general request flow is:

1. A user interacts with the React frontend.
2. The frontend sends an HTTP request to the Express backend.
3. Authentication middleware verifies the user's identity.
4. Authorization middleware checks the user's permissions.
5. Controllers process the request.
6. Mongoose communicates with MongoDB.
7. The backend returns a JSON response.
8. The frontend updates the interface.

### Frontend Structure

The frontend is organized into pages, components, layouts, and supporting modules.

Important areas include:

- `src/components/` – Reusable interface components.
- `src/pages/` – Application pages.
- `src/pages/Auth/` – Authentication interface.
- `src/pages/support/` – Reports and complaints pages.
- `src/pages/terms/` – Terms and Conditions page.
- `src/components/Sidebar/` – Dashboard navigation.
- `src/components/dashboard/` – Dashboard layouts and components.
- `src/App.tsx` – Application routing.
- `src/main.tsx` – Frontend entry point.

### Backend Structure

The backend uses a modular structure to separate application responsibilities.

Important areas include:

- `backend/src/config/` – Database and application configuration.
- `backend/src/controllers/` – Request handling and business logic.
- `backend/src/middleware/` – Authentication and authorization.
- `backend/src/models/` – MongoDB data models.
- `backend/src/routes/` – API route definitions.
- `backend/src/validators/` – Request validation schemas.
- `backend/src/server.ts` – Express application configuration and route mounting.

The exact file organization may evolve as the project develops.

---

## Database

VoltMate uses MongoDB Atlas as its cloud database and Mongoose for object data modeling.

The database stores information related to users, provider profiles, bookings, reports, complaints, and payment records.

### Main Data Models

**User**
- Name
- Email
- Phone
- Password hash
- Role
- Verification status
- Account status

**ProviderProfile**
- Provider reference
- Charging service information
- Address
- Geographic coordinates
- Service radius
- Verification status
- Availability information

**Booking**
- Seeker reference
- Provider reference
- Device information
- Booking status
- Requested charging time
- Payment information

**Report**
- Reporter reference
- Reported user
- Related booking
- Report reason
- Description
- Review status

**Complaint**
- User reference
- Complaint category
- Subject
- Description
- Review status

The payment functionality currently records simulated payment information rather than processing real financial transactions.

---

## API Structure

The backend exposes RESTful API endpoints under the `/api` prefix.

| Route | Purpose |
|---|---|
| `/api/auth` | Registration and authentication |
| `/api/providers` | Provider profiles and provider operations |
| `/api/seekers` | Seeker operations and bookings |
| `/api/locations` | Location-related operations |
| `/api/profile` | User profile management |
| `/api/admin` | Administrative operations |
| `/api/reports` | Report submission and management |
| `/api/complaints` | Complaint submission and management |

Protected endpoints require authentication. Role-specific endpoints also enforce authorization.

---

## Installation and Setup

Follow these instructions to run VoltMate locally.

### Prerequisites

Install the following:

- Node.js
- npm
- Git
- MongoDB Atlas account
- Code editor such as Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/turjocode/VoltMate.git
```

Navigate to the project directory:

```bash
cd VoltMate
```

### 2. Install Frontend Dependencies

From the project root:

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create the required `.env` file in the backend directory and configure the database connection, authentication secret, and other required settings.

Configure the frontend environment separately.

Refer to the Environment Variables section below.

### 5. Start the Backend

From the backend directory:

```bash
npm run dev
```

### 6. Start the Frontend

Open another terminal and navigate to the project root:

```bash
npm run dev
```

The frontend and backend should now be running locally.

Use the local frontend address printed by Vite in the terminal.

---

## Environment Variables

Environment variables must be configured before running the application.

### Backend

The backend requires configuration for:

- MongoDB connection string.
- JWT secret.
- Server environment.
- Any additional configuration required by the application.

Example structure:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Use the actual variable names expected by the backend configuration files. Do not commit real credentials to GitHub.

### Frontend

The frontend uses the API base URL.

```env
VITE_API_URL=http://localhost:5000/api
```

For production, configure this variable with the deployed backend API address.

---

## Running the Project

### Development

Frontend:

```bash
npm run dev
```

Backend:

```bash
cd backend
npm run dev
```

### Production Build

Frontend:

```bash
npm run build
```

Backend:

```bash
cd backend
npm run build
```

Use the backend scripts defined in `backend/package.json` for type checking, building, and production execution.

---

## Deployment

VoltMate uses Vercel for deployment and GitHub for source-code management.

### Deployment Process

1. Push the project source code to GitHub.
2. Import the repository into Vercel.
3. Configure the frontend and backend deployment settings.
4. Add the required environment variables.
5. Configure the MongoDB Atlas connection.
6. Deploy the backend.
7. Configure the frontend API URL to point to the deployed backend.
8. Deploy the frontend.
9. Test authentication, provider discovery, bookings, and administrative functionality.

### Production Backend API

```text
https://volt-mate.vercel.app/api
```

The frontend must use the deployed API address when running in production.

---

## Security

Security is an important part of VoltMate's architecture.

The application includes:

- Password hashing.
- JWT-based authentication.
- Authentication middleware.
- Role-based authorization.
- Zod request validation.
- Protected API routes.
- Restricted administrative access.
- Provider verification before discovery.

Never commit `.env` files, passwords, JWT secrets, database credentials, or private tokens to the repository.

---

## Current Limitations

The current version focuses on the core peer-to-peer charging marketplace.

Some features are intentionally outside the current implementation scope:

- Real payment gateway integration.
- Automated email and SMS notifications.
- Advanced provider scheduling.
- Ratings and reviews.
- QR-based booking verification.
- Advanced recommendation algorithms.

Payments are simulated and do not represent real financial transactions.

---

## Future Improvements

Potential future development includes:

- In-app notification system.
- Provider ratings and reviews.
- Advanced availability scheduling.
- Improved map-based provider discovery.
- Provider earnings analytics.
- Saved providers and favorites.
- Booking calendar.
- QR-based booking verification.
- Smart provider recommendations.
- Multiple provider locations.

---

## Contributing

Contributions and suggestions are welcome.

To contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Implement your changes.
4. Test your changes.
5. Submit a pull request.

Please maintain the existing project structure and coding conventions.

---

## License

This project is currently maintained as an academic and development project.

A formal open-source license should be added before redistribution or reuse under specific licensing terms.

---

## Project Information

**Project Name:** VoltMate

**Project Type:** Peer-to-Peer Charging Marketplace

**Target Market:** Bangladesh

**Architecture:** Client-Server Architecture

**Frontend:** React + TypeScript

**Backend:** Node.js + Express + TypeScript

**Database:** MongoDB Atlas

**Deployment:** Vercel

**GitHub Repository:** https://github.com/turjocode/VoltMate

---

VoltMate – Making portable-device charging more accessible through community-powered sharing.