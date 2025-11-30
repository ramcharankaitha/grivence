"use client";

import { useSupabase } from '@/hooks/use-supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Database, Cloud, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { useState } from 'react';

export function DatabaseStatus() {
  const { isConfigured, isLoading, storageFunctions } = useSupabase();
  const [testResult, setTestResult] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const testConnection = async () => {
    if (!storageFunctions) return;
    
    setIsTesting(true);
    setTestResult(null);
    
    try {
      const startTime = Date.now();
      const users = await storageFunctions.getAllUsers();
      const duration = Date.now() - startTime;
      
      setTestResult(`✅ Success! Retrieved ${users.length} users in ${duration}ms`);
    } catch (error) {
      setTestResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsTesting(false);
    }
  };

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
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Loading storage configuration...</span>
          </div>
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

        <div className="space-y-3">
          <Button 
            onClick={testConnection} 
            disabled={isTesting || !storageFunctions}
            size="sm"
            variant="outline"
          >
            {isTesting ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Testing...
              </>
            ) : (
              'Test Connection'
            )}
          </Button>
          
          {testResult && (
            <div className="p-3 bg-gray-50 border rounded-lg">
              <p className="text-sm font-mono">{testResult}</p>
            </div>
          )}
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
            <div className="flex gap-2 mt-3">
              <Button 
                size="sm" 
                onClick={() => window.open('https://supabase.com', '_blank')}
              >
                Open Supabase
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => window.open('https://supabase.com/docs/guides/getting-started/quickstarts/nextjs', '_blank')}
              >
                View Docs
              </Button>
            </div>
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
