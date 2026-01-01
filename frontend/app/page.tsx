'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Lock, Zap, Shield } from 'lucide-react';
import AuthModal from '@/components/AuthModal';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function HomePage() {
  const router = useRouter();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const initialize = async () => {
      try {
        // Fetch RSA Public Key (Phase 1 of Double-Lock)
        await apiClient.fetchPublicKey();
        
        // Check if user is already authenticated
        try {
          const user = await apiClient.getCurrentUser();
          setUser(user);
          router.push('/dashboard');
        } catch (error) {
          // User not authenticated, stay on home page
          setLoading(false);
        }
      } catch (error) {
        toast.error('Failed to initialize application');
        console.error('Initialization error:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initialize();
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Initializing secure connection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <BookOpen className="w-8 h-8" />
          <span className="text-2xl font-bold">WriteNow</span>
        </div>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="px-6 py-2 bg-white text-black rounded-xl font-semibold hover:bg-gray-200 transition-colors"
        >
          Get Started
        </button>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Your Premium Writing Sanctuary
          </h1>
          <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
            Write, create, and publish with the most secure and powerful desktop writing application. 
            Enhanced with AI, built for professionals.
          </p>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-8 py-4 bg-white text-black rounded-xl text-lg font-semibold hover:bg-gray-200 transition-colors shadow-2xl"
          >
            Start Writing Now
          </button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20 max-w-5xl mx-auto">
          <div className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700">
            <Shield className="w-12 h-12 mb-4 text-blue-400" />
            <h3 className="text-xl font-bold mb-2">Military-Grade Security</h3>
            <p className="text-gray-400">
              Double-Lock encryption protocol with RSA + Argon2. Your data is always encrypted.
            </p>
          </div>
          
          <div className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700">
            <Zap className="w-12 h-12 mb-4 text-yellow-400" />
            <h3 className="text-xl font-bold mb-2">Lightning Fast</h3>
            <p className="text-gray-400">
              Built on FastAPI and Next.js for unmatched performance and responsiveness.
            </p>
          </div>
          
          <div className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700">
            <Lock className="w-12 h-12 mb-4 text-green-400" />
            <h3 className="text-xl font-bold mb-2">Zero Cloud Lock-In</h3>
            <p className="text-gray-400">
              Deploy anywhere - your PC, your server, your rules. Full data sovereignty.
            </p>
          </div>
        </div>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {
          router.push('/dashboard');
        }}
      />
    </div>
  );
}
