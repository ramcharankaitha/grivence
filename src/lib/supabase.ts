import { createClient } from '@supabase/supabase-js'
import { env } from './env-loader'

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY

console.log('Supabase Client Configuration:')
console.log('URL:', supabaseUrl)
console.log('Key:', supabaseAnonKey ? 'Present' : 'Missing')
console.log('Environment check - NODE_ENV:', process.env.NODE_ENV)
console.log('All NEXT_PUBLIC_ vars:', Object.keys(process.env).filter(key => key.startsWith('NEXT_PUBLIC_')))
console.log('Direct env access - NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
console.log('Direct env access - NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Present' : 'Missing')

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

console.log('Supabase client created:', !!supabase)
// Database table names
export const TABLES = {
  USERS: 'users',
  STUDENTS: 'students',
  STAFF: 'staff',
  FACULTY_MAPPINGS: 'faculty_mappings',
  ATTENDANCE_RECORDS: 'attendance_records',
  ATTENDANCE_SESSIONS: 'attendance_sessions',
  ATTENDANCE_SUMMARIES: 'attendance_summaries',
  COURSES: 'courses',
  COURSE_REGISTRATIONS: 'course_registrations',
  EXAM_HALL_TICKETS: 'exam_hall_tickets',
  SEATING_ARRANGEMENTS: 'seating_arrangements',
  EXAM_TIMETABLES: 'exam_timetables',
  VIRTUAL_ID_CARDS: 'virtual_id_cards',
  REQUESTS: 'requests',
  GRIEVANCES: 'grievances',
  NOTIFICATIONS: 'notifications',
  FEEDBACK: 'feedback',
  INCIDENTS: 'incidents',
  SURVEYS: 'surveys',
  ANNOUNCEMENTS: 'announcements'
} as const

// Helper function to handle Supabase errors
export const handleSupabaseError = (error: any, operation: string) => {
  console.error(`Supabase error in ${operation}:`, error)
  throw new Error(`Failed to ${operation}: ${error.message}`)
}

// Helper function to get current timestamp
export const getCurrentTimestamp = () => new Date().toISOString()
