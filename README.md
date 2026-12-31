# Real Estate CRM — MEAN Stack Application

A professional, industry-grade Real Estate CRM application built with Angular 19 (frontend) and Node.js / Express / MongoDB (backend).

---

## Project Structure

```text
Real-Estate-CRM/
├── frontend/           # Angular 19 SPA (NgModule & Standalone hybrid, Angular Material, Bootstrap, SCSS)
└── backend/            # Node.js & Express REST API (Layered architecture, Mongoose ODM, JWT RBAC)
```

---

## Prerequisites

- **Node.js**: v18.19.1, v20.11.1, or v22.x LTS (Recommended: Node.js 22 LTS)
- **npm**: v10.x or higher
- **MongoDB**: Local or cloud MongoDB instance running on `mongodb://localhost:27017`

---

## Setup & Installation

### 1. Clone the Repository & Configure Environment

```bash
git clone <repository-url>
cd Real-Estate-CRM
```

### 2. Backend Setup (`backend/`)

```bash
cd backend
npm install
```

Configure environment variables:
Create a `.env` file in `backend/` (or copy from `.env.example`):
```env
NODE_ENV=development
PORT=3000
API_PREFIX=/api/v1
MONGODB_URI=mongodb://localhost:27017/real-estate-crm
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:4200
SWAGGER_ENABLED=true
```

Run backend in development mode:
```bash
npm run dev
```

Run backend unit tests:
```bash
npm test
```

### 3. Frontend Setup (`frontend/`)

```bash
cd frontend
npm install
```

Run frontend development server:
```bash
npm start
```

Navigate to `http://localhost:4200`. The application will automatically redirect to the login screen.

---

## API Documentation

When the backend server is running, Swagger OpenAPI documentation is available at:
`http://localhost:3000/api-docs`

---

## License

This project is proprietary and confidential.
