'use client';

import { useState, useEffect } from 'react';
import { User, Lock, Eye, EyeOff, BookOpen, Check, X } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { cn, isValidUsername, validatePasswordStrength } from '@/lib/utils';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface SetupFormProps {
  tempUserId: number;
}

export default function SetupForm({ tempUserId }: SetupFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bookName, setBookName] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({});
  
  // Username availability
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);

  const handleFieldFocus = (fieldName: string) => {
    setFieldErrors((prev) => ({ ...prev, [fieldName]: false }));
  };

  const checkUsernameAvailability = async (username: string) => {
    if (!username || !isValidUsername(username)) {
      setUsernameAvailable(null);
      return;
    }

    setUsernameChecking(true);
    try {
      const result = await apiClient.checkUsernameAvailability(username);
      setUsernameAvailable(result.available);
    } catch (error) {
      console.error('Failed to check username:', error);
    } finally {
      setUsernameChecking(false);
    }
  };

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (username.length >= 3) {
        checkUsernameAvailability(username);
      }
    }, 500);

    return () => clearTimeout(debounce);
  }, [username]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors: Record<string, boolean> = {};
    
    if (!username || !isValidUsername(username)) {
      errors.username = true;
      toast.error('Username can only contain a-z and 0-9');
    }
    
    if (usernameAvailable === false) {
      errors.username = true;
      toast.error('Username is already taken');
      return;
    }
    
    if (!password) {
      errors.password = true;
    } else {
      const validation = validatePasswordStrength(password);
      if (!validation.isValid) {
        errors.password = true;
        toast.error(validation.message);
        return;
      }
    }
    
    if (!confirmPassword || password !== confirmPassword) {
      errors.confirmPassword = true;
      toast.error('Passwords do not match');
    }
    
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      await apiClient.setupUserCredentials({
        temp_user_id: tempUserId,
        username,
        password,
        book_name: bookName || undefined,
      });
      
      toast.success('Account setup complete! Welcome aboard!');
      router.push('/dashboard');
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      if (detail?.includes('Username')) {
        setFieldErrors({ username: true });
      }
      toast.error(detail || 'Setup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border-2 border-gray-300 p-8 animate-slide-up">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Complete Your Setup</h1>
          <p className="text-gray-600">Choose your username and secure your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Username
            </label>
            <div className={cn(
              'flex items-center gap-3 px-4 py-3 border-2 rounded-xl transition-colors',
              fieldErrors.username ? 'border-red-500' : 'border-gray-300 focus-within:border-black'
            )}>
              <User className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                onFocus={() => handleFieldFocus('username')}
                className="flex-1 outline-none bg-transparent"
                autoComplete="off"
              />
              {usernameChecking && (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
              )}
              {!usernameChecking && usernameAvailable !== null && (
                usernameAvailable ? (
                  <Check className="w-5 h-5 text-green-500" />
                ) : (
                  <X className="w-5 h-5 text-red-500" />
                )
              )}
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Username only takes a to z and 0 to 9
            </p>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className={cn(
              'flex items-center gap-3 px-4 py-3 border-2 rounded-xl transition-colors',
              fieldErrors.password ? 'border-red-500' : 'border-gray-300 focus-within:border-black'
            )}>
              <Lock className="w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => handleFieldFocus('password')}
                className="flex-1 outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password
            </label>
            <div className={cn(
              'flex items-center gap-3 px-4 py-3 border-2 rounded-xl transition-colors',
              fieldErrors.confirmPassword ? 'border-red-500' : 'border-gray-300 focus-within:border-black'
            )}>
              <Lock className="w-5 h-5 text-gray-400" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onFocus={() => handleFieldFocus('confirmPassword')}
                className="flex-1 outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Book Name (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Book Name <span className="text-gray-400">(Optional)</span>
            </label>
            <div className="flex items-center gap-3 px-4 py-3 border-2 border-gray-300 rounded-xl focus-within:border-black transition-colors">
              <BookOpen className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="My Awesome Book"
                value={bookName}
                onChange={(e) => setBookName(e.target.value)}
                className="flex-1 outline-none bg-transparent"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || usernameAvailable === false || usernameChecking}
            className="w-full py-3 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Setting up...' : 'Complete Setup'}
          </button>
        </form>
      </div>
    </div>
  );
}
