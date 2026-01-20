# Mohandiss Al Basma - Club Management Platform

<div align="center">

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![Build](https://img.shields.io/badge/build-passing-brightgreen.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

Modern web platform for managing club members, missions, points, and events for Mohandiss Al Basma at FST Béni Mellal.

</div>

---

## 🚀 Tech Stack

- **Frontend:** React 18, TypeScript 5.8, Vite 5.4
- **UI Framework:** shadcn/ui, Tailwind CSS, Radix UI
- **Backend:** Supabase (Auth, Database, Storage)
- **State Management:** TanStack Query v5, React Context
- **Forms:** React Hook Form + Zod validation
- **Routing:** React Router v6
- **Dev Tools:** ESLint, TypeScript, SWC

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ or **Bun** (recommended for faster installs)
- **npm** or **Bun** package manager
- **Supabase** account ([Sign up here](https://supabase.com))

## 🛠️ Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd smile-builder-main
```

### 2. Install Dependencies

Using npm:
```bash
npm install
```

Or using Bun (faster):
```bash
bun install
```

### 3. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and fill in your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key-here
VITE_SUPABASE_PROJECT_ID=your-project-id
```

**Where to find these:**
1. Log in to [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Go to **Settings** → **API**
4. Copy the **Project URL**, **anon/public key**, and **Project ID**

### 4. Run Database Migrations

Apply the Supabase migrations to set up your database schema:

```bash
# If using Supabase CLI
supabase db push

# Or manually apply migrations from supabase/migrations/ folder
```

### 5. Start Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:8080](http://localhost:8080)

## 🏗️ Project Structure

```
smile-builder-main/
├── src/
│   ├── components/
│   │   ├── auth/          # Authentication components
│   │   ├── layout/        # Layout components (Public, Dashboard)
│   │   ├── meetings/      # Meeting-related components
│   │   └── ui/            # shadcn/ui components (52 components)
│   ├── contexts/
│   │   ├── AuthContext.tsx      # Authentication state
│   │   └── LanguageContext.tsx  # i18n support
│   ├── hooks/             # Custom React hooks
│   ├── integrations/
│   │   └── supabase/      # Supabase client & types
│   ├── lib/               # Utility functions
│   ├── pages/
│   │   ├── auth/          # Login/Signup pages
│   │   ├── dashboard/     # Protected dashboard pages
│   │   └── public/        # Public pages (Home, About, Blog)
│   ├── App.tsx            # Main app component
│   └── main.tsx           # Entry point
├── supabase/
│   └── migrations/        # Database migrations (17 files)
├── public/                # Static assets
└── dist/                  # Build output

```

## 🎯 Features

### Authentication & Authorization
- ✅ Email/Password authentication via Supabase
- ✅ Role-Based Access Control (RBAC)
  - **bureau** - Bureau members
  - **admin** - Administrators  
  - **respo** - Committee leaders
  - **member** - Regular members
  - **embesa** - Alumni
- ✅ Protected routes for dashboard and admin areas
- ✅ User status tracking (active, pending, banned, embesa)

### Member Management
- Member profiles with avatars
- Committee assignments (Sponsoring, Communication, Event, Technique, Media, Bureau)
- Points tracking and leaderboard
- Member search and filtering

### Missions & Gamification
- Mission creation and management
- Point-based reward system
- Mission submissions
- Status tracking (open/closed)

### Events & Meetings
- Event scheduling
- RSVP functionality
- Attendance tracking

### Content Management
- Blog system with rich content
- SEO-optimized pages
- Multilingual support (French/English)

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

## 🏗️ Build for Production

```bash
# Production build
npm run build

# Preview production build
npm run preview
```

Build output will be in the `dist/` directory.

### Build Optimizations
- ✅ Code splitting with lazy loading
- ✅ Manual chunk splitting for optimal caching
- ✅ Tree-shaking for minimal bundle size
- ✅ Console removal in production
- ✅ Terser minification

## 📝 Development Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on port 8080 |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix linting errors |
| `npm test` | Run tests |
| `npm run test:coverage` | Generate test coverage |

## 🔐 Security

- ✅ Row Level Security (RLS) policies in Supabase
- ✅ Environment variable validation with Zod
- ✅ XSS protection with DOMPurify
- ✅ Rate limiting for auth operations
- ✅ Protected API routes
- ✅ Secure session management

## 🌍 Internationalization

The app supports multiple languages:
- 🇫🇷 French (default)
- 🇬🇧 English

Language can be toggled via the language switcher in the UI.

## 🤝 Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

### Code Style
- Follow existing code patterns
- Run linting before committing
- Write tests for new features
- Update documentation as needed

## 📚 Additional Documentation

- [Architecture Documentation](./ARCHITECTURE.md) - System design and data flow
- [API Documentation](./docs/API.md) - Supabase API usage
- [Component Library](./docs/COMPONENTS.md) - UI component guide

## 🐛 Troubleshooting

### Common Issues

**Environment variables not loading:**
- Ensure `.env` file is in the root directory
- Restart the dev server after changing `.env`
- Check that variables start with `VITE_`

**Database connection errors:**
- Verify Supabase credentials in `.env`
- Check that migrations have been applied
- Ensure project is not paused in Supabase dashboard

**Build errors:**
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear build cache: `rm -rf dist`
- Check Node.js version is 18+

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Team

**Mohandiss Al Basma** - FST Béni Mellal

---

<div align="center">

Made with ❤️ by the Mohandiss Al Basma team

[Report Bug](../../issues) · [Request Feature](../../issues)

</div>
