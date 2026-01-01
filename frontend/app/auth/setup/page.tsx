'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import SetupForm from '@/components/SetupForm';
import { apiClient } from '@/lib/api';

function SetupPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [tempUserId, setTempUserId] = useState<number | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      try {
        // Initialize RSA encryption
        if (!apiClient.isEncryptionReady()) {
          await apiClient.fetchPublicKey();
        }

        const userIdParam = searchParams.get('temp_user_id');
        
        if (!userIdParam) {
          router.push('/');
          return;
        }

        setTempUserId(parseInt(userIdParam, 10));
      } catch (error) {
        console.error('Setup initialization error:', error);
        router.push('/');
      } finally {
        setIsInitializing(false);
      }
    };

    initialize();
  }, [searchParams, router]);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-black mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (!tempUserId) {
    return null;
  }

  return <SetupForm tempUserId={tempUserId} />;
}

export default function SetupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-black mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    }>
      <SetupPageContent />
    </Suspense>
  );
}
