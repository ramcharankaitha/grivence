"use client";

import { SupabaseDebug } from '@/components/supabase-debug';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Database, AlertCircle, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function DebugPage() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [envStatus, setEnvStatus] = useState<'checking' | 'configured' | 'missing'>('checking');

  useEffect(() => {
    const checkConfiguration = () => {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (url && key) {
        setIsConfigured(true);
        setEnvStatus('configured');
      } else {
        setIsConfigured(false);
        setEnvStatus('missing');
      }
    };

    checkConfiguration();
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Supabase Debug Console</h1>
          <p className="text-gray-600 mt-2">
            Debug and test your Supabase integration
          </p>
        </div>
        <Button 
          onClick={() => window.location.reload()}
          variant="outline"
        >
          Refresh Page
        </Button>
      </div>

      {/* Environment Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Environment Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {envStatus === 'checking' && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500" />}
              {envStatus === 'configured' && <CheckCircle className="h-4 w-4 text-green-500" />}
              {envStatus === 'missing' && <AlertCircle className="h-4 w-4 text-red-500" />}
              <span className="font-medium">
                Environment Variables: {envStatus === 'checking' ? 'Checking...' : envStatus === 'configured' ? 'Configured' : 'Missing'}
              </span>
            </div>

            {envStatus === 'configured' && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Supabase environment variables are properly configured. The application should connect to Supabase.
                </AlertDescription>
              </Alert>
            )}

            {envStatus === 'missing' && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Supabase environment variables are missing. Please check your .env.local file and restart the development server.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">NEXT_PUBLIC_SUPABASE_URL</h4>
                <code className="text-sm text-gray-600 break-all">
                  {process.env.NEXT_PUBLIC_SUPABASE_URL || 'Not set'}
                </code>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">NEXT_PUBLIC_SUPABASE_ANON_KEY</h4>
                <code className="text-sm text-gray-600 break-all">
                  {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY 
                    ? `${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 20)}...` 
                    : 'Not set'
                  }
                </code>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Debug Console */}
      <SupabaseDebug />

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common debugging and testing actions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              onClick={() => window.open('https://supabase.com/dashboard/project/iggkpdyzxzxewyesdgvy', '_blank')}
              className="w-full"
            >
              Open Supabase Dashboard
            </Button>
            <Button 
              onClick={() => window.open('https://supabase.com/dashboard/project/iggkpdyzxzxewyesdgvy/sql', '_blank')}
              variant="outline"
              className="w-full"
            >
              Open SQL Editor
            </Button>
            <Button 
              onClick={() => window.open('https://supabase.com/dashboard/project/iggkpdyzxzxewyesdgvy/table-editor', '_blank')}
              variant="outline"
              className="w-full"
            >
              Open Table Editor
            </Button>
            <Button 
              onClick={() => {
                console.log('Environment Variables:', {
                  url: process.env.NEXT_PUBLIC_SUPABASE_URL,
                  key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
                });
                alert('Environment variables logged to console');
              }}
              variant="outline"
              className="w-full"
            >
              Log Env Vars to Console
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Troubleshooting Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Troubleshooting Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">1. Environment Variables Not Working</h4>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>Ensure .env.local is in the project root directory</li>
                <li>Restart the development server after adding environment variables</li>
                <li>Check that variable names start with NEXT_PUBLIC_</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">2. Database Connection Issues</h4>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>Verify your Supabase project is active</li>
                <li>Check that the database schema has been created</li>
                <li>Ensure your API keys are correct</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">3. Table Access Issues</h4>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>Run the supabase-schema.sql in your Supabase SQL Editor</li>
                <li>Check Row Level Security policies</li>
                <li>Verify table names match the schema</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
