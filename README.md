# RSJ - Educational Institution Management System

This is a comprehensive Next.js application for managing educational institutions, built with modern technologies.

## Features

- Multi-role authentication system (Student, Faculty, Admin, HOD, Dean, etc.)
- AI-powered proofreading using Google Gemini
- Workflow-based approval system
- Document generation with digital signatures
- Course registration and management
- Attendance tracking
- Exam services (hall tickets, seating arrangements)
- Virtual ID cards
- Grievance and feedback systems
- Real-time notifications

## Tech Stack

- **Framework**: Next.js 15.3.3
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **AI**: Google Gemini 2.0 (via Genkit)
- **UI**: Radix UI, Tailwind CSS
- **State Management**: React Hooks, localStorage

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env.local` file with:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `src/app/` - Next.js app router pages
- `src/components/` - React components
- `src/lib/` - Utility functions and storage
- `src/hooks/` - Custom React hooks
- `src/ai/` - AI integration (Genkit flows)

## Documentation

- See `docs/blueprint.md` for application architecture
- See `SUPABASE_INTEGRATION.md` for database setup
