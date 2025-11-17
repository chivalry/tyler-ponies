# Drizzle ORM Migration Guide

## Overview

This project now uses Drizzle ORM for database operations instead of raw SQL queries.
Drizzle provides type-safe database queries with excellent TypeScript integration.

## Key Changes

### Database Schema

Schema is now defined in TypeScript: `server/src/db/schema.ts`

### Database Connection

- Uses `drizzle-orm` for queries
- Pool connection still available via `pool` export from `database.ts`
- Drizzle instance available via `db` export

## Drizzle Commands

### Generate Migrations

Generate SQL migrations from schema changes:

```bash
cd server
npm run db:generate
```

### Apply Migrations

Apply pending migrations to the database:

```bash
cd server
npm run db:migrate
```

### Push Schema (Development)

Push schema changes directly without creating migrations:

```bash
cd server
npm run db:push
```

### Drizzle Studio

Launch the visual database browser:

```bash
cd server
npm run db:studio
```

## Initial Setup

1. Install dependencies:

```bash
cd server
npm install
```

1. Generate the initial migration from schema:

```bash
npm run db:generate
```

1. Start Docker containers:

```bash
docker-compose up -d postgres
```

1. Push schema to database:

```bash
npm run db:push
```

Or apply migration:

```bash
npm run db:migrate
```

## Development Workflow

### Making Schema Changes

1. Edit `server/src/db/schema.ts`
2. Generate migration: `npm run db:generate`
3. Review generated SQL in `server/src/db/migrations/`
4. Apply migration: `npm run db:migrate`

### Quick Development (No Migrations)

For rapid prototyping, you can push schema changes directly:

```bash
npm run db:push
```

**Note:** This doesn't create migration files. Use for development only.

## Query Examples

### Before (Raw SQL)

```typescript
const result = await pool.query('SELECT * FROM ponies WHERE name ILIKE $1', [
  `%${search}%`,
]);
return result.rows;
```

### After (Drizzle)

```typescript
const result = await db
  .select()
  .from(ponies)
  .where(ilike(ponies.name, `%${search}%`));
return result;
```

## Benefits

- **Type Safety**: Compile-time type checking for queries
- **Auto-completion**: IDE support for table columns and relations
- **Migration Management**: Automatic SQL generation from schema changes
- **Less Boilerplate**: Cleaner, more maintainable code
- **Drizzle Studio**: Visual database browser included

## Migration Files

Old migration system (server/src/db/migrate.ts) has been removed. Now use:

- `drizzle-kit generate` to create migrations
- `drizzle-kit migrate` to apply them
- Migrations stored in `server/src/db/migrations/`

## Configuration

Drizzle configuration is in `server/drizzle.config.ts`. It uses the same `DATABASE_URL`
environment variable as before.
