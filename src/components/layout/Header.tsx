import { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Clock, Layers } from 'lucide-react';
import type { ViewType } from '../../types';
import { useThemeStore } from '../../stores';

interface HeaderProps {
  currentView: ViewType;
  clientName?: string;
  userName?: string;
}

const viewTitles: Record<ViewType, string> = {
  dashboard: 'Home',
  company: 'Company Profile',
  clients: 'Clients',
  'client-workspace': 'Client Workspace',
  'meeting-prep': 'Meeting Preparation',
};

export function Header({ currentView, clientName }: HeaderProps) {
  const title = currentView === 'client-workspace' && clientName
    ? clientName
    : viewTitles[currentView];

  const isHome = currentView === 'dashboard';
  const isDark = useThemeStore((s) => s.theme) === 'dark';
  const [overlayOpen, setOverlayOpen] = useState(false);

  // Listen for overlay closed event from main process
  useEffect(() => {
    const cleanup = window.api?.onOverlayClosed?.(() => {
      setOverlayOpen(false);
    });
    return () => { cleanup?.(); };
  }, []);

  const handleToggleOverlay = async () => {
    const isNowOpen = await window.api?.toggleOverlay();
    setOverlayOpen(isNowOpen ?? false);
  };

  return (
    <header
      className="flex items-end justify-between px-4 pb-2 drag-region"
      style={{
        height: '52px',
        backgroundColor: isHome ? 'transparent' : 'var(--color-bg-primary)',
        borderBottom: isHome ? 'none' : '1px solid var(--color-border-subtle)',
      }}
    >
      {/* Left: Navigation + Title */}
      <div className="flex items-center gap-2 no-drag">
        {/* Navigation Buttons */}
        <div className="flex items-center gap-0.5">
          <button
            className="p-1.5 rounded-md transition-colors hover:bg-hover disabled:opacity-30"
            style={{ color: 'var(--color-text-muted)' }}
            title="Go back"
            disabled
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            className="p-1.5 rounded-md transition-colors hover:bg-hover disabled:opacity-30"
            style={{ color: 'var(--color-text-muted)' }}
            title="Go forward"
            disabled
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* History Button */}
        <button
          className="p-1.5 rounded-md transition-colors hover:bg-hover"
          style={{ color: 'var(--color-text-muted)' }}
          title="History"
        >
          <Clock className="w-4 h-4" />
        </button>

        {/* Title (hidden on home) */}
        {!isHome && (
          <>
            <div
              className="w-px h-4 mx-1"
              style={{ backgroundColor: 'var(--color-border-subtle)' }}
            />
            <h1
              className="text-sm font-medium"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {title}
            </h1>
          </>
        )}
      </div>

      {/* Right: Overlay Toggle + Search */}
      <div className="flex items-center gap-2 no-drag">
        <button
          onClick={handleToggleOverlay}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
          style={{
            backgroundColor: overlayOpen
              ? isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'
              : 'transparent',
            color: overlayOpen ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
          }}
          title={overlayOpen ? 'Close Overlay' : 'Open Overlay'}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{overlayOpen ? 'Close' : 'Overlay'}</span>
        </button>
        <div className="relative">
          <Search
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
            style={{ color: 'var(--color-text-muted)' }}
          />
          <input
            type="text"
            placeholder="Search..."
            className="w-52 rounded-lg pl-8 pr-3 py-1.5 text-xs transition-all duration-150 focus:outline-none"
            style={{
              backgroundColor: isHome ? 'rgba(128,128,128,0.1)' : 'var(--color-bg-secondary)',
              border: `1px solid ${isHome ? 'transparent' : 'var(--color-border-subtle)'}`,
              color: 'var(--color-text-primary)',
            }}
          />
        </div>
      </div>
    </header>
  );
}
