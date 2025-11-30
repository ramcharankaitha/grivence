"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Database, 
  Cloud, 
  AlertCircle, 
  CheckCircle, 
  RefreshCw, 
  Bug,
  Activity,
  Server,
  Users,
  BookOpen,
  Calendar,
  FileText
} from 'lucide-react';
import { supabase, TABLES } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/storage';

interface DebugResult {
  test: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: any;
  duration?: number;
}

export function SupabaseDebug() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<DebugResult[]>([]);
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    setIsConfigured(isSupabaseConfigured());
  }, []);

  const runDebugTests = async () => {
    setIsLoading(true);
    setResults([]);
    const newResults: DebugResult[] = [];

    // Test 1: Environment Variables
    const startTime1 = Date.now();
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (!url || !key) {
        throw new Error('Missing environment variables');
      }
      
      newResults.push({
        test: 'Environment Variables',
        status: 'success',
        message: 'Environment variables are properly configured',
        details: { url: url.substring(0, 30) + '...', keyLength: key.length },
        duration: Date.now() - startTime1
      });
    } catch (error) {
      newResults.push({
        test: 'Environment Variables',
        status: 'error',
        message: `Missing environment variables: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration: Date.now() - startTime1
      });
    }

    // Test 2: Supabase Client Connection
    const startTime2 = Date.now();
    try {
      const { data, error } = await supabase.from('users').select('count').limit(1);
      
      if (error) {
        throw error;
      }
      
      newResults.push({
        test: 'Supabase Connection',
        status: 'success',
        message: 'Successfully connected to Supabase database',
        details: { response: data },
        duration: Date.now() - startTime2
      });
    } catch (error: any) {
      newResults.push({
        test: 'Supabase Connection',
        status: 'error',
        message: `Failed to connect to Supabase: ${error.message}`,
        details: { error: error.code || 'Unknown error' },
        duration: Date.now() - startTime2
      });
    }

    // Test 3: Database Tables
    const startTime3 = Date.now();
    try {
      const tableTests = await Promise.allSettled([
        supabase.from(TABLES.USERS).select('count').limit(1),
        supabase.from(TABLES.STUDENTS).select('count').limit(1),
        supabase.from(TABLES.STAFF).select('count').limit(1),
        supabase.from(TABLES.COURSES).select('count').limit(1),
        supabase.from(TABLES.ATTENDANCE_RECORDS).select('count').limit(1)
      ]);

      const failedTables = tableTests
        .map((result, index) => ({ result, table: Object.values(TABLES)[index] }))
        .filter(({ result }) => result.status === 'rejected')
        .map(({ table }) => table);

      if (failedTables.length > 0) {
        throw new Error(`Missing tables: ${failedTables.join(', ')}`);
      }

      newResults.push({
        test: 'Database Tables',
        status: 'success',
        message: 'All required tables are accessible',
        details: { tablesChecked: tableTests.length },
        duration: Date.now() - startTime3
      });
    } catch (error: any) {
      newResults.push({
        test: 'Database Tables',
        status: 'error',
        message: `Table access error: ${error.message}`,
        details: { error },
        duration: Date.now() - startTime3
      });
    }

    // Test 4: CRUD Operations
    const startTime4 = Date.now();
    try {
      // Test INSERT
      const testUser = {
        email: `test-${Date.now()}@example.com`,
        password_hash: 'test123',
        role: 'student',
        allowed_roles: ['student'],
        is_active: true
      };

      const { data: insertData, error: insertError } = await supabase
        .from(TABLES.USERS)
        .insert([testUser])
        .select()
        .single();

      if (insertError) throw insertError;

      // Test SELECT
      const { data: selectData, error: selectError } = await supabase
        .from(TABLES.USERS)
        .select('*')
        .eq('id', insertData.id)
        .single();

      if (selectError) throw selectError;

      // Test UPDATE
      const { error: updateError } = await supabase
        .from(TABLES.USERS)
        .update({ is_active: false })
        .eq('id', insertData.id);

      if (updateError) throw updateError;

      // Test DELETE
      const { error: deleteError } = await supabase
        .from(TABLES.USERS)
        .delete()
        .eq('id', insertData.id);

      if (deleteError) throw deleteError;

      newResults.push({
        test: 'CRUD Operations',
        status: 'success',
        message: 'All CRUD operations working correctly',
        details: { operations: ['INSERT', 'SELECT', 'UPDATE', 'DELETE'] },
        duration: Date.now() - startTime4
      });
    } catch (error: any) {
      newResults.push({
        test: 'CRUD Operations',
        status: 'error',
        message: `CRUD operation failed: ${error.message}`,
        details: { error: error.code || 'Unknown error' },
        duration: Date.now() - startTime4
      });
    }

    // Test 5: Storage Functions
    const startTime5 = Date.now();
    try {
      const { createUser, getAllUsers } = await import('@/lib/supabase-storage');
      
      // Test creating a user
      const testUser = {
        email: `test-storage-${Date.now()}@example.com`,
        passwordHash: 'test123',
        role: 'student' as const,
        allowedRoles: ['student'],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const createdUser = await createUser(testUser);
      
      // Test getting all users
      const allUsers = await getAllUsers();
      
      // Clean up
      await supabase.from(TABLES.USERS).delete().eq('id', createdUser.id);

      newResults.push({
        test: 'Storage Functions',
        status: 'success',
        message: 'Storage functions working correctly',
        details: { 
          createdUser: createdUser.email,
          totalUsers: allUsers.length 
        },
        duration: Date.now() - startTime5
      });
    } catch (error: any) {
      newResults.push({
        test: 'Storage Functions',
        status: 'error',
        message: `Storage function error: ${error.message}`,
        details: { error: error.message },
        duration: Date.now() - startTime5
      });
    }

    setResults(newResults);
    setIsLoading(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bug className="h-5 w-5" />
            Supabase Debug Console
          </CardTitle>
          <CardDescription>
            Comprehensive debugging and testing for Supabase integration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isConfigured ? (
                <>
                  <Cloud className="h-4 w-4 text-green-500" />
                  <span>Supabase Configured</span>
                </>
              ) : (
                <>
                  <Database className="h-4 w-4 text-yellow-500" />
                  <span>Using localStorage</span>
                </>
              )}
            </div>
            <Badge variant={isConfigured ? "default" : "secondary"}>
              {isConfigured ? "Cloud" : "Local"}
            </Badge>
          </div>

          <Button 
            onClick={runDebugTests} 
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Running Tests...
              </>
            ) : (
              <>
                <Activity className="h-4 w-4 mr-2" />
                Run Debug Tests
              </>
            )}
          </Button>

          {results.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold">Test Results:</h4>
              {results.map((result, index) => (
                <Alert key={index} className={getStatusColor(result.status)}>
                  <div className="flex items-start gap-2">
                    {getStatusIcon(result.status)}
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{result.test}</span>
                        {result.duration && (
                          <span className="text-xs opacity-75">
                            {result.duration}ms
                          </span>
                        )}
                      </div>
                      <AlertDescription className="mt-1">
                        {result.message}
                      </AlertDescription>
                      {result.details && (
                        <details className="mt-2">
                          <summary className="text-xs cursor-pointer opacity-75">
                            View Details
                          </summary>
                          <pre className="text-xs mt-1 p-2 bg-black/5 rounded overflow-auto">
                            {JSON.stringify(result.details, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                </Alert>
              ))}
            </div>
          )}

          {!isConfigured && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Supabase is not configured. The application is using localStorage. 
                To use Supabase, set up your environment variables and restart the server.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Quick Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Database</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {isConfigured ? 'Supabase Cloud' : 'localStorage'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Users</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {results.find(r => r.test === 'CRUD Operations')?.status === 'success' ? 'Working' : 'Unknown'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium">Courses</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {results.find(r => r.test === 'Database Tables')?.status === 'success' ? 'Available' : 'Unknown'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">Attendance</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {results.find(r => r.test === 'Storage Functions')?.status === 'success' ? 'Ready' : 'Unknown'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
