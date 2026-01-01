'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, LogOut, User, Settings } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const router = useRouter();
  const { user, setUser, clearAuth, setLoading } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      try {
        // Initialize encryption
        if (!apiClient.isEncryptionReady()) {
          await apiClient.fetchPublicKey();
        }

        // Get current user
        const userData = await apiClient.getCurrentUser();
        setUser(userData);
      } catch (error) {
        console.error('Dashboard initialization error:', error);
        clearAuth();
        router.push('/');
      } finally {
        setIsInitializing(false);
      }
    };

    initialize();
  }, []);

  const handleSignOut = async () => {
    try {
      await apiClient.signOut();
      clearAuth();
      toast.success('Signed out successfully');
      router.push('/');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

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

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-black" />
            <span className="text-2xl font-bold">WriteNow</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 px-4 py-2 bg-gray-100 rounded-xl">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.username}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <User className="w-8 h-8 text-gray-600" />
              )}
              <div>
                <p className="font-semibold text-sm">@{user.username}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
            </div>
            
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Welcome Section */}
          <div className="bg-white rounded-3xl shadow-lg border-2 border-gray-200 p-8 mb-8">
            <h1 className="text-4xl font-bold mb-2">
              Welcome back, {user.full_name || user.username}! 👋
            </h1>
            <p className="text-gray-600 text-lg">
              {user.current_book_name
                ? `Continue working on "${user.current_book_name}"`
                : 'Ready to start your writing journey?'}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-600">Projects</h3>
                <BookOpen className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-3xl font-bold">
                {user.current_book_name ? '1' : '0'}
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-600">Words Written</h3>
                <Settings className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-3xl font-bold">0</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-600">Days Active</h3>
                <User className="w-5 h-5 text-purple-500" />
              </div>
              <p className="text-3xl font-bold">
                {Math.floor(
                  (new Date().getTime() - new Date(user.created_at).getTime()) /
                    (1000 * 60 * 60 * 24)
                )}
              </p>
            </div>
          </div>

          {/* Main Writing Area */}
          <div className="bg-white rounded-3xl shadow-lg border-2 border-gray-200 p-8">
            <h2 className="text-2xl font-bold mb-4">Your Writing Space</h2>
            <div className="bg-gray-50 rounded-2xl p-8 min-h-[400px] border-2 border-gray-200">
              <p className="text-gray-400 text-center">
                This is where your writing interface will be. <br />
                Start typing to begin your masterpiece...
              </p>
            </div>
          </div>

          {/* Account Info */}
          <div className="mt-8 bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6">
            <h3 className="text-xl font-bold mb-4">Account Information</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Username</p>
                <p className="font-semibold">@{user.username}</p>
              </div>
              <div>
                <p className="text-gray-600">Email</p>
                <p className="font-semibold">{user.email}</p>
              </div>
              <div>
                <p className="text-gray-600">Member Since</p>
                <p className="font-semibold">
                  {new Date(user.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Last Login</p>
                <p className="font-semibold">
                  {user.last_login
                    ? new Date(user.last_login).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
