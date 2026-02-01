import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import type { Client, ViewType } from '../../types';

interface MainLayoutProps {
  children: ReactNode;
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  clients: Client[];
  selectedClientId: string | null;
  onSelectClient: (clientId: string) => void;
  onAddClient: () => void;
  companyName: string | null;
  clientName?: string;
  userName?: string;
  onLogout?: () => void;
}

export function MainLayout({
  children,
  currentView,
  onViewChange,
  clients,
  selectedClientId,
  onSelectClient,
  onAddClient,
  companyName,
  clientName,
  userName,
  onLogout,
}: MainLayoutProps) {
  const isHome = currentView === 'dashboard';
  const isClientWorkspace = currentView === 'client-workspace';

  return (
    <div className="h-screen flex bg-primary">
      {/* Sidebar */}
      <Sidebar
        currentView={currentView}
        onViewChange={onViewChange}
        clients={clients}
        selectedClientId={selectedClientId}
        onSelectClient={onSelectClient}
        onAddClient={onAddClient}
        companyName={companyName}
        userName={userName}
        onLogout={onLogout}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header with drag region (hidden on client workspace - it renders its own) */}
        {!isClientWorkspace && (
          <Header currentView={currentView} clientName={clientName} userName={userName} />
        )}

        {/* Content Area */}
        <main
          className={`flex-1 overflow-y-auto ${(isHome || isClientWorkspace) ? '' : 'p-6'}`}
          style={{ backgroundColor: (isHome || isClientWorkspace) ? 'transparent' : 'var(--color-bg-primary)' }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
