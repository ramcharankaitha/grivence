# Supabase Integration for Nextlinkers VJIT Hackathon

This document explains how to integrate Supabase as the database for your Nextlinkers VJIT Hackathon application.

## 🚀 Quick Start

### 1. Set Up Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and create a new project
2. Copy your project URL and anon key from Settings → API
3. Create a `.env.local` file in your project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 2. Set Up Database Schema

1. Open your Supabase project dashboard
2. Go to SQL Editor
3. Copy and paste the entire content from `supabase-schema.sql`
4. Click "Run" to create all tables and policies

### 3. Start Your Application

```bash
npm run dev
```

The application will automatically detect Supabase configuration and use it instead of localStorage.

## 📁 File Structure

```
src/
├── lib/
│   ├── supabase.ts              # Supabase client configuration
│   ├── supabase-storage.ts      # Supabase database functions
│   ├── migrate-to-supabase.ts   # Migration utilities
│   └── storage.ts               # Original localStorage functions (fallback)
├── hooks/
│   └── use-supabase.ts         # React hook for Supabase integration
└── components/
    └── supabase-status.tsx     # Database status component
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key | Yes |

### Database Tables

The integration includes the following tables:

- **users** - Base user information
- **students** - Student profiles and details
- **staff** - Faculty and staff information
- **faculty_mappings** - Faculty advisor assignments
- **courses** - Course information
- **course_registrations** - Student course enrollments
- **attendance_records** - Attendance tracking
- **attendance_sessions** - Attendance sessions
- **attendance_summaries** - Attendance statistics
- **exam_hall_tickets** - Exam hall tickets
- **seating_arrangements** - Exam seating
- **exam_timetables** - Exam schedules
- **virtual_id_cards** - Student ID cards
- **requests** - Student requests
- **grievances** - Grievance submissions
- **notifications** - System notifications
- **feedback** - User feedback
- **incidents** - Incident reports
- **surveys** - Survey data
- **announcements** - Public announcements

## 🔄 Migration from localStorage

### Automatic Migration

The application automatically detects if Supabase is configured and uses it instead of localStorage. No code changes are required in your components.

### Manual Migration

If you have existing data in localStorage, you can migrate it:

```javascript
import { migrateToSupabase } from './src/lib/migrate-to-supabase';

// Run migration
migrateToSupabase();
```

### Fallback Behavior

If Supabase is not configured, the application falls back to localStorage automatically.

## 🎯 Usage in Components

### Using the Supabase Hook

```tsx
import { useSupabase } from '@/hooks/use-supabase';

function MyComponent() {
  const { isConfigured, isLoading, storageFunctions } = useSupabase();

  if (isLoading) return <div>Loading...</div>;

  const handleGetData = async () => {
    if (storageFunctions) {
      const data = await storageFunctions.getAllStudents();
      console.log(data);
    }
  };

  return (
    <div>
      <p>Database: {isConfigured ? 'Supabase' : 'localStorage'}</p>
      <button onClick={handleGetData}>Get Data</button>
    </div>
  );
}
```

### Using Async Storage

```tsx
import { useAsyncStorage } from '@/hooks/use-supabase';

function MyComponent() {
  const { executeAsync } = useAsyncStorage();

  const handleGetData = async () => {
    try {
      const data = await executeAsync(async (functions) => {
        return await functions.getAllStudents();
      });
      console.log(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return <button onClick={handleGetData}>Get Data</button>;
}
```

## 🔒 Security

### Row Level Security (RLS)

The database schema includes basic RLS policies. For production, customize these policies:

```sql
-- Example: Students can only see their own data
CREATE POLICY "Students can view own data" ON students
  FOR SELECT USING (auth.uid() = user_id);

-- Example: Faculty can see students in their assigned groups
CREATE POLICY "Faculty can view assigned students" ON students
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM faculty_mappings fm
      WHERE fm.faculty_id = auth.uid()
      AND fm.group_key = CONCAT(UPPER(department), '-', batch, '-', section)
    )
  );
```

### Authentication

For production, implement proper authentication:

```tsx
import { supabase } from '@/lib/supabase';

// Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123'
});

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123'
});

// Sign out
await supabase.auth.signOut();
```

## 🚀 Features

### Real-time Updates

Supabase provides real-time subscriptions:

```tsx
import { supabase } from '@/lib/supabase';

useEffect(() => {
  const subscription = supabase
    .channel('attendance-updates')
    .on('postgres_changes', 
      { event: 'INSERT', schema: 'public', table: 'attendance_records' },
      (payload) => {
        console.log('New attendance record:', payload.new);
      }
    )
    .subscribe();

  return () => subscription.unsubscribe();
}, []);
```

### File Storage

Store files in Supabase Storage:

```tsx
import { supabase } from '@/lib/supabase';

// Upload file
const { data, error } = await supabase.storage
  .from('student-photos')
  .upload('photo.jpg', file);

// Download file
const { data } = supabase.storage
  .from('student-photos')
  .getPublicUrl('photo.jpg');
```

### Edge Functions

Use Supabase Edge Functions for server-side logic:

```typescript
// supabase/functions/send-email/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

serve(async (req) => {
  const { to, subject, body } = await req.json();
  
  // Send email logic here
  
  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
```

## 🐛 Troubleshooting

### Common Issues

1. **"Invalid API key" error**
   - Check your environment variables
   - Ensure `.env.local` is in the project root
   - Restart the development server

2. **"Table doesn't exist" error**
   - Run the SQL schema in Supabase
   - Check that all tables were created

3. **"Permission denied" error**
   - Check your RLS policies
   - Ensure user has correct permissions

4. **Connection timeout**
   - Check internet connection
   - Verify Supabase project URL
   - Check firewall settings

### Debug Mode

Enable debug mode to see Supabase queries:

```tsx
import { supabase } from '@/lib/supabase';

// Enable debug mode
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth event:', event, session);
});
```

## 📊 Monitoring

### Database Performance

Monitor your database in the Supabase dashboard:
- Go to Settings → Database
- Check connection pooling
- Monitor query performance
- Set up alerts

### Application Monitoring

Add monitoring to your application:

```tsx
// Track database operations
const trackOperation = (operation: string, duration: number) => {
  console.log(`Operation: ${operation}, Duration: ${duration}ms`);
};

// Use in your functions
const startTime = Date.now();
const data = await storageFunctions.getAllStudents();
const duration = Date.now() - startTime;
trackOperation('getAllStudents', duration);
```

## 🔄 Updates and Maintenance

### Schema Updates

When updating the database schema:

1. Create a new migration file
2. Update the schema in Supabase
3. Test the changes
4. Deploy to production

### Data Backup

Set up regular backups:

1. Go to Settings → Database
2. Enable point-in-time recovery
3. Set up automated backups
4. Test restore procedures

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js with Supabase](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Real-time Subscriptions](https://supabase.com/docs/guides/realtime)
- [Edge Functions](https://supabase.com/docs/guides/functions)

## 🤝 Support

If you encounter any issues:

1. Check the troubleshooting section
2. Review the Supabase documentation
3. Check the application logs
4. Contact the development team

---

**Note**: This integration maintains backward compatibility with localStorage. If Supabase is not configured, the application will continue to work with localStorage as before.
