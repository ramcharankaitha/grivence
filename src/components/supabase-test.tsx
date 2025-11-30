'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function SupabaseTest() {
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'connected' | 'error'>('testing');
  const [errorMessage, setErrorMessage] = useState('');
  const [testData, setTestData] = useState<any>(null);

  useEffect(() => {
    testSupabaseConnection();
  }, []);

  const testSupabaseConnection = async () => {
    try {
      setConnectionStatus('testing');
      
      if (!supabase) {
        throw new Error('Supabase client not initialized');
      }

      // Test connection by trying to access the users table
      const { data, error } = await supabase
        .from('users')
        .select('count')
        .limit(1);

      if (error) {
        throw new Error(`Database error: ${error.message}`);
      }

      setTestData(data);
      setConnectionStatus('connected');
    } catch (error: any) {
      setConnectionStatus('error');
      setErrorMessage(error.message);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Supabase Connection Test</CardTitle>
        <CardDescription>
          Testing connection to Supabase database
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            connectionStatus === 'testing' ? 'bg-yellow-500 animate-pulse' :
            connectionStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'
          }`} />
          <span className="text-sm font-medium">
            {connectionStatus === 'testing' && 'Testing connection...'}
            {connectionStatus === 'connected' && 'Connected to Supabase ✅'}
            {connectionStatus === 'error' && 'Connection failed ❌'}
          </span>
        </div>
        
        {connectionStatus === 'connected' && (
          <div className="text-sm text-green-600">
            <p>✅ Supabase is properly connected!</p>
            <p>✅ Database is accessible</p>
            <p>✅ Environment variables loaded correctly</p>
          </div>
        )}
        
        {connectionStatus === 'error' && (
          <div className="text-sm text-red-600">
            <p>❌ Error: {errorMessage}</p>
          </div>
        )}
        
        <Button onClick={testSupabaseConnection} variant="outline" size="sm">
          Test Again
        </Button>
      </CardContent>
    </Card>
  );
}
