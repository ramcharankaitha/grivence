import { config } from 'dotenv';

// Load environment variables explicitly
const result1 = config({ path: '.env.local' });
const result2 = config({ path: '.env' });

console.log('Environment Loader - Variables loaded:');
console.log('Dotenv result 1 (.env.local):', result1.error ? result1.error.message : 'Success');
console.log('Dotenv result 2 (.env):', result2.error ? result2.error.message : 'Success');
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Present' : 'Missing');

export const env = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
};
