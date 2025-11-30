# Supabase Setup Guide for Nextlinkers VJIT Hackathon

## 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - **Name**: `nextlinkers-vjit-hackathon`
   - **Database Password**: Choose a strong password
   - **Region**: Choose the closest region to your users
6. Click "Create new project"
7. Wait for the project to be created (usually takes 1-2 minutes)

## 2. Get Your Project Credentials

1. Once your project is ready, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://your-project-id.supabase.co`)
   - **Anon public key** (starts with `eyJ...`)

## 3. Set Up Environment Variables

1. Create a `.env.local` file in your project root
2. Add the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

**Example:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 4. Set Up the Database Schema

1. Go to your Supabase project dashboard
2. Click on **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy and paste the entire content from `supabase-schema.sql`
5. Click **Run** to execute the SQL

This will create all the necessary tables, indexes, and policies for your application.

## 5. Configure Row Level Security (RLS)

The schema includes basic RLS policies that allow all operations. For production, you should customize these policies based on your security requirements.

### Example RLS Policies for Production:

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

## 6. Test the Connection

1. Start your Next.js development server:
   ```bash
   npm run dev
   ```

2. Open your browser and navigate to your application
3. Check the browser console for any Supabase connection errors
4. Try logging in with the default credentials:
   - **Admin**: `admin@netlink.edu` / `admin123`
   - **Student**: `student@netlink.edu` / `student123`
   - **Faculty**: `faculty@netlink.edu` / `faculty123`

## 7. Migrate Existing Data (Optional)

If you have existing data in localStorage, you can migrate it to Supabase:

1. Open your browser's developer console
2. Run the migration function:
   ```javascript
   import { migrateToSupabase } from './src/lib/migrate-to-supabase';
   migrateToSupabase();
   ```

## 8. Production Considerations

### Security:
- Change all default passwords
- Implement proper password hashing (bcrypt, argon2)
- Set up proper RLS policies
- Use environment variables for sensitive data
- Enable email verification for user registration

### Performance:
- Add database indexes for frequently queried columns
- Use database connection pooling
- Implement caching where appropriate
- Monitor query performance

### Monitoring:
- Set up Supabase monitoring
- Monitor database performance
- Set up error tracking
- Monitor user activity

## 9. Troubleshooting

### Common Issues:

1. **"Invalid API key" error**:
   - Check that your environment variables are correct
   - Ensure the `.env.local` file is in the project root
   - Restart your development server after adding environment variables

2. **"Table doesn't exist" error**:
   - Make sure you've run the SQL schema in Supabase
   - Check that all tables were created successfully

3. **"Permission denied" error**:
   - Check your RLS policies
   - Ensure the user has the correct role and permissions

4. **Connection timeout**:
   - Check your internet connection
   - Verify the Supabase project URL is correct
   - Check if there are any firewall restrictions

### Getting Help:

- Check the [Supabase Documentation](https://supabase.com/docs)
- Visit the [Supabase Community](https://github.com/supabase/supabase/discussions)
- Check the [Next.js Documentation](https://nextjs.org/docs)

## 10. Next Steps

After setting up Supabase:

1. **Customize the UI**: Update the components to use the new Supabase functions
2. **Add Authentication**: Implement proper user authentication with Supabase Auth
3. **Add Real-time Features**: Use Supabase's real-time subscriptions
4. **Add File Storage**: Use Supabase Storage for file uploads
5. **Add Email Functions**: Use Supabase Edge Functions for email sending
6. **Deploy**: Deploy your application with the Supabase integration

## Environment Variables Reference

```env
# Required
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional (for server-side operations)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional (for email functions)
SUPABASE_EMAIL_FUNCTION_URL=https://your-project-id.supabase.co/functions/v1/send-email
```
