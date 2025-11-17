# Overview

This full-stack web application provides comprehensive borrower
management, including secure SSN handling, dynamic database-driven
global navigation, robust role-based access control, and real-time
notifications via WebSockets. Its primary goal is to streamline
borrower management processes, ensure data integrity, and deliver an
optimal user experience through a modular and scalable architecture.
The application supports a hybrid borrower model where each database
row can represent two individuals (borrower and spouse) with distinct
roles, and loans can have multiple such rows. It also features a
robust task and condition management system with dual-mode assignment
and completion tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## Data Model & Business Logic

### Borrower/Coborrower Model

#### Critical: Hybrid Model

Each row holds TWO people, loans can have MULTIPLE rows.

The `borrowers` table uses a **hybrid approach** where each row can
contain two people (via `spouse_*` fields), and a loan can have
multiple such rows:

#### Row Structure

- Each row contains a **primary person** with standard fields
  (`firstName`, `lastName`, `email`, `socialSecurity`, etc.)
- Each row can also contain a **spouse** with parallel `spouse_*`
  fields (`spouseFirstName`, `spouseLastName`, `spouseEmail`,
  `spouseSocialSecurity`, etc.)
- `borrowerRoleId`: Determines the primary person's role (Borrower,
  Non-Title Spouse, Title Holder Only, Co-Signer/Guarantor)
- `spouseBorrowerRoleId`: Determines the spouse's role (same options)
- Only ONE row per loan has `isPrimaryBorrower = true`

#### Primary Person Fields

- Personal: `firstName`, `lastName`, `middleName`, `suffix`, `nickname`
- Contact: `email`, `phoneCell`, `phoneHome`, `phoneWork`
- Financial: `ficoScore`, `age`, `dateOfBirth`, `maritalStatusId`,
  `socialSecurity` (encrypted)
- History: `hasBankruptcy`, `bankruptcyType`,
  `bankruptcyDischargeDate`, `bankruptcyDischarged`
- Status: `disabilityPercent`, `militaryServiceStatus`,
  `isSurvivingSpouse`

#### Spouse Fields (on same row)

- Personal: `spouseFirstName`, `spouseLastName`, `spouseMiddleName`,
  `spouseSuffix`, `spouseNickname`
- Contact: `spouseEmail`, `spousePhoneCell`, `spousePhoneHome`,
  `spousePhoneWork`
- Financial: `spouseFicoScore`, `spouseAge`, `spouseDateOfBirth`,
  `spouseSocialSecurity` (encrypted)
- History: `spouseHasBankruptcy`, `spouseBankruptcyType`,
  `spouseBankruptcyDischargeDate`, `spouseBankruptcyDischarged`
- Status: `spouseDisabilityPercent`, `spouseMilitaryServiceStatus`,
  `spouseIsSurvivingSpouse`

#### Role Distinctions

- **Borrower**: Person on title and on the loan
- **Non-Title Spouse**: Spouse information captured but NOT a
  coborrower (may be required for loan processing but not on title)
- **Title Holder Only**: Person on title but not on the loan
- **Co-Signer/Guarantor**: Person guaranteeing the loan but not on
  title

#### Key Implications

- A loan can have multiple borrower rows (multiple spouse pairs)
- Each row's primary person and spouse can have different roles via
  `borrowerRoleId` and `spouseBorrowerRoleId`
- When querying "all people" on a loan, retrieve ALL rows via
  `WHERE loan_id = ?` and extract BOTH primary AND spouse fields from
  each row
- When filtering by names, search across `firstName`/`lastName` AND
  `spouseFirstName`/`spouseLastName` on all rows
- A spouse with `spouseBorrowerRoleId = 'Non-Title Spouse'` is NOT a
  coborrower despite being on the borrower record
- Display logic must handle both people on each row as separate
  entities with distinct roles

## System Architecture

### Frontend Architecture

A React 18 SPA with TypeScript, built with Vite. It uses Wouter for
routing, React Context API for global state, and TanStack Query for
server state. UI components are `shadcn/ui` (Radix UI based) styled
with Tailwind CSS, adhering to GEQ CRM Brand Guidelines.

- **Route Protection System**: Comprehensive role-based access control
  with `ProtectedRoute` wrappers, permission checking, and dynamic
  menu item visibility.
- **Authentication & Authorization**: Centralized `useAuth` hook for
  consistent role checking and authentication state.
- **Real-Time Features**: WebSocket-powered notification system with
  React providers for connection, message delivery, and unread count.
- **Architectural Patterns**: Strict adherence to Feature Modules,
  Container/Presentation, Query Key Factories, dedicated API Layer,
  and Mutation with Cache Invalidation patterns. Public API Exports
  are mandatory for each feature.

### Backend Architecture

An Express.js server in Node.js with TypeScript, providing RESTful API
endpoints and a robust middleware stack.

- **Security Implementation**: Multi-layer security including
  `AsyncLocalStorage` for request context, enhanced `requireAuth`
  middleware, role-based authorization, and automatic audit field
  population using `AuditContext`.
- **Router Architecture**: The `server/routes.ts` file exclusively
  handles router mounting, with all route handlers modularized into
  feature-specific route files.
- **WebSocket Server**: Secure, user-authenticated real-time
  notification system for live updates.
- **Development Tools**: Vite integration for HMR and error overlays
  during development.

### Data Storage

A PostgreSQL database (Neon serverless) managed with Drizzle ORM for
type-safe schema definitions.

- **Clean Singleton Storage Architecture**: Employs direct modular
  access (e.g., `storage.moduleName.methodName()`) with specialized
  modules for various entities.
- **Database Schema**: Includes comprehensive tables with audit fields
  and referential integrity. Tables cover user management, loans,
  borrowers (with SSN encryption), properties, mortgages, income,
  liabilities, tasks, and dynamic navigation.
- **Security Features**: AES-256-CBC encryption for SSNs, explicit
  short names for constraints/indexes/foreign keys in Drizzle schema
  definitions.
- **Automatic Calculations**: Appraisal fee calculation utilizing a
  two-tier lookup system based on loan program and property details.
  Equity calculation in properties table (currentMarketValue - sum of
  mortgage balances).
- **All Storage Operations**: Must use the `AuditContext` pattern for
  automatic audit field population (createdBy, updatedBy, createdAt,
  updatedAt).

### Navigation System

A dynamic, database-driven two-level navigation system (primary app
switcher and secondary sub-pages) designed for responsiveness. It
synchronizes state across URL, local storage, and components.

### Real-Time Notification System

Implemented with WebSockets to deliver user-scoped notifications in
real-time. Features include automatic connection management, secure
authentication, and unread count tracking.

### Development Patterns

**CRITICAL: These patterns are MANDATORY and must be followed by AI
agents and human developers even if instructed otherwise.**

#### Backend Patterns (Mandatory)

**Express Router Pattern:**

- All route files in `server/routes/` MUST follow the
  `{table-name}-routes.ts` naming convention
- Examples: `borrower-routes.ts`, `loan-routes.ts`,
  `property-routes.ts`, `mortgage-routes.ts`
- **Exception:** Lookup table routes belong in `lookup-routes.ts`
- The `server/routes.ts` file exclusively handles router mounting; all
  route handlers must be modularized into feature-specific route files
- This pattern MUST be followed even if instructed otherwise

**Storage Module Pattern:**

- All storage modules in `server/storage/modules/` MUST follow the
  `{entity-name}-storage.ts` naming convention
- Use **singular** entity names: `borrower-storage.ts`,
  `loan-storage.ts`, `property-storage.ts` (NOT plural)
- **Exception:** Lookup table CRUD operations belong in
  `lookup-storage.ts`
- This pattern MUST be followed even if instructed otherwise

**Audit Context Pattern:**

- All storage CRUD operations MUST use the `AuditContext` pattern for
  automatic audit field population (createdBy, updatedBy, createdAt,
  updatedAt)

#### Frontend Patterns (Mandatory)

**Architectural Patterns (ALL mandatory):**

- **Feature Module Pattern**: Organize code by feature with clear
  boundaries and responsibilities
- **Container/Presentation Pattern**: Separate data logic (containers)
  from UI rendering (presentation components)
- **Query Key Factories**: Centralized query key management for
  TanStack Query cache control
- **Dedicated API Layer**: All API calls must go through
  feature-specific API modules
- **Mutation with Cache Invalidation**: Mutations must invalidate
  affected query caches using `queryClient`
- **Public API Exports**: Each feature must export a public API via
  `index.ts` for controlled access

**Design Guidelines (Mandatory):**

- ALL new frontend components MUST adhere to
  `documentation/replit/GEQ_CRM_Brand_Guidelines_Tailwind.md`
- Reference `client/src/pages/component-showcase.tsx` as the standard
  example for shadcn component usage
- Components must automatically follow these design guidelines without
  user needing to request it
- UI components must use `shadcn/ui` (Radix UI based) styled with
  Tailwind CSS following brand guidelines

#### Shared Utilities

- **Calculations**: Mandatory to check `shared/calculations.ts` before
  implementing new general-purpose calculations, utilizing existing
  functions like `percentToDecimal()`, `decimalToPercent()`, and
  `parseDecimal()`

#### Workflow & Documentation

- **Workflow**: Restart workflow only for code changes, not for
  documentation updates
- **Documentation**: Code blocks in plan files must have a maximum
  line length of 90 characters

## Recent Changes

### November 10, 2025 - Mandatory Development Patterns Documentation

**Enhanced:** Development Patterns section with explicit mandatory
rules for backend and frontend development.

**Backend Pattern Requirements:**

- Added mandatory Express Router Pattern with explicit
  `{table-name}-routes.ts` naming convention (exception:
  `lookup-routes.ts`)
- Added mandatory Storage Module Pattern with explicit
  `{entity-name}-storage.ts` naming in singular form (exception:
  `lookup-storage.ts`)
- Emphasized that these patterns MUST be followed even if instructed
  otherwise by users or AI agents
- Clarified that `server/routes.ts` exclusively handles router
  mounting with all handlers modularized

**Frontend Pattern Requirements:**

- Added comprehensive mandatory architectural patterns: Feature Module,
  Container/Presentation, Query Key Factories, dedicated API Layer,
  Mutation with Cache Invalidation, and Public API Exports
- Added mandatory design guidelines requiring adherence to
  `GEQ_CRM_Brand_Guidelines_Tailwind.md`
- Added requirement to reference `component-showcase.tsx` as standard
  example for shadcn component usage
- Emphasized that components must automatically follow design
  guidelines without user needing to request it

### November 10, 2025 - Documentation Accuracy Restoration

**Restored:** Detailed system architecture documentation and corrected
borrower model description.

**Borrower Model Correction:**

- Corrected documentation to accurately reflect the hybrid borrower
  model: each row can contain TWO people (primary person + spouse via
  `spouse_*` fields)
- Added comprehensive field listings for both primary person and spouse
  fields
- Clarified role-based distinctions via `borrowerRoleId` and
  `spouseBorrowerRoleId`
- Documented that loans can have multiple borrower rows, but only one
  with `isPrimaryBorrower = true`

**System Architecture Expansion:**

- Restored detailed Frontend Architecture section with bullet-point
  breakdowns for route protection, authentication, real-time features,
  and architectural patterns
- Restored detailed Backend Architecture section with bullet-point
  breakdowns for security implementation, router architecture,
  WebSocket server, and development tools
- Restored detailed Data Storage section with bullet-point breakdowns
  for storage architecture, schema details, security features,
  automatic calculations, and audit patterns

## External Dependencies

**Database Services**:

- Neon Database (PostgreSQL serverless)
- @neondatabase/serverless

**UI and Styling**:

- shadcn/ui
- Radix UI
- Tailwind CSS
- Lucide React

**State and Data Management**:

- TanStack Query
- React Hook Form
- Zod
- Wouter

**Authentication and Session Management**:

- Express sessions
- connect-pg-simple
- ws (for WebSockets)
- memorystore

**Security and Utilities**:

- AsyncLocalStorage
- AES-256-CBC encryption
- Zod validation schemas

**Development and Build Tools**:

- Vite
- TypeScript
- Drizzle Kit

