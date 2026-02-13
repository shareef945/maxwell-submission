# Swift Transport — Driver Management Module

Driver and vehicle management system for Swift Transport’s operations team.

This repository contains both the **backend API** and **frontend web application**. Each service is documented independently. Start here, then follow the links below based on what you’re working on.

---

## Repository Overview

```
swift-transport/
├── backend/          # Express + PostgreSQL API
├── frontend/         # Next.js web application
├── .github/          # CI workflows
├── docker-compose.yml
└── README.md         # You are here
```

---

## Documentation

* **Backend API**
  Contains API endpoints, database setup, authentication, testing, and architecture details.
  → [Backend README](./backend/README.md)

* **Frontend Application**
  Contains UI setup, pages, components, hooks, and environment configuration.
  → [Frontend README](./frontend/README.md)

---

## Quick Start

### Local Development

```bash
# Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

```bash
# Frontend (new terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Application access:

```
http://localhost:3000
```

---

### Docker (Full Stack)

```bash
cp .env.example .env
docker-compose up --build
```

This will start both the backend API and frontend application using Docker.

---

## Core Features

* Driver management (CRUD with soft delete)
* Vehicle management (CRUD)
* Assignment system (one driver to one vehicle)
* JWT-based authentication
* Role-based access control (Admin, Operations)
* Rate limiting
* Audit logging
* Unit tests

---

## Tech Stack

**Backend**

* Node.js
* Express
* PostgreSQL
* Prisma

**Frontend**

* Next.js
* TypeScript
* Tailwind CSS
* React Hook Form

**DevOps**

* Docker
* GitHub Actions

---

## Testing

```bash
cd backend
npm test
npm run test:watch
```

---

## Environment Files

* `backend/.env` — Backend environment variables
* `frontend/.env.local` — Frontend environment variables
* `.env` — Docker environment variables

