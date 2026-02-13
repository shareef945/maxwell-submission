# Swift Transport — Frontend

Driver management web application built with **Next.js**, **TypeScript**, and **Tailwind CSS**.

This application consumes the Swift Transport Backend API and provides a role-based interface for managing drivers, vehicles, assignments, and audit logs.

---

## Tech Stack

* Next.js 15 (Pages Router)
* React 18
* TypeScript
* Tailwind CSS
* React Hook Form + Zod
* Axios
* React Hot Toast

---

## Getting Started

### Prerequisites

* Node.js 20+
* npm or yarn
* Swift Transport Backend API running

---

### Installation

```bash
npm install
cp .env.example .env.local
npm run dev
```

The application will be available at:

```
http://localhost:3000
```

---

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_APP_NAME=Swift Transport
NEXT_PUBLIC_DEFAULT_PAGE_SIZE=10
```

---

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## Project Structure

```
src/
├── components/
│   ├── common/
│   ├── drivers/
│   ├── vehicles/
│   └── assignments/
├── pages/
│   ├── index.tsx
│   ├── dashboard.tsx
│   ├── drivers.tsx
│   ├── vehicles.tsx
│   ├── assignments.tsx
│   └── admin/
│       └── audit-logs.tsx
├── hooks/
├── services/
├── context/
├── types/
└── styles/
```

---

## Features

### Authentication

* Login with validation
* JWT-based authentication
* Role-based access control

### Driver Management

* View, create, update drivers
* Status indicators
* Assignment history
* Admin-only deactivation

### Vehicle Management

* Create, update, delete vehicles
* Availability tracking
* Admin-restricted deletion

### Assignment System

* Assign and unassign vehicles
* View active assignments
* Shared state updates

### Audit Logs

* Admin-only access
* Filter by entity, action, and date

### Dashboard

* Summary metrics
* Recent assignments
* Quick actions

---

## Production Build

```bash
npm run build
npm run start
```

---

## Docker

```bash
docker build -t swift-transport-frontend .
docker run -p 3000:3000 swift-transport-frontend
```