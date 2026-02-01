import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Minus,
  ChevronRight,
  Circle,
  Square,
  Eye,
  EyeOff,
  MessageSquare,
  ArrowUp,
  Users,
  Settings,
  Radio,
  Sparkles,
  Plus,
  Check,
  ArrowRight,
  GripHorizontal,
} from 'lucide-react';
import { useOverlayStore, type OverlaySection } from '../../stores/overlayStore';
import { useClientStore } from '../../stores/clientStore';
import { useThemeStore } from '../../stores/themeStore';

// ============================================
// OVERLAY WINDOW — standalone Electron window
// ============================================

export function OverlayWindow() {
  const theme = useThemeStore((s) => s.theme);
  const isDark = theme === 'dark';
  const { hasCompletedSetup } = useOverlayStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Apply theme class to html element for this window
  useEffect(() => {
    document.documentElement.className = isDark ? '' : 'light';
  }, [isDark]);

  // Load clients when overlay window mounts
  useEffect(() => {
    useClientStore.getState().loadClients();
  }, []);

  const handleClose = () => {
    window.api?.closeOverlay();
  };

  const bg = isDark ? '#141414' : '#ffffff';
  const borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)';

  return (
    <div
      className="h-screen flex flex-col overflow-hidden"
      style={{
        backgroundColor: bg,
        borderRadius: 12,
        border: `1px solid ${borderColor}`,
      }}
    >
      {/* Title bar — native drag region */}
      <div
        className="drag-region flex items-center justify-between px-3 py-2 flex-shrink-0"
        style={{
          backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)',
          borderBottom: isCollapsed ? 'none' : `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
        }}
      >
        {/* Left: grip + title */}
        <div className="flex items-center gap-2">
          <GripHorizontal
            className="w-3.5 h-3.5 flex-shrink-0"
            style={{ color: 'var(--color-text-muted)', opacity: 0.5 }}
          />
          <span
            className="text-xs font-semibold tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            nom overlay
          </span>
        </div>

        {/* Right: window controls */}
        <div className="flex items-center gap-0.5 no-drag">
          <button
            onClick={() => setIsCollapsed((c) => !c)}
            className="p-1 rounded-md transition-colors hover:bg-hover"
            style={{ color: 'var(--color-text-muted)' }}
            title={isCollapsed ? 'Expand' : 'Collapse'}
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleClose}
            className="p-1 rounded-md transition-colors hover:bg-hover"
            style={{ color: 'var(--color-text-muted)' }}
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Content — hidden when collapsed */}
      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto">
          {!hasCompletedSetup ? (
            <OnboardingWizard isDark={isDark} />
          ) : (
            <OverlayContent isDark={isDark} />
          )}
        </div>
      )}
    </div>
  );
}

// ============================================
// ONBOARDING WIZARD
// ============================================

function OnboardingWizard({ isDark }: { isDark: boolean }) {
  const { setupStep, completeSetupStep, finishSetup, updateSettings, settings } = useOverlayStore();
  const { clients } = useClientStore();
  const [selectedId, setSelectedId] = useState<string | null>(settings.targetClientId);

  const handleSelectClient = (id: string) => {
    setSelectedId(id);
    updateSettings({ targetClientId: id });
  };

  if (setupStep === 0) {
    return (
      <div className="p-5">
        <div className="mb-5">
          <h2 className="text-sm font-medium mb-1" style={{ color: 'var(--color-text-primary)' }}>
            Welcome to Nom Overlay
          </h2>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
            Select the client you're working with. This helps the assistant provide relevant context.
          </p>
        </div>

        <div className="space-y-1 mb-5 max-h-48 overflow-y-auto">
          {clients.length === 0 ? (
            <p className="text-xs py-4 text-center" style={{ color: 'var(--color-text-muted)' }}>
              No clients yet. You can add one later.
            </p>
          ) : (
            clients.map((client) => (
              <button
                key={client.id}
                onClick={() => handleSelectClient(client.id)}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors text-left"
                style={{
                  backgroundColor: selectedId === client.id
                    ? (isDark ? 'rgba(59,130,246,0.12)' : 'rgba(59,130,246,0.08)')
                    : 'transparent',
                  color: selectedId === client.id
                    ? 'var(--color-accent)'
                    : 'var(--color-text-secondary)',
                  border: `1px solid ${selectedId === client.id
                    ? (isDark ? 'rgba(59,130,246,0.2)' : 'rgba(59,130,246,0.15)')
                    : 'transparent'
                  }`,
                }}
              >
                <Users className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{client.name}</span>
                {selectedId === client.id && <Check className="w-3 h-3 ml-auto flex-shrink-0" />}
              </button>
            ))
          )}
        </div>

        <button
          onClick={completeSetupStep}
          disabled={!selectedId && clients.length > 0}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors disabled:opacity-40"
          style={{
            backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
            color: 'var(--color-text-primary)',
          }}
        >
          Next <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    );
  }

  if (setupStep === 1) {
    return (
      <div className="p-5">
        <div className="mb-5">
          <h2 className="text-sm font-medium mb-1" style={{ color: 'var(--color-text-primary)' }}>
            Meeting Settings
          </h2>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
            Configure how meeting recordings and transcripts are saved.
          </p>
        </div>

        <div className="space-y-3 mb-6">
          <ToggleRow
            isDark={isDark}
            label="Auto-save recordings"
            description="Automatically save meeting recordings when they end"
            checked={settings.autoSaveTranscripts}
            onChange={(v) => updateSettings({ autoSaveTranscripts: v })}
          />
          <ToggleRow
            isDark={isDark}
            label="Save to client folder"
            description="Save transcripts to the client's Meeting Transcripts folder"
            checked={settings.autoSaveToClientFolder}
            onChange={(v) => updateSettings({ autoSaveToClientFolder: v })}
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => useOverlayStore.setState({ setupStep: 0 })}
            className="flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--color-text-muted)',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
            }}
          >
            Back
          </button>
          <button
            onClick={finishSetup}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
              color: 'var(--color-text-primary)',
            }}
          >
            Finish <Check className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}

// ============================================
// OVERLAY CONTENT (post-onboarding)
// ============================================

function OverlayContent({ isDark }: { isDark: boolean }) {
  return (
    <div>
      <AccordionSection
        id="meeting"
        label="Live Meeting"
        icon={<Radio className="w-3 h-3" />}
        isDark={isDark}
      >
        <MeetingSection isDark={isDark} />
      </AccordionSection>

      <AccordionSection
        id="chat"
        label="Chat"
        icon={<MessageSquare className="w-3 h-3" />}
        isDark={isDark}
      >
        <ChatSection isDark={isDark} />
      </AccordionSection>

      <AccordionSection
        id="client"
        label="Client"
        icon={<Users className="w-3 h-3" />}
        isDark={isDark}
      >
        <ClientSection isDark={isDark} />
      </AccordionSection>

      <AccordionSection
        id="settings"
        label="Settings"
        icon={<Settings className="w-3 h-3" />}
        isDark={isDark}
      >
        <SettingsSection isDark={isDark} />
      </AccordionSection>
    </div>
  );
}

// ============================================
// ACCORDION SECTION
// ============================================

function AccordionSection({
  id,
  label,
  icon,
  isDark,
  children,
}: {
  id: OverlaySection;
  label: string;
  icon: React.ReactNode;
  isDark: boolean;
  children: React.ReactNode;
}) {
  const { expandedSections, toggleSection } = useOverlayStore();
  const isExpanded = expandedSections.includes(id);

  return (
    <div style={{ borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'}` }}>
      <button
        onClick={() => toggleSection(id)}
        className="w-full flex items-center gap-2 px-4 py-2.5 transition-colors hover:bg-hover"
      >
        <ChevronRight
          className="w-3 h-3 transition-transform duration-150"
          style={{
            color: 'var(--color-text-muted)',
            transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
          }}
        />
        <span style={{ color: 'var(--color-text-muted)' }}>{icon}</span>
        <span
          className="text-xs font-medium uppercase tracking-wider"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {label}
        </span>
      </button>
      {isExpanded && (
        <div className="px-4 pb-3">
          {children}
        </div>
      )}
    </div>
  );
}

// ============================================
// MEETING SECTION
// ============================================

function MeetingSection({ isDark }: { isDark: boolean }) {
  const { recording, startRecording, stopRecording, toggleTranscript } = useOverlayStore();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!recording.isRecording || !recording.startedAt) {
      setElapsed(0);
      return;
    }
    setElapsed(Math.floor((Date.now() - recording.startedAt) / 1000));
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - recording.startedAt!) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [recording.isRecording, recording.startedAt]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-2.5">
      {/* Recording bar */}
      <div
        className="flex items-center gap-2.5 px-3 py-2 rounded-lg"
        style={{
          backgroundColor: recording.isRecording
            ? (isDark ? 'rgba(239,68,68,0.08)' : 'rgba(239,68,68,0.05)')
            : (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'),
          border: `1px solid ${recording.isRecording
            ? (isDark ? 'rgba(239,68,68,0.15)' : 'rgba(239,68,68,0.12)')
            : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)')
          }`,
        }}
      >
        {recording.isRecording ? (
          <>
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
            <span className="text-xs font-medium flex-1" style={{ color: isDark ? '#fca5a5' : '#dc2626' }}>
              Recording
            </span>
            <span
              className="text-xs font-mono tabular-nums"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {formatTime(elapsed)}
            </span>
            <button
              onClick={stopRecording}
              className="p-1 rounded transition-colors hover:bg-hover"
              style={{ color: 'var(--color-text-muted)' }}
              title="Stop"
            >
              <Square className="w-3 h-3" />
            </button>
          </>
        ) : (
          <>
            <Circle className="w-3 h-3 flex-shrink-0" style={{ color: 'var(--color-text-muted)' }} />
            <span className="text-xs flex-1" style={{ color: 'var(--color-text-muted)' }}>
              Not recording
            </span>
            <button
              onClick={startRecording}
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium transition-colors"
              style={{
                backgroundColor: isDark ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.08)',
                color: isDark ? '#fca5a5' : '#dc2626',
              }}
            >
              <Circle className="w-2.5 h-2.5 fill-current" />
              Start
            </button>
          </>
        )}
      </div>

      {/* Transcript toggle */}
      {recording.isRecording && (
        <button
          onClick={toggleTranscript}
          className="flex items-center gap-1.5 text-xs transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {recording.showTranscript ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          {recording.showTranscript ? 'Hide transcript' : 'Show transcript'}
        </button>
      )}

      {/* Live transcript */}
      {recording.isRecording && recording.showTranscript && (
        <div
          className="rounded-lg p-3 max-h-40 overflow-y-auto"
          style={{
            backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'}`,
          }}
        >
          {recording.liveTranscript ? (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              {recording.liveTranscript}
            </p>
          ) : (
            <p className="text-xs italic" style={{ color: 'var(--color-text-muted)' }}>
              Listening...
            </p>
          )}
        </div>
      )}

      {/* AI Summary */}
      {recording.aiSummary && (
        <div
          className="rounded-lg p-3 max-h-28 overflow-y-auto"
          style={{
            backgroundColor: isDark ? 'rgba(59,130,246,0.05)' : 'rgba(59,130,246,0.03)',
            border: `1px solid ${isDark ? 'rgba(59,130,246,0.1)' : 'rgba(59,130,246,0.08)'}`,
          }}
        >
          <div className="flex items-center gap-1.5 mb-1.5">
            <Sparkles className="w-3 h-3" style={{ color: 'var(--color-accent)' }} />
            <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-accent)' }}>
              AI Summary
            </span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            {recording.aiSummary}
          </p>
        </div>
      )}
    </div>
  );
}

// ============================================
// CHAT SECTION
// ============================================

function ChatSection({ isDark }: { isDark: boolean }) {
  const { chatMessages, chatInput, setChatInput, addChatMessage } = useOverlayStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages.length]);

  const handleSend = () => {
    const text = chatInput.trim();
    if (!text) return;
    addChatMessage('user', text);
    setChatInput('');
    // Simulate AI response
    setTimeout(() => {
      addChatMessage('assistant', 'I\'ll help you with that. This is a placeholder response — LLM integration will provide real answers based on your client context.');
    }, 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-2.5">
      {/* Message list */}
      <div
        className="rounded-lg overflow-y-auto"
        style={{
          maxHeight: 200,
          backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)',
          border: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'}`,
        }}
      >
        {chatMessages.length === 0 ? (
          <div className="p-4 text-center">
            <MessageSquare className="w-5 h-5 mx-auto mb-1.5" style={{ color: 'var(--color-text-muted)', opacity: 0.5 }} />
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              No messages yet
            </p>
          </div>
        ) : (
          <div className="p-2.5 space-y-2">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="rounded-lg px-2.5 py-1.5 max-w-[85%]"
                  style={{
                    backgroundColor: msg.role === 'user'
                      ? (isDark ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0.1)')
                      : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'),
                    border: `1px solid ${msg.role === 'user'
                      ? (isDark ? 'rgba(59,130,246,0.2)' : 'rgba(59,130,246,0.12)')
                      : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)')
                    }`,
                  }}
                >
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    {msg.content}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div
        className="flex items-end gap-1.5 rounded-lg px-2.5 py-2"
        style={{
          backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
          border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
        }}
      >
        <textarea
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask something..."
          rows={1}
          className="flex-1 bg-transparent resize-none focus:outline-none text-xs"
          style={{ color: 'var(--color-text-primary)', lineHeight: '1.5' }}
        />
        <button
          onClick={handleSend}
          className="p-1 rounded-md transition-colors flex-shrink-0"
          style={{
            backgroundColor: chatInput.trim()
              ? (isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)')
              : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'),
            color: chatInput.trim()
              ? (isDark ? '#0a0a0a' : '#fafafa')
              : 'var(--color-text-muted)',
          }}
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================
// CLIENT SECTION
// ============================================

function ClientSection({ isDark }: { isDark: boolean }) {
  const { settings, updateSettings } = useOverlayStore();
  const { clients } = useClientStore();
  const targetClient = clients.find((c) => c.id === settings.targetClientId);

  return (
    <div className="space-y-2.5">
      {/* Current client badge */}
      {targetClient && (
        <div
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg"
          style={{
            backgroundColor: isDark ? 'rgba(59,130,246,0.06)' : 'rgba(59,130,246,0.04)',
            border: `1px solid ${isDark ? 'rgba(59,130,246,0.12)' : 'rgba(59,130,246,0.08)'}`,
          }}
        >
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-semibold flex-shrink-0"
            style={{
              backgroundColor: isDark ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0.1)',
              color: 'var(--color-accent)',
            }}
          >
            {targetClient.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
              {targetClient.name}
            </p>
            <p className="text-[10px] capitalize" style={{ color: 'var(--color-text-muted)' }}>
              {targetClient.status}
            </p>
          </div>
        </div>
      )}

      {/* Client list */}
      <div className="space-y-0.5 max-h-36 overflow-y-auto">
        {clients.map((client) => (
          <button
            key={client.id}
            onClick={() => updateSettings({ targetClientId: client.id })}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors text-left"
            style={{
              backgroundColor: settings.targetClientId === client.id
                ? (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)')
                : 'transparent',
              color: settings.targetClientId === client.id
                ? 'var(--color-text-primary)'
                : 'var(--color-text-secondary)',
            }}
          >
            <Users className="w-3 h-3 flex-shrink-0" style={{ color: 'var(--color-text-muted)' }} />
            <span className="truncate">{client.name}</span>
            {settings.targetClientId === client.id && (
              <Check className="w-3 h-3 ml-auto flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
            )}
          </button>
        ))}
      </div>

      {/* Add new client hint */}
      <button
        className="flex items-center gap-1.5 text-xs transition-colors"
        style={{ color: 'var(--color-text-muted)' }}
      >
        <Plus className="w-3 h-3" />
        Add new client
      </button>
    </div>
  );
}

// ============================================
// SETTINGS SECTION
// ============================================

function SettingsSection({ isDark }: { isDark: boolean }) {
  const { settings, updateSettings, resetSetup } = useOverlayStore();

  return (
    <div className="space-y-3">
      <ToggleRow
        isDark={isDark}
        label="Auto-save recordings"
        description="Save recordings when meetings end"
        checked={settings.autoSaveTranscripts}
        onChange={(v) => updateSettings({ autoSaveTranscripts: v })}
      />
      <ToggleRow
        isDark={isDark}
        label="Save to client folder"
        description="Save transcripts to client's folder"
        checked={settings.autoSaveToClientFolder}
        onChange={(v) => updateSettings({ autoSaveToClientFolder: v })}
      />

      <div
        className="pt-2 mt-2"
        style={{ borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'}` }}
      >
        <button
          onClick={resetSetup}
          className="text-xs transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Re-run setup wizard
        </button>
      </div>
    </div>
  );
}

// ============================================
// TOGGLE ROW (shared)
// ============================================

function ToggleRow({
  isDark,
  label,
  description,
  checked,
  onChange,
}: {
  isDark: boolean;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>
          {label}
        </p>
        <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
          {description}
        </p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className="flex-shrink-0 relative rounded-full transition-colors"
        style={{
          width: 32,
          height: 18,
          backgroundColor: checked
            ? (isDark ? 'rgba(59,130,246,0.5)' : 'rgba(59,130,246,0.4)')
            : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'),
        }}
      >
        <div
          className="absolute top-0.5 rounded-full transition-all duration-150"
          style={{
            width: 14,
            height: 14,
            left: checked ? 15 : 3,
            backgroundColor: checked
              ? (isDark ? '#60a5fa' : '#3b82f6')
              : (isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.25)'),
          }}
        />
      </button>
    </div>
  );
}
