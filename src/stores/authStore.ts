import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AuthStep = 'login' | 'profile-setup' | 'authenticated';

interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  role?: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  authStep: AuthStep;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  completeProfileSetup: (profile: { name: string; role?: string }) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      authStep: 'login',
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          // Simulate API call - replace with real auth later
          await new Promise((resolve) => setTimeout(resolve, 1000));
          
          // For demo, accept any email/password
          if (!email || !password) {
            throw new Error('Email and password are required');
          }
          
          // Check if user exists (simulated)
          const existingUser = localStorage.getItem('nom-user-profile');
          
          if (existingUser) {
            const user = JSON.parse(existingUser);
            set({ 
              user,
              authStep: 'authenticated',
              isLoading: false 
            });
          } else {
            // New user, needs profile setup
            set({ 
              user: {
                id: crypto.randomUUID(),
                email,
                createdAt: new Date().toISOString(),
              },
              authStep: 'profile-setup',
              isLoading: false 
            });
          }
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Login failed',
            isLoading: false 
          });
        }
      },

      signup: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          
          if (!email || !password) {
            throw new Error('Email and password are required');
          }
          
          if (password.length < 6) {
            throw new Error('Password must be at least 6 characters');
          }
          
          set({ 
            user: {
              id: crypto.randomUUID(),
              email,
              createdAt: new Date().toISOString(),
            },
            authStep: 'profile-setup',
            isLoading: false 
          });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Signup failed',
            isLoading: false 
          });
        }
      },

      completeProfileSetup: async (profile) => {
        set({ isLoading: true, error: null });
        
        try {
          await new Promise((resolve) => setTimeout(resolve, 800));
          
          const currentUser = get().user;
          if (!currentUser) {
            throw new Error('No user found');
          }
          
          const updatedUser = {
            ...currentUser,
            name: profile.name,
            role: profile.role,
          };
          
          // Persist user profile
          localStorage.setItem('nom-user-profile', JSON.stringify(updatedUser));
          
          set({ 
            user: updatedUser,
            authStep: 'authenticated',
            isLoading: false 
          });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Profile setup failed',
            isLoading: false 
          });
        }
      },

      logout: () => {
        localStorage.removeItem('nom-user-profile');
        set({ 
          user: null, 
          authStep: 'login',
          error: null 
        });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'nom-auth',
      partialize: (state) => ({ 
        user: state.user, 
        authStep: state.authStep 
      }),
    }
  )
);
