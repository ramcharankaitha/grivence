"use client";

import { useSupabase } from '@/hooks/use-supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Database, Cloud, AlertCircle, CheckCircle } from 'lucide-react';

export function SupabaseStatus() {
  const { isConfigured, isLoading, storageFunctions } = useSupabase();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Database Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p>Loading storage configuration...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Database Status
        </CardTitle>
        <CardDescription>
          Current database configuration and connection status
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isConfigured ? (
              <>
                <Cloud className="h-4 w-4 text-green-500" />
                <span>Supabase Database</span>
              </>
            ) : (
              <>
                <Database className="h-4 w-4 text-yellow-500" />
                <span>Local Storage</span>
              </>
            )}
          </div>
          <Badge variant={isConfigured ? "default" : "secondary"}>
            {isConfigured ? "Cloud" : "Local"}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {isConfigured ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) : (
              <AlertCircle className="h-4 w-4 text-yellow-500" />
            )}
            <span className="text-sm">
              {isConfigured 
                ? "Connected to Supabase cloud database" 
                : "Using browser localStorage (development mode)"
              }
            </span>
          </div>
        </div>

        {!isConfigured && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-yellow-800 mb-2">Setup Supabase for Production</h4>
            <p className="text-sm text-yellow-700 mb-3">
              To use a real database instead of localStorage, set up Supabase:
            </p>
            <ol className="text-sm text-yellow-700 space-y-1 list-decimal list-inside">
              <li>Create a Supabase project at supabase.com</li>
              <li>Copy the SQL schema from supabase-schema.sql</li>
              <li>Add your credentials to .env.local</li>
              <li>Restart the development server</li>
            </ol>
            <Button 
              size="sm" 
              className="mt-3"
              onClick={() => window.open('https://supabase.com', '_blank')}
            >
              Open Supabase
            </Button>
          </div>
        )}

        {isConfigured && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <h4 className="font-semibold text-green-800 mb-2">Supabase Connected</h4>
            <p className="text-sm text-green-700">
              Your application is using Supabase as the database. All data will be stored in the cloud and synchronized across devices.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
