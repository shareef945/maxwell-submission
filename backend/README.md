# Swift Transport — Backend API

RESTful API for driver, vehicle, and assignment management built with **Express**, **PostgreSQL**, and **Prisma**.

Provides secure authentication, role-based authorization, audit logging, and system statistics.

---

## Tech Stack

* Node.js 20
* Express.js
* PostgreSQL 15
* Prisma ORM
* JWT Authentication
* Jest
* Winston Logging

---

## Getting Started

### Prerequisites

* Node.js 20+
* PostgreSQL 15
* npm or yarn

---

### Installation

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npm run db:seed
npm run dev
```

The API will be available at:

```
http://localhost:4000
```

---

## Environment Variables

```env
NODE_ENV=development
PORT=4000
DATABASE_URL="postgresql://user:password@localhost:5432/swift_transport"
JWT_SECRET=your-secret-key
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
BCRYPT_ROUNDS=12
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100
API_RATE_LIMIT_WINDOW=60000
API_RATE_LIMIT_MAX=1000
```

---

## API Endpoints

### Authentication

| Method | Endpoint                | Description  | Access        |
| ------ | ----------------------- | ------------ | ------------- |
| POST   | `/api/v1/auth/login`    | User login   | Public        |
| POST   | `/api/v1/auth/register` | Create user  | Admin         |
| GET    | `/api/v1/auth/me`       | Current user | Authenticated |

---

### Drivers

| Method | Endpoint                | Description       | Access            |
| ------ | ----------------------- | ----------------- | ----------------- |
| GET    | `/api/v1/drivers`       | List drivers      | Admin, Operations |
| GET    | `/api/v1/drivers/:id`   | Get driver        | Admin, Operations |
| POST   | `/api/v1/drivers`       | Create driver     | Admin, Operations |
| PUT    | `/api/v1/drivers/:id`   | Update driver     | Admin, Operations |
| DELETE | `/api/v1/drivers/:id`   | Deactivate driver | Admin             |
| GET    | `/api/v1/drivers/stats` | Driver stats      | Admin, Operations |

---

### Vehicles

| Method | Endpoint                     | Description        | Access            |
| ------ | ---------------------------- | ------------------ | ----------------- |
| GET    | `/api/v1/vehicles`           | List vehicles      | Admin, Operations |
| GET    | `/api/v1/vehicles/available` | Available vehicles | Admin, Operations |
| GET    | `/api/v1/vehicles/:id`       | Get vehicle        | Admin, Operations |
| POST   | `/api/v1/vehicles`           | Create vehicle     | Admin, Operations |
| PUT    | `/api/v1/vehicles/:id`       | Update vehicle     | Admin, Operations |
| DELETE | `/api/v1/vehicles/:id`       | Delete vehicle     | Admin             |
| GET    | `/api/v1/vehicles/stats`     | Vehicle stats      | Admin, Operations |

---

### Assignments

| Method | Endpoint                    | Description        | Access            |
| ------ | --------------------------- | ------------------ | ----------------- |
| GET    | `/api/v1/assignments`       | Active assignments | Admin, Operations |
| GET    | `/api/v1/assignments/:id`   | Get assignment     | Admin, Operations |
| POST   | `/api/v1/assignments`       | Create assignment  | Admin, Operations |
| DELETE | `/api/v1/assignments/:id`   | Unassign vehicle   | Admin, Operations |
| GET    | `/api/v1/assignments/stats` | Assignment stats   | Admin, Operations |

---

### Audit Logs

| Method | Endpoint                               | Description     | Access |
| ------ | -------------------------------------- | --------------- | ------ |
| GET    | `/api/v1/audit-logs`                   | List audit logs | Admin  |
| GET    | `/api/v1/audit-logs/:entity/:entityId` | Entity logs     | Admin  |

---

## Testing

```bash
npm test
```

---

## Project Structure

```
src/
├── controllers/
├── services/
├── repositories/
├── middleware/
├── routes/
├── utils/
├── validators/
├── types/
└── app.ts
```

---

## Database Utilities

```bash
npx prisma migrate dev
npx prisma generate
npm run db:studio
npm run db:seed
```

---

## Docker

```bash
docker build -t swift-transport-backend .
docker run -p 4000:4000 swift-transport-backend
```
