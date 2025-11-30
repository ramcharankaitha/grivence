import { useState, useEffect } from 'react';

export const useSupabase = () => {
  const [isConfigured, setIsConfigured] = useState(false); // Always false for localStorage
  const [isLoading, setIsLoading] = useState(true);
  const [storageFunctions, setStorageFunctions] = useState<any>(null);

  useEffect(() => {
    const loadStorageFunctions = async () => {
      console.log('useSupabase: Loading localStorage functions...');
      try {
        // Always use localStorage functions
        const { getStorageFunctions } = await import('@/lib/storage');
        const functions = await getStorageFunctions();
        console.log('useSupabase: Functions loaded:', Object.keys(functions));
        setStorageFunctions(functions);
        setIsConfigured(false); // Always localStorage
      } catch (error) {
        console.error('Error loading storage functions:', error);
        setIsConfigured(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadStorageFunctions();
  }, []);

  return {
    isConfigured,
    isLoading,
    storageFunctions
  };
};

// Hook for async operations
export const useAsyncStorage = () => {
  const { isConfigured, isLoading, storageFunctions } = useSupabase();
  
  const executeAsync = async (operation: (functions: any) => Promise<any>) => {
    if (isLoading || !storageFunctions) {
      throw new Error('Storage functions not loaded');
    }
    
    return await operation(storageFunctions);
  };

  return {
    isConfigured,
    isLoading,
    executeAsync
  };
};
