# Tyler Ponies - G3 Pony Friendship Tracker

A full-stack web application to track G3 My Little Pony characters, their
hobbies/activities, and their friendships.

## Tech Stack

- **Frontend**: React with TypeScript
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Containerization**: Docker & Docker Compose

## Getting Started

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)

### Quick Start with Docker

1. Copy environment variables:

```bash
cp .env.example .env
```

1. Start all services:

```bash
docker-compose up --build
```

1. Access the application:
   - Frontend: <http://localhost:3000>
   - Backend API: <http://localhost:5000>
   - PostgreSQL: localhost:5432

### Local Development

1. Install dependencies:

```bash
npm install
```

1. Start PostgreSQL:

```bash
docker-compose up -d postgres
```

1. Push database schema:

```bash
npm run db:push
```

1. Start development servers:

```bash
npm run dev
```

This runs both client and server concurrently.

Or run them separately:

```bash
npm run dev:server  # Express server on :5000
npm run dev:client  # React app on :3000
```

## Database Management

### Drizzle ORM Commands

```bash
npm run db:generate  # Generate migrations
npm run db:migrate   # Apply migrations to database
npm run db:push      # Push schema directly (dev)
npm run db:studio    # Open Drizzle Studio
```

See [DRIZZLE.md](DRIZZLE.md) for detailed Drizzle ORM documentation.

## Project Structure

```text
tyler-ponies/
├── client/              # React frontend
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── package.json
├── server/              # Express backend
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── db/
│   │   │   ├── schema.ts
│   │   │   └── migrations/
│   │   └── config/
│   ├── Dockerfile
│   ├── package.json
│   └── drizzle.config.ts
├── docker-compose.yml
├── package.json         # Root workspace config
└── .env
```

## Available Scripts

### Root Level

- `npm run dev` - Run both client and server
- `npm run dev:server` - Run only server
- `npm run dev:client` - Run only client
- `npm run build` - Build both projects
- `npm run db:*` - Database management commands

### Client (workspace)

- `npm start --workspace=client` - Start React dev
- `npm run build --workspace=client` - Build production

### Server (workspace)

- `npm run dev --workspace=server` - Start with reload
- `npm run build --workspace=server` - Compile TS

## API Endpoints

See [plan.md](plan.md) for detailed API documentation.

## Development Notes

- Uses npm workspaces for monorepo management
- Hot reload enabled for both client and server
- PostgreSQL data persists in Docker volume
- Drizzle ORM provides type-safe database queries

## License

ISC
