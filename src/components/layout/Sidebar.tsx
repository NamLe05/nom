import { useState } from 'react';
import { clsx } from 'clsx';
import {
  Building2,
  Users,
  ChevronRight,
  Settings,
  Sun,
  Moon,
  LogOut,
  Home,
  Plus,
} from 'lucide-react';
import type { Client, ViewType } from '../../types';
import { useThemeStore } from '../../stores/themeStore';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  clients: Client[];
  selectedClientId: string | null;
  onSelectClient: (clientId: string) => void;
  onAddClient: () => void;
  companyName: string | null;
  userName?: string;
  onLogout?: () => void;
}

export function Sidebar({
  currentView,
  onViewChange,
  clients,
  selectedClientId,
  onSelectClient,
  onAddClient,
  companyName,
  userName,
  onLogout,
}: SidebarProps) {
  const [clientsExpanded, setClientsExpanded] = useState(true);
  const { theme, toggleTheme } = useThemeStore();

  return (
    <aside
      className="w-60 h-full flex flex-col"
      style={{ backgroundColor: 'var(--color-bg-secondary)' }}
    >
      {/* Drag region for window - includes space for traffic lights */}
      <div className="h-20 drag-region flex items-end px-4 pb-3">
        <div className="flex items-center gap-2 no-drag">
          <span
            className="text-base font-semibold tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            nom.
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {/* Main Navigation */}
        <div className="space-y-1">
          {/* Dashboard */}
          <button
            onClick={() => onViewChange('dashboard')}
            className={clsx(
              'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-sm transition-colors',
              currentView === 'dashboard'
                ? 'bg-hover'
                : 'hover:bg-hover'
            )}
            style={{
              color: currentView === 'dashboard'
                ? 'var(--color-text-primary)'
                : 'var(--color-text-secondary)'
            }}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>

          {/* Company Profile */}
          <button
            onClick={() => onViewChange('company')}
            className={clsx(
              'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-sm transition-colors',
              currentView === 'company'
                ? 'bg-hover'
                : 'hover:bg-hover'
            )}
            style={{
              color: currentView === 'company'
                ? 'var(--color-text-primary)'
                : 'var(--color-text-secondary)'
            }}
          >
            <Building2 className="w-4 h-4" />
            <span className="truncate">{companyName || 'Company Profile'}</span>
          </button>
        </div>

        {/* Divider */}
        <div
          className="my-3 mx-2 h-px"
          style={{ backgroundColor: 'var(--color-border-subtle)' }}
        />

        {/* Clients Section */}
        <div>
          <div className="flex items-center justify-between px-2.5 mb-1">
            <button
              onClick={() => setClientsExpanded(!clientsExpanded)}
              className="flex items-center gap-1 text-xs font-medium transition-colors hover:opacity-80"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <ChevronRight
                className={clsx(
                  'w-3 h-3 transition-transform duration-150',
                  clientsExpanded && 'rotate-90'
                )}
              />
              <span>Clients</span>
            </button>
            <button
              onClick={onAddClient}
              className="p-1 rounded transition-colors hover:bg-hover"
              style={{ color: 'var(--color-text-muted)' }}
              title="Add Client"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Client List */}
          {clientsExpanded && (
            <div className="space-y-0.5">
              {clients.length === 0 ? (
                <p
                  className="px-2.5 py-2 text-xs"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  No clients yet
                </p>
              ) : (
                clients.map((client) => (
                  <button
                    key={client.id}
                    onClick={() => onSelectClient(client.id)}
                    className={clsx(
                      'w-full flex items-center gap-2 px-2.5 py-1.5 text-sm rounded-md transition-colors',
                      selectedClientId === client.id
                        ? 'bg-hover'
                        : 'hover:bg-hover'
                    )}
                    style={{
                      color: selectedClientId === client.id
                        ? 'var(--color-text-primary)'
                        : 'var(--color-text-secondary)'
                    }}
                  >
                    <Users className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-text-muted)' }} />
                    <span className="truncate">{client.name}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </nav>

      {/* User Section */}
      <div
        className="p-2"
        style={{ borderTop: '1px solid var(--color-border-subtle)' }}
      >
        {/* User Info */}
        {userName && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 mb-1">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0"
              style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              }}
            >
              {userName.charAt(0).toUpperCase()}
            </div>
            <span
              className="text-sm truncate flex-1"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {userName}
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-0.5 px-1">
          <button
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs rounded-md transition-colors hover:bg-hover"
            style={{ color: 'var(--color-text-muted)' }}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
          <button
            className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs rounded-md transition-colors hover:bg-hover"
            style={{ color: 'var(--color-text-muted)' }}
            title="Settings"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          {onLogout && (
            <button
              onClick={onLogout}
              className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs rounded-md transition-colors hover:bg-hover hover:text-red-500"
              style={{ color: 'var(--color-text-muted)' }}
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
