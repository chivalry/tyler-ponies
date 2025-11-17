<!-- # G3 Pony Friendship Tracker -->

## Project Overview

A web application to track G3 My Little Pony characters, their hobbies/activities, and
their friendships with other ponies.

## Tech Stack

- **Frontend**: React with TypeScript
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Containerization**: Docker & Docker Compose

## Project Structure

```text
tyler-ponies/
├── client/          # React frontend
├── server/          # Express.js backend
└── docker-compose.yml
```

## Features to Implement

### Phase 1: Foundation

- [ ] Basic project setup
- [ ] Database schema design
- [ ] Database migrations/initialization
- [ ] Basic CRUD API endpoints
- [ ] Drizzle ORM conversion

### Phase 2: Core Features

- [ ] Pony management (Create, Read, Update, Delete)
- [ ] Activity/hobby management
- [ ] Friendship connections between ponies
- [ ] Shared activities between specific ponies
- [ ] Image upload/storage for ponies
- [ ] Search and filter ponies
- [ ] React UI with routing
- [ ] Docker volume for persistent uploads

### Phase 3: Enhancement

- [ ] Visual friendship graph/network
- [ ] Activity suggestions based on friendships
- [ ] Export/import data functionality
- [ ] Testing
- [ ] Deployment setup

## Database Schema

### Tables

#### `ponies`

- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR, NOT NULL)
- `image_url` (VARCHAR, NULL) - For distinguishing duplicate names
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### `activities`

- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR, NOT NULL)
- `description` (TEXT, NULL)
- `is_hobby` (BOOLEAN DEFAULT true) - Can be done solo
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### `pony_activities` (junction table)

- `id` (SERIAL PRIMARY KEY)
- `pony_id` (INTEGER, FOREIGN KEY → ponies.id)
- `activity_id` (INTEGER, FOREIGN KEY → activities.id)
- `created_at` (TIMESTAMP)
- UNIQUE constraint on (pony_id, activity_id)

#### `friendships` (self-referential many-to-many)

- `id` (SERIAL PRIMARY KEY)
- `pony_id` (INTEGER, FOREIGN KEY → ponies.id)
- `friend_id` (INTEGER, FOREIGN KEY → ponies.id)
- `created_at` (TIMESTAMP)
- UNIQUE constraint on (pony_id, friend_id)
- CHECK constraint: pony_id != friend_id

#### `shared_activities` (activities between specific pairs)

- `id` (SERIAL PRIMARY KEY)
- `pony_id_1` (INTEGER, FOREIGN KEY → ponies.id)
- `pony_id_2` (INTEGER, FOREIGN KEY → ponies.id)
- `activity_description` (TEXT, NOT NULL) - e.g., "getting chocolate shakes"
- `created_at` (TIMESTAMP)
- CHECK constraint: pony_id_1 < pony_id_2 (to prevent duplicates)

## API Endpoints

### Ponies

- `GET /api/ponies` - List all ponies (with optional search/filter)
- `GET /api/ponies/:id` - Get single pony with all relationships
- `POST /api/ponies` - Create new pony
- `PUT /api/ponies/:id` - Update pony
- `DELETE /api/ponies/:id` - Delete pony
- `GET /api/ponies/:id/friends` - Get all friends of a pony
- `POST /api/ponies/:id/friends/:friendId` - Add friendship
- `DELETE /api/ponies/:id/friends/:friendId` - Remove friendship

### Activities

- `GET /api/activities` - List all activities
- `GET /api/activities/:id` - Get single activity
- `POST /api/activities` - Create new activity
- `PUT /api/activities/:id` - Update activity
- `DELETE /api/activities/:id` - Delete activity
- `GET /api/activities/:id/ponies` - Get ponies who do this activity

### Pony Activities

- `POST /api/ponies/:id/activities/:activityId` - Add activity to pony
- `DELETE /api/ponies/:id/activities/:activityId` - Remove activity from pony

### Shared Activities

- `GET /api/shared-activities` - List all shared activities
- `POST /api/shared-activities` - Create shared activity between two ponies
- `PUT /api/shared-activities/:id` - Update shared activity
- `DELETE /api/shared-activities/:id` - Delete shared activity
- `GET /api/ponies/:id/shared-activities` - Get all shared activities for a pony

## UI/UX Design

### Pages

#### Pony List Page

- Grid/list view of all ponies with images
- Search by name
- Click to view details

#### Pony Detail Page

- Display pony name and image
- List of hobbies/activities (with add/remove)
- List of friends (with add/remove)
- List of shared activities with specific friends
- Edit pony details

#### Activity Management Page

- List all activities
- Add/edit/delete activities
- See which ponies participate

#### Friendship Network Page (Future)

- Visual graph showing pony connections
- Interactive network diagram

## Notes

- Development environment configured with hot reload
- PostgreSQL data persists in Docker volume
- Environment variables in .env file
- Friendships are bidirectional (if A knows B, then B knows A)
- Shared activities are distinct from general hobbies (e.g., "getting chocolate shakes
  together" vs "likes chocolate")
- Images help distinguish ponies with duplicate names
- **Using Drizzle ORM** for type-safe database queries - see DRIZZLE.md for details
