```markdown
# Swift Transport - Backend API

Driver management API with Express, PostgreSQL, and Prisma.

## Tech Stack

- Node.js 20
- Express.js
- PostgreSQL 15
- Prisma ORM
- JWT authentication
- Jest testing
- Winston logging

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
npx prisma migrate dev

# Seed the database
npm run db:seed

# Start development server
npm run dev
```

The API will be available at http://localhost:4000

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

## API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/v1/auth/login` | User login | Public |
| POST | `/api/v1/auth/register` | Create user | Admin |
| GET | `/api/v1/auth/me` | Get current user | Authenticated |

### Drivers

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/v1/drivers` | List all drivers | Admin, Operations |
| GET | `/api/v1/drivers/:id` | Get driver by ID | Admin, Operations |
| POST | `/api/v1/drivers` | Create driver | Admin, Operations |
| PUT | `/api/v1/drivers/:id` | Update driver | Admin, Operations |
| DELETE | `/api/v1/drivers/:id` | Deactivate driver | Admin |
| GET | `/api/v1/drivers/stats` | Get driver stats | Admin, Operations |

### Vehicles

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/v1/vehicles` | List all vehicles | Admin, Operations |
| GET | `/api/v1/vehicles/available` | List available vehicles | Admin, Operations |
| GET | `/api/v1/vehicles/:id` | Get vehicle by ID | Admin, Operations |
| POST | `/api/v1/vehicles` | Create vehicle | Admin, Operations |
| PUT | `/api/v1/vehicles/:id` | Update vehicle | Admin, Operations |
| DELETE | `/api/v1/vehicles/:id` | Delete vehicle | Admin |
| GET | `/api/v1/vehicles/stats` | Get vehicle stats | Admin, Operations |

### Assignments

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/v1/assignments` | List active assignments | Admin, Operations |
| GET | `/api/v1/assignments/:id` | Get assignment by ID | Admin, Operations |
| POST | `/api/v1/assignments` | Create assignment | Admin, Operations |
| DELETE | `/api/v1/assignments/:id` | Unassign vehicle | Admin, Operations |
| GET | `/api/v1/assignments/stats` | Get assignment stats | Admin, Operations |

### Audit Logs

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/v1/audit-logs` | List audit logs | Admin |
| GET | `/api/v1/audit-logs/:entity/:entityId` | Get entity logs | Admin |

## Testing

```bash
# Run all tests
npm test
```

## Project Structure

```
src/
├── controllers/     # Route handlers
├── services/        # Business logic
├── repositories/    # Database operations
├── middleware/      # Auth, validation, error handling
├── routes/          # API route definitions
├── utils/           # Helpers (JWT, bcrypt, logging)
├── validators/      # Zod validation schemas
├── types/           # TypeScript type definitions
└── app.ts           # Application entry point
```

## Database

```bash
# Run migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Open Prisma Studio
npm run db:studio

# Seed database
npm run db:seed
```

## Docker

```bash
# Build image
docker build -t swift-transport-backend .

# Run container
docker run -p 4000:4000 swift-transport-backend
```
