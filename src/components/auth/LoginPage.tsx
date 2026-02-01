import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Sun, Moon } from 'lucide-react';
import { useThemeStore } from '../../stores/themeStore';

// Development mode - bypass Clerk
const DEV_MODE = true;

interface LoginPageProps {
  onDevLogin?: (user: { name: string; email: string }) => void;
}

export function LoginPage({ onDevLogin }: LoginPageProps) {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { theme, toggleTheme } = useThemeStore();

  // Only use Clerk hooks if not in dev mode
  let signIn: any = null;
  let signUp: any = null;
  let signInLoaded = false;
  let signUpLoaded = false;

  if (!DEV_MODE) {
    // Dynamic import to avoid errors when Clerk is not needed
    try {
      const clerk = require('@clerk/clerk-react');
      const signInHook = clerk.useSignIn();
      const signUpHook = clerk.useSignUp();
      signIn = signInHook.signIn;
      signUp = signUpHook.signUp;
      signInLoaded = signInHook.isLoaded;
      signUpLoaded = signUpHook.isLoaded;
    } catch (e) {
      console.warn('Clerk not available');
    }
  }

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Dev mode - bypass Clerk
    if (DEV_MODE) {
      await new Promise(resolve => setTimeout(resolve, 500));
      if (!email || !password) {
        setError('Please enter email and password');
        setIsLoading(false);
        return;
      }
      onDevLogin?.({ name: name || email.split('@')[0], email });
      setIsLoading(false);
      return;
    }

    // Production mode - use Clerk
    if (!signInLoaded || !signUpLoaded) return;

    try {
      if (isSignup) {
        const result = await signUp.create({
          emailAddress: email,
          password,
          firstName: name.split(' ')[0],
          lastName: name.split(' ').slice(1).join(' ') || undefined,
        });
        if (result.status === 'complete') {
          window.location.reload();
        } else {
          await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
        }
      } else {
        const result = await signIn.create({
          identifier: email,
          password,
        });
        if (result.status === 'complete') {
          window.location.reload();
        }
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider: 'oauth_google' | 'oauth_linkedin_oidc') => {
    // Dev mode - simulate OAuth
    if (DEV_MODE) {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockName = provider === 'oauth_google' ? 'Google User' : 'LinkedIn User';
      const mockEmail = provider === 'oauth_google' ? 'user@gmail.com' : 'user@linkedin.com';
      onDevLogin?.({ name: mockName, email: mockEmail });
      setIsLoading(false);
      return;
    }

    if (!signIn) {
      setError('Authentication not initialized');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await signIn.authenticateWithRedirect({
        strategy: provider,
        redirectUrl: window.location.origin,
        redirectUrlComplete: window.location.origin,
      });
    } catch (err: any) {
      console.error('OAuth error:', err);
      const errorMessage = err.errors?.[0]?.message || err.errors?.[0]?.longMessage;
      if (errorMessage?.includes('not enabled') || errorMessage?.includes('provider')) {
        setError(`${provider === 'oauth_google' ? 'Google' : 'LinkedIn'} sign-in is not enabled. Enable it in your Clerk dashboard.`);
      } else {
        setError(errorMessage || 'OAuth sign-in failed');
      }
      setIsLoading(false);
    }
  };

  const isDark = theme === 'dark';

  // 3D circle styles
  const circle3DStyle = (size: number, depth: 'light' | 'medium' | 'deep') => {
    const baseColor = isDark ? '#18181b' : '#f4f4f5';
    const shadowColor = isDark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.1)';
    const highlightColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)';

    const shadows = {
      light: `
        inset 4px 4px 8px ${highlightColor},
        inset -4px -4px 8px ${shadowColor},
        4px 4px 16px ${shadowColor}
      `,
      medium: `
        inset 6px 6px 12px ${highlightColor},
        inset -6px -6px 12px ${shadowColor},
        8px 8px 24px ${shadowColor}
      `,
      deep: `
        inset 8px 8px 16px ${highlightColor},
        inset -8px -8px 16px ${shadowColor},
        12px 12px 32px ${shadowColor}
      `,
    };

    return {
      width: `${size}px`,
      height: `${size}px`,
      backgroundColor: baseColor,
      boxShadow: shadows[depth],
    };
  };

  return (
    <div
      className="min-h-screen flex relative overflow-hidden"
      style={{ backgroundColor: isDark ? '#0a0a0a' : '#ffffff' }}
    >
      {/* Theme toggle - bottom right */}
      <button
        onClick={toggleTheme}
        className="absolute bottom-6 right-6 z-30 no-drag w-10 h-10 rounded-full flex items-center justify-center transition-colors"
        style={{
          backgroundColor: isDark ? '#27272a' : '#e4e4e7',
          color: isDark ? '#a1a1aa' : '#52525b',
        }}
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* 3D Overlapping circles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Large circle - top left */}
        <div
          className="absolute rounded-full"
          style={{
            ...circle3DStyle(500, 'deep'),
            top: '-100px',
            left: '10%',
          }}
        />
        {/* Medium circle - overlaps center */}
        <div
          className="absolute rounded-full"
          style={{
            ...circle3DStyle(350, 'medium'),
            top: '25%',
            left: '35%',
          }}
        />
        {/* Small accent circle - sits on border */}
        <div
          className="absolute rounded-full"
          style={{
            ...circle3DStyle(250, 'light'),
            top: '70%',
            left: '55%',
            transform: 'translate(-50%, -50%)',
          }}
        />
        {/* Bottom large circle */}
        <div
          className="absolute rounded-full"
          style={{
            ...circle3DStyle(420, 'deep'),
            bottom: '-120px',
            left: '20%',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            ...circle3DStyle(300, 'deep'),
            top: '-10%',
            right: '-10%',
          }}
        />
        {/* Circle in right panel */}
        <div
          className="absolute rounded-full"
          style={{
            ...circle3DStyle(200, 'light'),
            top: '5%',
            right: '5%',
          }}
        />
        {/* Small circle bottom right */}
        <div
          className="absolute rounded-full"
          style={{
            ...circle3DStyle(90, 'light'),
            bottom: '25%',
            right: '20%',
          }}
        />
      </div>

      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[50%] flex-col p-12 relative z-10">
        {/* Drag region */}
        <div className="absolute top-0 left-0 right-0 h-12 drag-region" />

        {/* Logo */}
        <div className="relative z-10 pt-4">
          <h1
            className="text-3xl font-bold tracking-tight"
            style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
          >
            nom.
          </h1>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-lg">
          <h2
            className="text-5xl font-black leading-[0.95] mb-8 tracking-tight"
            style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
          >
            DIGEST CONTEXT DELIVER CLARITY
          </h2>
          <p
            className="text-lg"
            style={{ color: isDark ? '#52525b' : '#71717a' }}
          >
            Intelligence for production.
          </p>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p
            className="text-sm"
            style={{ color: isDark ? '#27272a' : '#d4d4d8' }}
          >
            © 2025 nom.
          </p>
        </div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="flex-1 flex flex-col relative z-20">
        {/* Drag region */}
        <div className="h-12 drag-region flex items-end justify-between px-8 pb-2">
          {/* Mobile logo */}
          <h1
            className="lg:hidden text-2xl font-bold tracking-tight no-drag"
            style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
          >
            nom
          </h1>
        </div>

        {/* Form Container */}
        <div className="flex-1 flex items-center justify-center px-8 pb-12">
          <div
            className="w-full max-w-sm p-8 rounded-3xl relative"
            style={{
              backgroundColor: isDark ? 'rgba(10, 10, 10, 0.85)' : 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(24px)',
            }}
          >
            {/* Header */}
            <div className="mb-8">
              <h2
                className="text-2xl font-bold mb-2"
                style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
              >
                {isSignup ? 'Create account' : 'Welcome back'}
              </h2>
              <p style={{ color: isDark ? '#52525b' : '#71717a' }}>
                {isSignup ? 'Start your free trial' : 'Sign in to continue'}
              </p>
            </div>

            {/* Email Form */}
            <form onSubmit={handleEmailSignIn} className="space-y-4">
              {/* Name field - only show on signup */}
              {isSignup && (
                <div>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{ color: isDark ? '#71717a' : '#52525b' }}
                  >
                    Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-4 py-3.5 rounded-xl text-sm transition-colors focus:outline-none"
                    style={{
                      backgroundColor: isDark ? '#18181b' : '#f4f4f5',
                      color: isDark ? '#fafafa' : '#0a0a0a',
                    }}
                  />
                </div>
              )}

              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: isDark ? '#71717a' : '#52525b' }}
                >
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-4 py-3.5 rounded-xl text-sm transition-colors focus:outline-none"
                  style={{
                    backgroundColor: isDark ? '#18181b' : '#f4f4f5',
                    color: isDark ? '#fafafa' : '#0a0a0a',
                  }}
                  required
                />
              </div>

              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: isDark ? '#71717a' : '#52525b' }}
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3.5 pr-12 rounded-xl text-sm transition-colors focus:outline-none"
                    style={{
                      backgroundColor: isDark ? '#18181b' : '#f4f4f5',
                      color: isDark ? '#fafafa' : '#0a0a0a',
                    }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1"
                    style={{ color: isDark ? '#52525b' : '#a1a1aa' }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  className="p-3 rounded-xl text-sm"
                  style={{
                    backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
                    color: '#ef4444',
                  }}
                >
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-medium transition-colors disabled:opacity-50"
                style={{
                  backgroundColor: isDark ? '#fafafa' : '#0a0a0a',
                  color: isDark ? '#0a0a0a' : '#fafafa',
                }}
              >
                {isLoading ? (
                  <div
                    className="w-5 h-5 rounded-full animate-spin"
                    style={{
                      border: `2px solid ${isDark ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'}`,
                      borderTopColor: isDark ? '#0a0a0a' : '#fafafa',
                    }}
                  />
                ) : (
                  <>
                    {isSignup ? 'Create account' : 'Sign in'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Toggle Mode + OAuth */}
            <div className="mt-6 text-center">
              <p
                className="text-sm mb-4"
                style={{ color: isDark ? '#52525b' : '#a1a1aa' }}
              >
                {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignup(!isSignup);
                    setError('');
                  }}
                  className="font-semibold transition-colors"
                  style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
                >
                  {isSignup ? 'Sign in' : 'Sign up'}
                </button>
              </p>

              {/* OAuth Icon Buttons - Square with radius */}
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => handleOAuthSignIn('oauth_google')}
                  className="w-12 h-12 rounded-xl flex items-center justify-center transition-opacity hover:opacity-70"
                  style={{ backgroundColor: isDark ? '#18181b' : '#f4f4f5' }}
                  title="Continue with Google"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                </button>

                <button
                  onClick={() => handleOAuthSignIn('oauth_linkedin_oidc')}
                  className="w-12 h-12 rounded-xl flex items-center justify-center transition-opacity hover:opacity-70"
                  style={{ backgroundColor: isDark ? '#18181b' : '#f4f4f5' }}
                  title="Continue with LinkedIn"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#0A66C2">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
