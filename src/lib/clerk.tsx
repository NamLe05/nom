import { ClerkProvider } from '@clerk/clerk-react';
import { ReactNode } from 'react';
import { useThemeStore } from '../stores/themeStore';

// Get Clerk publishable key from environment
const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

interface ClerkProviderWrapperProps {
  children: ReactNode;
}

export function ClerkProviderWrapper({ children }: ClerkProviderWrapperProps) {
  const theme = useThemeStore((state) => state.theme);

  if (!CLERK_PUBLISHABLE_KEY) {
    console.warn('Clerk publishable key not found. Using mock auth.');
    return <>{children}</>;
  }

  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      appearance={{
        baseTheme: theme === 'dark' ? undefined : undefined,
        variables: {
          colorPrimary: '#3b82f6',
          colorBackground: theme === 'dark' ? '#0a0a0a' : '#ffffff',
          colorText: theme === 'dark' ? '#fafafa' : '#0a0a0a',
          colorInputBackground: theme === 'dark' ? '#1a1a1a' : '#f5f5f5',
          colorInputText: theme === 'dark' ? '#fafafa' : '#0a0a0a',
          borderRadius: '0.75rem',
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
