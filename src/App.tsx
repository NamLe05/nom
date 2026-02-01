import { useEffect, useState } from 'react';
import { MainLayout } from './components/layout';
import { CompanySetup } from './components/company';
import { Dashboard } from './components/dashboard';
import { AddClientModal, ClientList, ClientWorkspace } from './components/clients';
import { LoginPage, ProfileSetupPage } from './components/auth';
import { useCompanyStore, useClientStore, useThemeStore } from './stores';
import type { ViewType } from './types';
import { LoadingOverlay } from './components/ui';

// Development mode - bypass Clerk
const DEV_MODE = true;

interface DevUser {
  name: string;
  email: string;
  onboardingComplete?: boolean;
}

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);

  // Dev mode auth state
  const [devUser, setDevUser] = useState<DevUser | null>(() => {
    if (DEV_MODE) {
      const saved = localStorage.getItem('nom-dev-user');
      return saved ? JSON.parse(saved) : null;
    }
    return null;
  });

  const { company, loadCompany, isLoading: companyLoading } = useCompanyStore();
  const {
    clients,
    selectedClientId,
    loadClients,
    selectClient,
    isLoading: clientsLoading,
  } = useClientStore();

  // Initialize theme
  const theme = useThemeStore((state) => state.theme);
  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, [theme]);

  // Handle dev login
  const handleDevLogin = (user: { name: string; email: string }) => {
    const newUser = { ...user, onboardingComplete: false };
    setDevUser(newUser);
    localStorage.setItem('nom-dev-user', JSON.stringify(newUser));
  };

  // Handle dev logout
  const handleDevLogout = () => {
    setDevUser(null);
    localStorage.removeItem('nom-dev-user');
  };

  // Handle profile setup complete
  const handleProfileComplete = () => {
    if (devUser) {
      const updatedUser = { ...devUser, onboardingComplete: true };
      setDevUser(updatedUser);
      localStorage.setItem('nom-dev-user', JSON.stringify(updatedUser));
    }
  };

  // Load initial data when authenticated
  useEffect(() => {
    const isAuthenticated = DEV_MODE ? devUser?.onboardingComplete : false;
    if (isAuthenticated) {
      loadCompany();
      loadClients();
    }
  }, [devUser, loadCompany, loadClients]);

  // Handle client selection
  const handleSelectClient = (clientId: string) => {
    selectClient(clientId);
    setCurrentView('client-workspace');
  };

  // Handle view change
  const handleViewChange = (view: ViewType) => {
    setCurrentView(view);
    if (view !== 'client-workspace') {
      selectClient(null);
    }
  };

  // Get selected client
  const selectedClient = clients.find((c) => c.id === selectedClientId);

  // Render main content based on current view
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            userName={devUser?.name || 'User'}
            companyName={company?.name || null}
            clientCount={clients.length}
            onNavigate={handleViewChange}
          />
        );
      case 'company':
        return <CompanySetup />;
      case 'clients':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 
                  className="text-xl font-semibold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  Clients
                </h2>
                <p 
                  className="text-sm mt-1"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  Manage and research your clients
                </p>
              </div>
            </div>
            <ClientList
              clients={clients}
              selectedClientId={selectedClientId}
              onSelectClient={handleSelectClient}
            />
          </div>
        );
      case 'client-workspace':
        if (selectedClient) {
          return <ClientWorkspace client={selectedClient} onNavigate={handleViewChange} />;
        }
        return (
          <ClientList
            clients={clients}
            selectedClientId={selectedClientId}
            onSelectClient={handleSelectClient}
          />
        );
      default:
        return (
          <Dashboard
            userName={devUser?.name || 'User'}
            companyName={company?.name || null}
            clientCount={clients.length}
            onNavigate={handleViewChange}
          />
        );
    }
  };

  // === AUTH FLOW ===

  // Not logged in - show login page
  if (!devUser) {
    return <LoginPage onDevLogin={handleDevLogin} />;
  }

  // Logged in but not onboarded - show profile setup
  if (!devUser.onboardingComplete) {
    return (
      <ProfileSetupPage 
        userName={devUser.name}
        userEmail={devUser.email}
        onComplete={handleProfileComplete}
        onLogout={handleDevLogout}
      />
    );
  }

  // Show loading state for initial data load
  const isInitialLoading = companyLoading && clientsLoading && !company && clients.length === 0;

  // Authenticated - show main app
  return (
    <>
      <MainLayout
        currentView={currentView}
        onViewChange={handleViewChange}
        clients={clients}
        selectedClientId={selectedClientId}
        onSelectClient={handleSelectClient}
        onAddClient={() => setIsAddClientModalOpen(true)}
        companyName={company?.name || null}
        clientName={selectedClient?.name}
        userName={devUser.name}
        onLogout={handleDevLogout}
      >
        {isInitialLoading ? (
          <div className="relative h-full">
            <LoadingOverlay message="Loading your workspace..." />
          </div>
        ) : (
          renderContent()
        )}
      </MainLayout>

      <AddClientModal
        open={isAddClientModalOpen}
        onClose={() => setIsAddClientModalOpen(false)}
      />
    </>
  );
}

export default App;
