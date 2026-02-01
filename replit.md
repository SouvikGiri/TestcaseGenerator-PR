# PR Test Case Generator

## Overview

A full-stack web application that analyzes GitHub pull requests or raw diff content to automatically generate comprehensive test cases using AI. Users can submit PR URLs or paste diff content, and the system processes them to produce categorized test cases (functional, edge case, regression) with detailed descriptions and expected results.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theme configuration and CSS variables
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Build Tool**: Vite with React plugin

The frontend follows a pages-based structure with shared components. Key pages include Dashboard (review list), NewReview (submission form), and ReviewDetails (generated test cases).

### Backend Architecture
- **Framework**: Express.js 5.x running on Node.js
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts` with Zod validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **AI Integration**: OpenAI API client (via Replit AI Integrations) for test case generation

The server uses a storage abstraction pattern (`IStorage` interface) allowing easy swapping of data backends. Routes are registered dynamically and the app supports both development (Vite middleware) and production (static file serving) modes.

### Data Storage
- **Database**: PostgreSQL
- **Schema Location**: `shared/schema.ts` using Drizzle table definitions
- **Key Tables**:
  - `reviews`: Stores PR metadata, diff content, and processing status
  - `testCases`: Generated test cases linked to reviews with category, steps, and expected results
  - `conversations`/`messages`: Chat functionality for AI integrations

Schema changes are applied using `drizzle-kit push` command.

### Shared Code
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Database table definitions and Zod insert schemas
- `routes.ts`: API route definitions with input/output schemas for type-safe API calls

### Build System
- Development: `tsx` for running TypeScript directly, Vite for frontend HMR
- Production: Custom build script using esbuild (server) and Vite (client), outputs to `dist/`

## External Dependencies

### AI Services
- **OpenAI API**: Used via Replit AI Integrations for generating test cases from diff content
- Environment variables: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Database
- **PostgreSQL**: Primary data store
- Environment variable: `DATABASE_URL`
- Session storage: `connect-pg-simple` for Express sessions

### Replit Integrations
The `server/replit_integrations/` directory contains pre-built modules:
- **audio/**: Voice chat capabilities with STT/TTS
- **chat/**: Text conversation management
- **image/**: Image generation via gpt-image-1
- **batch/**: Rate-limited batch processing utilities

### Key NPM Packages
- Frontend: React, TanStack Query, Radix UI, Framer Motion, date-fns
- Backend: Express, Drizzle ORM, Zod, pg (node-postgres)
- Shared: drizzle-zod for schema-to-Zod conversion