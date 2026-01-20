# Mohandiss Al Basma - System Architecture

## Overview

The Mohandiss Al Basma platform is built using a modern three-tier architecture with a React frontend, Supabase backend-as-a-service, and PostgreSQL database.

## Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        A[React App]
        B[React Router]
        C[TanStack Query]
        D[React Context]
    end
    
    subgraph "Service Layer"
        E[Supabase Client]
        F[Auth Service]
        G[Database Service]
        H[Storage Service]
    end
    
    subgraph "Data Layer"
        I[(PostgreSQL)]
        J[Auth System]
        K[File Storage]
    end
    
    A --> B
    A --> C
    A --> D
    D --> E
    C --> E
    E --> F
    E --> G
    E --> H
    F --> J
    G --> I
    H --> K
```

## Technology Stack

### Frontend
- **React 18**: UI library with concurrent features
- **TypeScript 5.8**: Type-safe development
- **Vite 5.4**: Fast build tool with HMR
- **shadcn/ui**: Accessible component library
- **Tailwind CSS**: Utility-first styling

### State Management
- **TanStack Query v5**: Server state management
- **React Context**: Local state and auth
- **React Hook Form**: Form state

### Backend (Supabase)
- **PostgreSQL**: Relational database
- **PostgREST**: Auto-generated REST API
- **GoTrue**: Authentication service
- **Storage**: File management

## Data Flow

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant A as App
    participant AC as AuthContext
    participant S as Supabase
    
    U->>A: Navigate to /auth
    U->>A: Enter credentials
    A->>AC: signIn(email, password)
    AC->>S: auth.signInWithPassword()
    S-->>AC: Session + User
    AC->>AC: Update context state
    AC->>S: Fetch user role
    S-->>AC: Role data
    AC-->>A: Auth state updated
    A->>A: Redirect to /dashboard
```

### Data Fetching Flow

```mermaid
sequenceDiagram
    participant C as Component
    participant TQ as TanStack Query
    participant S as Supabase
    participant DB as Database
    
    C->>TQ: useQuery('members')
    TQ->>TQ: Check cache
    alt Cache Hit
        TQ-->>C: Return cached data
    else Cache Miss
        TQ->>S: supabase.from('profiles')
        S->>DB: SELECT query with RLS
        DB-->>S: Filtered results
        S-->>TQ: Data
        TQ->>TQ: Update cache
        TQ-->>C: Return fresh data
    end
```

## Database Schema

### Core Tables

#### profiles
- `id` (uuid, PK) - User ID from auth.users
- `full_name` (text) - User's full name
- `committee` (enum) - Committee assignment
- `status` (enum) - User status (active, pending, banned, embesa)
- `avatar_url` (text) - Profile picture URL
- `total_points` (int) - Gamification points
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### user_roles
- `user_id` (uuid, FK → profiles.id)
- `role` (enum) - bureau, admin, respo, member, embesa
- `created_at` (timestamp)

#### missions
- `id` (uuid, PK)
- `title` (text)
- `description` (text)
- `points_reward` (int)
- `committee_tag` (enum)
- `status` (enum) - open, closed
- `created_by` (uuid, FK → profiles.id)
- `created_at` (timestamp)

#### mission_submissions
- `id` (uuid, PK)
- `mission_id` (uuid, FK → missions.id)
- `user_id` (uuid, FK → profiles.id)
- `status` (enum) - pending, approved, rejected
- `proof_url` (text)
- `submitted_at` (timestamp)

#### posts
- `id` (uuid, PK)
- `title` (text)
- `content` (text)
- `author_id` (uuid, FK → profiles.id)
- `committee_tag` (enum)
- `visibility` (enum) - public, internal_all, committee_only, admin_only
- `image_url` (text)
- `created_at` (timestamp)

## Row Level Security (RLS)

All tables implement RLS policies to ensure data security:

### Example Policy Structure
- **SELECT**: Users can view data based on visibility and role
- **INSERT**: Authenticated users can create records
- **UPDATE**: Users can update own records, admins can update all
- **DELETE**: Restricted to admins and bureau members

## Component Architecture

### Page Components
Located in `src/pages/`, organized by access level:
- **public/**: Publicly accessible pages
- **auth/**: Authentication pages
- **dashboard/**: Protected pages requiring auth

### Reusable Components
Located in `src/components/`:
- **ui/**: shadcn/ui components (52 components)
- **layout/**: Layout wrappers (PublicLayout, DashboardLayout)
- **auth/**: Auth-specific components
- **meetings/**: Feature-specific components

### Context Providers

#### AuthContext
- Manages authentication state
- Provides user, session, profile, role
- Handles sign in/out operations
- Checks elevated permissions

#### LanguageContext
- Manages i18n state
- Provides translation function
- Supports French/English

## Routing Structure

```
/                          → Home (Public)
/about                     → About (Public)
/team                      → Team (Public)
/blog                      → Blog List (Public)
/blog/:id                  → Blog Post (Public)
/contact                   → Contact (Public)
/auth                      → Login/Signup
/dashboard                 → Feed (Protected)
/dashboard/leaderboard     → Leaderboard (Protected)
/dashboard/members         → Members List (Protected)
/dashboard/members/:id     → Member Profile (Protected)
/dashboard/meetings        → Meetings (Protected)
/dashboard/missions        → Missions (Protected)
/dashboard/profile         → User Profile (Protected)
/dashboard/admin/points    → Points Management (Admin)
/dashboard/admin/blog      → Blog Management (Admin)
```

## Security Measures

### Client-Side
- Route protection with ProtectedRoute component
- Role-based UI rendering
- Rate limiting for auth attempts
- XSS protection with DOMPurify

### Server-Side (Supabase)
- Row Level Security on all tables
- JWT-based authentication
- Secure session management
- API rate limiting

## Performance Optimizations

### Code Splitting
- Route-based lazy loading
- Manual chunk splitting for vendors
- Dynamic imports for heavy components

### Caching Strategy
- TanStack Query with 5-minute stale time
- Optimistic updates for mutations
- Background refetching on reconnect

### Build Optimizations
- Terser minification
- Console removal in production
- Sourcemaps only in development
- Tree shaking for unused code

## Development Workflow

```mermaid
graph LR
    A[Local Dev] --> B[Git Commit]
    B --> C[Lint Check]
    C --> D[Type Check]
    D --> E[Build]
    E --> F[Deploy]
```

### Quality Gates
1. **Linting**: ESLint with strict rules
2. **Type Checking**: TypeScript strict mode
3. **Testing**: Vitest with 60% coverage target
4. **Build**: Vite production build

## Error Handling

### Global Error Boundary
- Catches React component errors
- Displays user-friendly fallback
- Logs errors to console
- Provides retry mechanism

### Query Error Handling
- Automatic retry (1 attempt)
- Error callback logging
- UI error states

## Future Enhancements

1. **Real-time Features**: Supabase Realtime for live updates
2. **Push Notifications**: Browser notifications for events
3. **Analytics**: User behavior tracking
4. **Mobile App**: React Native version
5. **Advanced Gamification**: Badges, achievements, streaks

---

*Last Updated: January 19, 2026*
