import { useState } from 'react';
import {
  Users,
  Building2,
  Calendar,
  Mic,
  ArrowUp,
  Plus,
  MessageSquare,
  ListTodo,
  Upload,
  HardDrive,
  Clock,
  ChevronDown,
} from 'lucide-react';
import { useThemeStore } from '../../stores/themeStore';

interface DashboardProps {
  userName: string;
  companyName: string | null;
  clientCount: number;
  onNavigate: (view: 'company' | 'clients') => void;
}

export function Dashboard({ userName, companyName, clientCount, onNavigate }: DashboardProps) {
  const [chatInput, setChatInput] = useState('');
  const [mode, setMode] = useState<'ask' | 'plan'>('ask');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === 'dark';

  const firstName = userName.split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  const boxShadow = isDark
    ? '0 2px 8px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)'
    : '0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)';

  const buttonShadow = isDark
    ? '0 1px 3px rgba(0,0,0,0.3)'
    : '0 1px 3px rgba(0,0,0,0.08)';

  return (
    <div
      className="h-full w-full overflow-y-auto relative"
      style={{ backgroundColor: 'var(--color-bg-primary)' }}
    >
      {/* Content */}
      <div className="relative z-4 max-w-2xl mx-auto px-6 pt-32 pb-10">
        {/* Header */}
        <div className="mb-8">
          <p
            className="text-sm mb-2"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {today}
          </p>
          <h1
            className="text-3xl font-semibold"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {greeting}, {firstName}
          </h1>
        </div>

        {/* Chat Input */}
        <div className="mb-12">
          <div
            className="rounded-xl overflow-visible"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.8)',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)'}`,
              boxShadow: boxShadow,
            }}
          >
            <div className="px-4 py-3">
              <textarea
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={mode === 'ask' ? "Ask anything..." : "Plan a task..."}
                rows={1}
                className="w-full bg-transparent resize-none focus:outline-none text-sm"
                style={{
                  color: 'var(--color-text-primary)',
                  lineHeight: '1.5',
                }}
              />
            </div>

            <div className="flex items-center justify-between px-3 py-2">
              {/* Mode Tabs */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setMode('ask')}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: mode === 'ask'
                      ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)')
                      : 'transparent',
                    color: mode === 'ask'
                      ? 'var(--color-text-primary)'
                      : 'var(--color-text-muted)',
                    boxShadow: mode === 'ask' ? buttonShadow : 'none',
                  }}
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>Ask</span>
                </button>
                <button
                  onClick={() => setMode('plan')}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: mode === 'plan'
                      ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)')
                      : 'transparent',
                    color: mode === 'plan'
                      ? 'var(--color-text-primary)'
                      : 'var(--color-text-muted)',
                    boxShadow: mode === 'plan' ? buttonShadow : 'none',
                  }}
                >
                  <ListTodo className="w-3 h-3" />
                  <span>Plan</span>
                </button>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                {/* Add Button with Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowAddMenu(!showAddMenu)}
                    className="flex items-center gap-1 p-1.5 rounded-md transition-all hover:bg-hover"
                    style={{
                      color: 'var(--color-text-muted)',
                    }}
                    title="Add"
                  >
                    <Plus className="w-4 h-4" />
                    <ChevronDown className="w-3 h-3" />
                  </button>

                  {showAddMenu && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowAddMenu(false)}
                      />
                      <div
                        className="absolute top-full left-0 mt-1 py-1 rounded-lg z-50 min-w-[160px]"
                        style={{
                          backgroundColor: isDark ? '#1f1f1f' : '#ffffff',
                          border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                          boxShadow: isDark
                            ? '0 4px 16px rgba(0,0,0,0.5)'
                            : '0 4px 16px rgba(0,0,0,0.12)',
                        }}
                      >
                        <button
                          onClick={() => setShowAddMenu(false)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-hover transition-colors"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          <Upload className="w-4 h-4" style={{ color: 'var(--color-text-muted)' }} />
                          Upload file
                        </button>
                        <button
                          onClick={() => setShowAddMenu(false)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-hover transition-colors"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          <HardDrive className="w-4 h-4" style={{ color: 'var(--color-text-muted)' }} />
                          Add from Drive
                        </button>
                      </div>
                    </>
                  )}
                </div>

                <button
                  className="p-1.5 rounded-md transition-all hover:bg-hover"
                  style={{
                    color: 'var(--color-text-muted)',
                  }}
                  title="Voice input"
                >
                  <Mic className="w-4 h-4" />
                </button>

                <button
                  className="p-1.5 rounded-md transition-colors"
                  style={{
                    backgroundColor: chatInput.trim()
                      ? (isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)')
                      : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'),
                    color: chatInput.trim()
                      ? (isDark ? '#0a0a0a' : '#fafafa')
                      : 'var(--color-text-muted)',
                    boxShadow: buttonShadow,
                  }}
                  title="Send"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div
          className="mb-8 mx-auto"
          style={{
            width: '60%',
            height: '1px',
            background: isDark
              ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)'
              : 'linear-gradient(90deg, transparent, rgba(0,0,0,0.08), transparent)',
          }}
        />
        {/* Upcoming & Recent Activity */}
        <div className="grid grid-cols-2 gap-6 mb-10">
          {/* Upcoming Meetings */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4" style={{ color: 'var(--color-text-muted)' }} />
              <h2
                className="text-sm font-medium"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Upcoming Meetings
              </h2>
            </div>
            <div
              className="rounded-xl p-6 text-center"
              style={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.7)',
                boxShadow: boxShadow,
                border: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}`,
              }}
            >
              <p
                className="text-sm"
                style={{ color: 'var(--color-text-muted)' }}
              >
                No upcoming meetings
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: 'var(--color-text-muted)', opacity: 0.7 }}
              >
                Connect your calendar to sync
              </p>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4" style={{ color: 'var(--color-text-muted)' }} />
              <h2
                className="text-sm font-medium"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Recent Activity
              </h2>
            </div>
            <div
              className="rounded-xl p-6 text-center"
              style={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.7)',
                boxShadow: boxShadow,
                border: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}`,
              }}
            >
              <p
                className="text-sm"
                style={{ color: 'var(--color-text-muted)' }}
              >
                No recent activity yet
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: 'var(--color-text-muted)', opacity: 0.7 }}
              >
                Your activity will appear here
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div
          className="flex items-center gap-8 p-4 rounded-xl mt-2 mb-10"
          style={{
            backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.7)',
            boxShadow: boxShadow,
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}`,
          }}
        >
          <Stat icon={<Users className="w-4 h-4" />} value={clientCount} label="Clients" />
          <Stat icon={<Calendar className="w-4 h-4" />} value={0} label="Meetings" />
        </div>

        {/* Quick Actions */}
        <div className="space-y-2 mb-8">
          {!companyName && (
            <ActionRow
              icon={<Building2 className="w-4 h-4" />}
              title="Set up company profile"
              onClick={() => onNavigate('company')}
              isDark={isDark}
              boxShadow={boxShadow}
            />
          )}

          <ActionRow
            icon={<Users className="w-4 h-4" />}
            title={clientCount === 0 ? 'Add your first client' : 'View clients'}
            onClick={() => onNavigate('clients')}
            isDark={isDark}
            boxShadow={boxShadow}
          />

          <ActionRow
            icon={<Calendar className="w-4 h-4" />}
            title="Connect calendar"
            isDark={isDark}
            boxShadow={boxShadow}
            disabled
          />
        </div>
      </div>
    </div>
  );
}

// Sub-components
function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span style={{ color: 'var(--color-text-muted)' }}>{icon}</span>
      <span
        className="text-lg font-semibold"
        style={{ color: 'var(--color-text-primary)' }}
      >
        {value}
      </span>
      <span
        className="text-sm"
        style={{ color: 'var(--color-text-muted)' }}
      >
        {label}
      </span>
    </div>
  );
}

interface ActionRowProps {
  icon: React.ReactNode;
  title: string;
  onClick?: () => void;
  isDark: boolean;
  boxShadow: string;
  disabled?: boolean;
}

function ActionRow({ icon, title, onClick, isDark, boxShadow, disabled }: ActionRowProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors hover:bg-hover"
      style={{
        backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.7)',
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}`,
        boxShadow: boxShadow,
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      <span style={{ color: 'var(--color-text-muted)' }}>
        {icon}
      </span>
      <span
        className="text-sm"
        style={{ color: 'var(--color-text-primary)' }}
      >
        {title}
      </span>
    </button>
  );
}
