'use client';

import { useState, useEffect } from 'react';
import { X, Mail, User, Lock, Eye, EyeOff, BookOpen } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { cn, isValidUsername, isValidEmail, validatePasswordStrength } from '@/lib/utils';
import toast from 'react-hot-toast';

type AuthMode = 'signin' | 'signup' | 'forgot-password' | 'reset-password';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [isLoading, setIsLoading] = useState(false);
  
  // Sign In / Sign Up fields
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bookName, setBookName] = useState('');
  
  // UI State
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({});
  
  // Username availability check
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    // Reset form when modal is closed
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const resetForm = () => {
    setIdentifier('');
    setEmail('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setBookName('');
    setFieldErrors({});
    setUsernameAvailable(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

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
      if (mode === 'signup' && username.length >= 3) {
        checkUsernameAvailability(username);
      }
    }, 500);

    return () => clearTimeout(debounce);
  }, [username, mode]);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const { authorization_url } = await apiClient.initiateGoogleAuth();
      window.location.href = authorization_url;
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to initiate Google sign in');
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors: Record<string, boolean> = {};
    
    if (!identifier) errors.identifier = true;
    if (!password) errors.password = true;
    
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      toast.error('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiClient.signIn(identifier, password);
      toast.success('Signed in successfully!');
      onSuccess?.();
      onClose();
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      if (detail === 'Invalid credentials') {
        setFieldErrors({ identifier: true, password: true });
        toast.error('Invalid username/email or password');
      } else {
        toast.error(detail || 'Sign in failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors: Record<string, boolean> = {};
    
    if (!email || !isValidEmail(email)) errors.email = true;
    if (!password) errors.password = true;
    if (!confirmPassword) errors.confirmPassword = true;
    if (password !== confirmPassword) {
      errors.password = true;
      errors.confirmPassword = true;
      toast.error('Passwords do not match');
      return;
    }

    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      errors.password = true;
      toast.error(passwordValidation.message);
      return;
    }
    
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      await apiClient.resetPassword(email, password);
      toast.success('Password reset successfully! Please sign in.');
      setMode('signin');
      resetForm();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Password reset failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md mx-4 bg-white rounded-3xl shadow-2xl border-2 border-gray-300 animate-slide-up">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Tabs */}
        {mode !== 'forgot-password' && mode !== 'reset-password' && (
          <div className="flex border-b-2 border-gray-200">
            <button
              onClick={() => setMode('signin')}
              className={cn(
                'flex-1 py-4 text-center font-semibold transition-all',
                mode === 'signin'
                  ? 'text-black border-b-4 border-black'
                  : 'text-gray-400 hover:text-gray-600'
              )}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('signup')}
              className={cn(
                'flex-1 py-4 text-center font-semibold transition-all',
                mode === 'signup'
                  ? 'text-black border-b-4 border-black'
                  : 'text-gray-400 hover:text-gray-600'
              )}
            >
              Sign Up
            </button>
          </div>
        )}

        {/* Content */}
        <div className="p-8">
          {/* Sign In Mode */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-6">
              <h2 className="text-2xl font-bold text-center mb-6">Welcome Back</h2>
              
              {/* Google Sign In */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="font-medium">Continue with Google</span>
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or continue with</span>
                </div>
              </div>

              {/* Username or Email */}
              <div>
                <div className={cn(
                  'flex items-center gap-3 px-4 py-3 border-2 rounded-xl transition-colors',
                  fieldErrors.identifier ? 'border-red-500' : 'border-gray-300 focus-within:border-black'
                )}>
                  <User className="w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Username or Email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    onFocus={() => handleFieldFocus('identifier')}
                    className="flex-1 outline-none bg-transparent"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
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

              {/* Forgot Password Link */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMode('forgot-password')}
                  className="text-sm text-gray-600 hover:text-black transition-colors"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          {/* Sign Up Mode - Google Only */}
          {mode === 'signup' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-center mb-6">Create Account</h2>
              
              <p className="text-center text-gray-600 mb-6">
                Sign up with Google to get started. You'll set your username and password after signing in.
              </p>
              
              {/* Google Sign Up */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="font-medium">Sign up with Google</span>
              </button>

              <div className="text-center text-sm text-gray-500">
                By signing up, you agree to our Terms of Service and Privacy Policy
              </div>
            </div>
          )}

          {/* Forgot Password Mode */}
          {mode === 'forgot-password' && (
            <form onSubmit={handleResetPassword} className="space-y-6">
              <h2 className="text-2xl font-bold text-center mb-6">Reset Password</h2>
              
              <p className="text-center text-gray-600 mb-6">
                Enter your email and new password to reset your account.
              </p>

              {/* Email */}
              <div>
                <div className={cn(
                  'flex items-center gap-3 px-4 py-3 border-2 rounded-xl transition-colors',
                  fieldErrors.email ? 'border-red-500' : 'border-gray-300 focus-within:border-black'
                )}>
                  <Mail className="w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => handleFieldFocus('email')}
                    className="flex-1 outline-none bg-transparent"
                  />
                </div>
              </div>

              {/* New Password */}
              <div>
                <div className={cn(
                  'flex items-center gap-3 px-4 py-3 border-2 rounded-xl transition-colors',
                  fieldErrors.password ? 'border-red-500' : 'border-gray-300 focus-within:border-black'
                )}>
                  <Lock className="w-5 h-5 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="New Password"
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
                <div className={cn(
                  'flex items-center gap-3 px-4 py-3 border-2 rounded-xl transition-colors',
                  fieldErrors.confirmPassword ? 'border-red-500' : 'border-gray-300 focus-within:border-black'
                )}>
                  <Lock className="w-5 h-5 text-gray-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm New Password"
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

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    resetForm();
                  }}
                  className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
