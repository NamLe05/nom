import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Building2,
  Users,
  FileText,
  Network,
  Sparkles,
  Calendar,
  Plus,
  Trash2,
  MessageSquare,
  LayoutGrid,
  ExternalLink,
  Search,
  FolderPlus,
  Folder,
  File,
  X,
  ChevronRight,
  Mail,
  Briefcase,
  MapPin,
  DollarSign,
  Shield,
  Clock,
  Layers,
} from 'lucide-react';
import { Button } from '../ui';
import { useClientStore } from '../../stores';
import { useThemeStore } from '../../stores/themeStore';
import type { Client, ViewType } from '../../types';

// ============================================
// TYPES
// ============================================

interface GraphNode {
  id: string;
  x: number;
  y: number;
  label: string;
  type: 'company' | 'client' | 'service' | 'need' | 'individual';
  subtitle?: string;
  email?: string;
}

interface GraphEdge {
  id: string;
  from: string;
  to: string;
  type: 'owns' | 'has' | 'matches' | 'involved';
}

interface DocFolder {
  id: string;
  name: string;
  files: DocFile[];
}

interface DocFile {
  id: string;
  name: string;
  type: string;
  date: string;
}

type ViewMode = 'board' | 'graph';
type TabType = 'overview' | 'build' | 'chat' | 'docs';

// ============================================
// CONSTANTS
// ============================================

const REALISTIC_CLIENT_DATA = {
  services: ['EHR Implementation', 'Interoperability Suite', 'Patient Engagement', 'Clinical Decision Support'],
  needs: [
    'Unified patient record across campuses',
    'Real-time data exchange with affiliates',
    'Reduced administrative burden',
    'Value-based care metrics compliance',
    'Legacy system modernization',
  ],
  individuals: [
    { name: 'Dr. Sarah Chen', role: 'Chief Medical Information Officer', email: 'sarah.chen@example.com' },
    { name: 'James Mitchell', role: 'VP of IT Operations', email: 'j.mitchell@example.com' },
    { name: 'Lisa Rodriguez', role: 'Clinical Operations Director', email: 'l.rodriguez@example.com' },
  ],
};

const EXPANDED_INFO = {
  founded: '2007',
  headquarters: 'San Francisco, CA',
  revenue: '$2.4B ARR',
  employees: '12,500+',
  segment: 'Enterprise Healthcare',
  contractValue: '$4.2M',
  renewalDate: 'March 2026',
  accountTier: 'Strategic',
};

function createInitialNodes(clientName: string): GraphNode[] {
  return [
    { id: 'epic', x: 300, y: 90, label: 'Epic', type: 'company', subtitle: 'Our Company' },
    { id: 'client', x: 700, y: 90, label: clientName, type: 'client', subtitle: 'Client' },
    ...REALISTIC_CLIENT_DATA.services.map((s, i) => ({
      id: `svc-${i}`, x: 150, y: 240 + i * 80, label: s, type: 'service' as const,
    })),
    ...REALISTIC_CLIENT_DATA.needs.slice(0, 4).map((n, i) => ({
      id: `need-${i}`, x: 850, y: 240 + i * 80, label: n, type: 'need' as const,
    })),
    ...REALISTIC_CLIENT_DATA.individuals.map((p, i) => ({
      id: `person-${i}`, x: 400 + i * 150, y: 280 + (i % 2) * 100,
      label: p.name, subtitle: p.role, email: p.email, type: 'individual' as const,
    })),
  ];
}

function createInitialEdges(): GraphEdge[] {
  const edges: GraphEdge[] = [];
  let id = 0;
  for (let i = 0; i < 4; i++) edges.push({ id: `e${id++}`, from: 'epic', to: `svc-${i}`, type: 'owns' });
  for (let i = 0; i < 4; i++) edges.push({ id: `e${id++}`, from: 'client', to: `need-${i}`, type: 'has' });
  for (let i = 0; i < 4; i++) edges.push({ id: `e${id++}`, from: `svc-${i}`, to: `need-${i}`, type: 'matches' });
  edges.push({ id: `e${id++}`, from: 'person-0', to: 'svc-0', type: 'involved' });
  edges.push({ id: `e${id++}`, from: 'person-0', to: 'need-0', type: 'involved' });
  edges.push({ id: `e${id++}`, from: 'person-1', to: 'svc-1', type: 'involved' });
  edges.push({ id: `e${id++}`, from: 'person-1', to: 'need-1', type: 'involved' });
  edges.push({ id: `e${id++}`, from: 'person-2', to: 'svc-2', type: 'involved' });
  edges.push({ id: `e${id++}`, from: 'person-2', to: 'need-2', type: 'involved' });
  return edges;
}

const DEFAULT_FOLDERS: DocFolder[] = [
  {
    id: 'proposals', name: 'Proposals', files: [
      { id: 'f1', name: 'Q4 Service Proposal.pdf', type: 'pdf', date: 'Jan 15, 2026' },
      { id: 'f2', name: 'Pricing Breakdown.xlsx', type: 'xlsx', date: 'Jan 12, 2026' },
    ]
  },
  {
    id: 'transcripts', name: 'Meeting Transcripts', files: [
      { id: 'f3', name: 'Discovery Call - Jan 8.md', type: 'md', date: 'Jan 8, 2026' },
      { id: 'f4', name: 'Technical Review - Dec 20.md', type: 'md', date: 'Dec 20, 2025' },
    ]
  },
  { id: 'contracts', name: 'Contracts', files: [] },
];

// ============================================
// MAIN COMPONENT
// ============================================

interface ClientWorkspaceProps {
  client: Client;
  onNavigate?: (view: ViewType) => void;
}

export function ClientWorkspace({ client, onNavigate }: ClientWorkspaceProps) {
  useClientStore();
  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === 'dark';

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [viewMode, setViewMode] = useState<ViewMode>('graph');
  const [overlayOpen, setOverlayOpen] = useState(false);

  useEffect(() => {
    const cleanup = window.api?.onOverlayClosed?.(() => setOverlayOpen(false));
    return () => { cleanup?.(); };
  }, []);

  const handleToggleOverlay = async () => {
    const isNowOpen = await window.api?.toggleOverlay();
    setOverlayOpen(isNowOpen ?? false);
  };

  const bg = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.8)';
  const border = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
  const boxShadow = isDark
    ? '0 2px 8px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)'
    : '0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)';


  const handleTabClick = (tabId: TabType) => {
    if (tabId === 'chat') {
      onNavigate?.('dashboard');
      return;
    }
    setActiveTab(tabId);
  };

  const statusColor = client.status === 'active'
    ? (isDark ? 'rgba(34,197,94,0.15)' : 'rgba(34,197,94,0.1)')
    : client.status === 'prospect'
      ? (isDark ? 'rgba(251,191,36,0.15)' : 'rgba(251,191,36,0.1)')
      : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)');

  const statusText = client.status === 'active'
    ? (isDark ? '#4ade80' : '#16a34a')
    : client.status === 'prospect'
      ? (isDark ? '#fbbf24' : '#d97706')
      : 'var(--color-text-secondary)';

  const tabs = [
    { id: 'overview' as TabType, label: 'Overview', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'build' as TabType, label: 'Build', icon: <Network className="w-3.5 h-3.5" /> },
    { id: 'docs' as TabType, label: 'Docs', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'chat' as TabType, label: 'Chat', icon: <MessageSquare className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
      {/* === INTEGRATED HEADER (replaces main header) === */}
      <header
        className="flex items-end justify-between px-4 pb-2 drag-region flex-shrink-0"
        style={{
          height: '52px',
          backgroundColor: 'var(--color-bg-primary)',
          borderBottom: '1px solid var(--color-border-subtle)',
        }}
      >
        {/* Left: Client name + status */}
        <div className="flex items-center gap-2.5 no-drag">
          <h1 className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
            {client.name}
          </h1>
          <span
            className="text-[10px] px-2 py-0.5 rounded-md font-semibold uppercase tracking-wide"
            style={{ backgroundColor: statusColor, color: statusText }}
          >
            {client.status}
          </span>
        </div>

        {/* Center: Tabs */}
        <div className="flex items-center gap-1 no-drag">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id && tab.id !== 'chat';
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                style={{
                  backgroundColor: isActive
                    ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)')
                    : 'transparent',
                  color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                  boxShadow: isActive
                    ? (isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.08)')
                    : 'none',
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.id === 'chat' && (
                  <ExternalLink className="w-2.5 h-2.5 ml-0.5" style={{ color: 'var(--color-text-muted)' }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Actions + Search */}
        <div className="flex items-center gap-2 no-drag">
          {activeTab === 'build' && (
            <div className="flex items-center gap-0.5 mr-1">
              {([
                { id: 'board' as ViewMode, icon: <LayoutGrid className="w-3.5 h-3.5" /> },
                { id: 'graph' as ViewMode, icon: <Network className="w-3.5 h-3.5" /> },
              ]).map((v) => (
                <button
                  key={v.id}
                  onClick={() => setViewMode(v.id)}
                  className="p-1.5 rounded-md text-xs transition-colors"
                  style={{
                    backgroundColor: viewMode === v.id
                      ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)')
                      : 'transparent',
                    color: viewMode === v.id ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                  }}
                >
                  {v.icon}
                </button>
              ))}
            </div>
          )}
          <Button
            variant="ghost"
            icon={<Layers className="w-3.5 h-3.5" />}
            size="sm"
            onClick={handleToggleOverlay}
            style={overlayOpen ? {
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
              color: 'var(--color-text-primary)',
            } : undefined}
          >
            {overlayOpen ? 'Close' : 'Overlay'}
          </Button>
          <Button variant="ghost" icon={<Calendar className="w-3.5 h-3.5" />} size="sm">
            Meeting
          </Button>
          <div
            className="w-px h-4 mx-1"
            style={{ backgroundColor: 'var(--color-border-subtle)' }}
          />
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--color-text-muted)' }} />
            <input
              type="text"
              placeholder="Search..."
              className="w-44 rounded-lg pl-8 pr-3 py-1.5 text-xs transition-all duration-150 focus:outline-none"
              style={{
                backgroundColor: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border-subtle)',
                color: 'var(--color-text-primary)',
              }}
            />
          </div>
        </div>
      </header>

      {/* === CONTENT === */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'overview' && (
          <OverviewTab client={client} isDark={isDark} bg={bg} border={border} boxShadow={boxShadow} />
        )}
        {activeTab === 'build' && (
          viewMode === 'graph'
            ? <InteractiveGraph client={client} isDark={isDark} bg={bg} border={border} boxShadow={boxShadow} />
            : <BoardView isDark={isDark} bg={bg} border={border} boxShadow={boxShadow} />
        )}
        {activeTab === 'docs' && <DocsTab client={client} isDark={isDark} bg={bg} border={border} boxShadow={boxShadow} />}
      </div>
    </div>
  );
}

// ============================================
// OVERVIEW TAB
// ============================================

function OverviewTab({ client, isDark, boxShadow }: { client: Client; isDark: boolean; bg: string; border: string; boxShadow: string }) {
  const { researchData } = client;

  return (
    <div className="h-full overflow-auto" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Description */}
        <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--color-text-secondary)' }}>
          {researchData?.description || `${client.name} is a leading provider in the ${client.industry} space, serving over 250 hospital systems nationwide with integrated technology solutions for clinical workflows, data management, and patient care coordination.`}
        </p>

        {/* Properties — two columns */}
        <div className="grid grid-cols-2 gap-x-12 gap-y-0 mb-8">
          <PropertyRow label="Industry" value={client.industry} isDark={isDark} icon={<Briefcase className="w-3 h-3" />} />
          <PropertyRow label="Headquarters" value={EXPANDED_INFO.headquarters} isDark={isDark} icon={<MapPin className="w-3 h-3" />} />
          <PropertyRow label="Size" value={client.size} isDark={isDark} icon={<Users className="w-3 h-3" />} />
          <PropertyRow label="Employees" value={EXPANDED_INFO.employees} isDark={isDark} icon={<Users className="w-3 h-3" />} />
          <PropertyRow label="Founded" value={EXPANDED_INFO.founded} isDark={isDark} icon={<Clock className="w-3 h-3" />} />
          <PropertyRow label="Revenue" value={EXPANDED_INFO.revenue} isDark={isDark} icon={<DollarSign className="w-3 h-3" />} />
          <StatusPropertyRow label="Status" value={client.status} isDark={isDark} />
          <PropertyRow label="Account Tier" value={EXPANDED_INFO.accountTier} isDark={isDark} icon={<Shield className="w-3 h-3" />} accent />
          <PropertyRow label="Contract" value={EXPANDED_INFO.contractValue} isDark={isDark} icon={<DollarSign className="w-3 h-3" />} />
          <PropertyRow label="Renewal" value={EXPANDED_INFO.renewalDate} isDark={isDark} icon={<Calendar className="w-3 h-3" />} />
          {client.website && <PropertyRow label="Website" value={client.website} isDark={isDark} isLink icon={<ExternalLink className="w-3 h-3" />} />}
          <PropertyRow label="Segment" value={EXPANDED_INFO.segment} isDark={isDark} icon={<Building2 className="w-3 h-3" />} />
        </div>

        {/* Divider */}
        <Divider isDark={isDark} />

        {/* Three sections */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {/* Key People */}
          <div>
            <SectionHeader icon={<Users className="w-3.5 h-3.5" />} label="Key People" color={isDark ? 'rgba(168,85,247,0.6)' : 'rgba(168,85,247,0.7)'} />
            <div className="space-y-2">
              {REALISTIC_CLIENT_DATA.individuals.map((person, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl transition-colors"
                  style={{
                    backgroundColor: isDark ? 'rgba(168,85,247,0.04)' : 'rgba(168,85,247,0.03)',
                    border: `1px solid ${isDark ? 'rgba(168,85,247,0.08)' : 'rgba(168,85,247,0.06)'}`,
                    boxShadow,
                  }}
                >
                  <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{person.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{person.role}</p>
                  <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--color-text-tertiary)' }}>
                    <Mail className="w-2.5 h-2.5" /> {person.email}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Needs */}
          <div>
            <SectionHeader icon={<Sparkles className="w-3.5 h-3.5" />} label="Their Needs" color={isDark ? 'rgba(251,191,36,0.6)' : 'rgba(251,191,36,0.7)'} />
            <div className="space-y-2">
              {REALISTIC_CLIENT_DATA.needs.map((need, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl"
                  style={{
                    backgroundColor: isDark ? 'rgba(251,191,36,0.03)' : 'rgba(251,191,36,0.03)',
                    border: `1px solid ${isDark ? 'rgba(251,191,36,0.07)' : 'rgba(251,191,36,0.06)'}`,
                    boxShadow,
                  }}
                >
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{need}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <SectionHeader icon={<Building2 className="w-3.5 h-3.5" />} label="Our Services" color={isDark ? 'rgba(59,130,246,0.6)' : 'rgba(59,130,246,0.7)'} />
            <div className="space-y-2">
              {REALISTIC_CLIENT_DATA.services.map((service, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl"
                  style={{
                    backgroundColor: isDark ? 'rgba(59,130,246,0.03)' : 'rgba(59,130,246,0.03)',
                    border: `1px solid ${isDark ? 'rgba(59,130,246,0.07)' : 'rgba(59,130,246,0.06)'}`,
                    boxShadow,
                  }}
                >
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{service}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// BOARD VIEW (with faint coloring)
// ============================================

function BoardView({ isDark, bg, border, boxShadow }: { isDark: boolean; bg: string; border: string; boxShadow: string }) {
  const columns = [
    {
      title: 'Services', icon: <Building2 className="w-3.5 h-3.5" />,
      items: REALISTIC_CLIENT_DATA.services,
      tint: isDark ? 'rgba(59,130,246,0.03)' : 'rgba(59,130,246,0.025)',
      borderTint: isDark ? 'rgba(59,130,246,0.08)' : 'rgba(59,130,246,0.06)',
      dotColor: isDark ? 'rgba(59,130,246,0.5)' : 'rgba(59,130,246,0.4)',
    },
    {
      title: 'Needs', icon: <Sparkles className="w-3.5 h-3.5" />,
      items: REALISTIC_CLIENT_DATA.needs,
      tint: isDark ? 'rgba(251,191,36,0.03)' : 'rgba(251,191,36,0.025)',
      borderTint: isDark ? 'rgba(251,191,36,0.08)' : 'rgba(251,191,36,0.06)',
      dotColor: isDark ? 'rgba(251,191,36,0.5)' : 'rgba(251,191,36,0.4)',
    },
    {
      title: 'People', icon: <Users className="w-3.5 h-3.5" />,
      items: REALISTIC_CLIENT_DATA.individuals.map((p) => p.name),
      subtitles: REALISTIC_CLIENT_DATA.individuals.map((p) => p.role),
      tint: isDark ? 'rgba(168,85,247,0.03)' : 'rgba(168,85,247,0.025)',
      borderTint: isDark ? 'rgba(168,85,247,0.08)' : 'rgba(168,85,247,0.06)',
      dotColor: isDark ? 'rgba(168,85,247,0.5)' : 'rgba(168,85,247,0.4)',
    },
  ];

  return (
    <div className="h-full overflow-auto p-6" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
      <div className="flex gap-5 h-full">
        {columns.map((col) => (
          <div key={col.title} className="flex-1 flex flex-col min-w-0">
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: col.dotColor }} />
              <h3 className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                {col.title}
              </h3>
              <span className="text-xs ml-auto" style={{ color: 'var(--color-text-muted)' }}>{col.items.length}</span>
            </div>
            <div
              className="flex-1 rounded-xl p-3 space-y-2"
              style={{ backgroundColor: col.tint, border: `1px solid ${col.borderTint}` }}
            >
              {col.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg transition-all hover:translate-y-[-1px]"
                  style={{ backgroundColor: bg, border: `1px solid ${border}`, boxShadow, cursor: 'pointer' }}
                >
                  <p className="text-sm" style={{ color: 'var(--color-text-primary)' }}>{item}</p>
                  {'subtitles' in col && col.subtitles?.[idx] && (
                    <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>{col.subtitles[idx]}</p>
                  )}
                </div>
              ))}
              <button
                className="w-full flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs transition-colors"
                style={{ color: 'var(--color-text-muted)' }}
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// INTERACTIVE GRAPH
// ============================================

function InteractiveGraph({ client, isDark, border }: {
  client: Client; isDark: boolean; bg: string; border: string; boxShadow: string;
}) {
  const [nodes, setNodes] = useState<GraphNode[]>(() => createInitialNodes(client.name));
  const [edges, setEdges] = useState<GraphEdge[]>(createInitialEdges);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; startX: number; startY: number; hasMoved: boolean } | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [panelEditLabel, setPanelEditLabel] = useState('');
  const [panelEditSubtitle, setPanelEditSubtitle] = useState('');
  const [panelPos, setPanelPos] = useState<{ x: number; y: number } | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const VB = { width: 1000, height: 600 };

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState<{ startX: number; startY: number; panStartX: number; panStartY: number; hasMoved: boolean } | null>(null);

  const toSVG = useCallback((cx: number, cy: number) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const r = svgRef.current.getBoundingClientRect();
    return {
      x: pan.x + ((cx - r.left) / r.width) * (VB.width / zoom),
      y: pan.y + ((cy - r.top) / r.height) * (VB.height / zoom),
    };
  }, [pan, zoom]);

  // Convert SVG coords to screen coords for floating panel
  const toScreen = useCallback((sx: number, sy: number) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const r = svgRef.current.getBoundingClientRect();
    return {
      x: r.left + ((sx - pan.x) / (VB.width / zoom)) * r.width,
      y: r.top + ((sy - pan.y) / (VB.height / zoom)) * r.height,
    };
  }, [pan, zoom]);

  const selectNode = useCallback((id: string) => {
    const node = nodes.find((n) => n.id === id);
    if (!node) return;
    setSelectedId(id);
    setPanelEditLabel(node.label);
    setPanelEditSubtitle(node.subtitle || '');
    const screen = toScreen(node.x, node.y);
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (containerRect) {
      setPanelPos({ x: screen.x - containerRect.left + 70, y: screen.y - containerRect.top - 20 });
    }
  }, [nodes, toScreen]);

  const onNodeMouseDown = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const pos = toSVG(e.clientX, e.clientY);
    setDragging({ id, startX: pos.x, startY: pos.y, hasMoved: false });
  }, [toSVG]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (dragging) {
      const pos = toSVG(e.clientX, e.clientY);
      const dx = pos.x - dragging.startX;
      const dy = pos.y - dragging.startY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2 || dragging.hasMoved) {
        setNodes((prev) => prev.map((n) => n.id === dragging.id ? { ...n, x: n.x + dx, y: n.y + dy } : n));
        setDragging({ ...dragging, startX: pos.x, startY: pos.y, hasMoved: true });
      }
    } else if (panning) {
      const dx = e.clientX - panning.startX;
      const dy = e.clientY - panning.startY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2 || panning.hasMoved) {
        if (!svgRef.current) return;
        const r = svgRef.current.getBoundingClientRect();
        const svgDx = (dx / r.width) * (VB.width / zoom);
        const svgDy = (dy / r.height) * (VB.height / zoom);
        setPan({ x: panning.panStartX - svgDx, y: panning.panStartY - svgDy });
        setPanning({ ...panning, hasMoved: true });
      }
    }
  }, [dragging, panning, toSVG, zoom]);

  const onMouseUp = useCallback(() => {
    if (dragging && !dragging.hasMoved) {
      selectNode(dragging.id);
    }
    if (panning && !panning.hasMoved) {
      setSelectedId(null);
      setPanelPos(null);
    }
    setDragging(null);
    setPanning(null);
  }, [dragging, panning, selectNode]);

  const onBgMouseDown = useCallback((e: React.MouseEvent) => {
    if (dragging) return;
    setPanning({
      startX: e.clientX, startY: e.clientY,
      panStartX: pan.x, panStartY: pan.y,
      hasMoved: false,
    });
  }, [pan, dragging]);

  const savePanel = useCallback(() => {
    if (!selectedId) return;
    setNodes((prev) => prev.map((n) =>
      n.id === selectedId ? { ...n, label: panelEditLabel.trim() || n.label, subtitle: panelEditSubtitle.trim() || n.subtitle } : n
    ));
  }, [selectedId, panelEditLabel, panelEditSubtitle]);

  const deleteNode = useCallback((id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((e) => e.from !== id && e.to !== id));
    setSelectedId(null);
    setPanelPos(null);
  }, []);

  const addNode = useCallback((type: GraphNode['type']) => {
    const id = `node-${Date.now()}`;
    const labels: Record<string, string> = { service: 'New Service', need: 'New Need', individual: 'New Contact' };
    const newNode: GraphNode = {
      id, x: VB.width / 2 + (Math.random() - 0.5) * 100, y: VB.height / 2 + (Math.random() - 0.5) * 100,
      label: labels[type] || 'New Node', type,
      subtitle: type === 'individual' ? 'Role' : undefined,
    };
    setNodes((prev) => [...prev, newNode]);
    setShowAddMenu(false);
    // Select it after a tick so positioning works
    setTimeout(() => selectNode(id), 50);
  }, [selectNode]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        // Don't delete if user is typing in the panel inputs
        if ((e.target as HTMLElement).tagName === 'INPUT') return;
        const node = nodes.find((n) => n.id === selectedId);
        if (node && node.type !== 'company' && node.type !== 'client') deleteNode(selectedId);
      }
      if (e.key === 'Escape') { setSelectedId(null); setPanelPos(null); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedId, nodes, deleteNode]);

  // Wheel zoom (passive: false to allow preventDefault)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      if (!svgRef.current) return;
      const r = svgRef.current.getBoundingClientRect();
      const relX = (e.clientX - r.left) / r.width;
      const relY = (e.clientY - r.top) / r.height;
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      setZoom((prev) => {
        const nz = Math.min(Math.max(prev * factor, 0.3), 3);
        setPan((p) => ({
          x: p.x + (VB.width / prev - VB.width / nz) * relX,
          y: p.y + (VB.height / prev - VB.height / nz) * relY,
        }));
        return nz;
      });
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, []);

  const getStyle = (node: GraphNode, isSelected: boolean) => {
    const fills: Record<string, string> = {
      company: isDark ? '#1e1e2e' : '#f0f0f5',
      client: isDark ? '#1e1e2e' : '#f0f0f5',
      service: isDark ? '#0f1d3d' : '#e8f0fe',
      need: isDark ? '#2d1f0a' : '#fef7e0',
      individual: isDark ? '#1e0d38' : '#f3e8ff',
    };
    const strokes: Record<string, string> = {
      company: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)',
      client: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)',
      service: isDark ? 'rgba(59,130,246,0.25)' : 'rgba(59,130,246,0.2)',
      need: isDark ? 'rgba(251,191,36,0.25)' : 'rgba(251,191,36,0.2)',
      individual: isDark ? 'rgba(168,85,247,0.25)' : 'rgba(168,85,247,0.2)',
    };
    return {
      fill: fills[node.type],
      stroke: isSelected ? (isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)') : strokes[node.type],
      strokeWidth: isSelected ? 2.5 : 1.5,
    };
  };

  const connectedEdges = selectedId
    ? new Set(edges.filter((e) => e.from === selectedId || e.to === selectedId).map((e) => e.id))
    : new Set<string>();

  const selectedNode = selectedId ? nodes.find((n) => n.id === selectedId) : null;
  const canDelete = selectedNode && selectedNode.type !== 'company' && selectedNode.type !== 'client';

  const typeLabels: Record<string, string> = {
    company: 'Company', client: 'Client', service: 'Service', need: 'Need', individual: 'Person',
  };

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
      {/* Graph toolbar */}
      <div className="flex items-center justify-between px-6 py-2.5" style={{ borderBottom: `1px solid ${border}` }}>
        <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {nodes.length} nodes · {edges.length} edges
        </span>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setShowAddMenu(!showAddMenu)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
              style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', color: 'var(--color-text-primary)' }}
            >
              <Plus className="w-3.5 h-3.5" /> Add Node
            </button>
            {showAddMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowAddMenu(false)} />
                <div
                  className="absolute top-full right-0 mt-1 py-1 rounded-lg z-50 min-w-[140px]"
                  style={{
                    backgroundColor: isDark ? '#1f1f1f' : '#ffffff',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                    boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.5)' : '0 4px 16px rgba(0,0,0,0.12)',
                  }}
                >
                  {(['service', 'need', 'individual'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => addNode(type)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors hover:bg-hover capitalize"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Canvas (no border container) */}
      <div ref={containerRef} className="flex-1 overflow-hidden relative">
        <svg
          ref={svgRef}
          viewBox={`${pan.x} ${pan.y} ${VB.width / zoom} ${VB.height / zoom}`}
          className="w-full h-full"
          onMouseDown={onBgMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          style={{ cursor: panning ? 'grabbing' : dragging ? 'grabbing' : 'default' }}
        >
          {/* Edges — bolder */}
          {edges.map((edge) => {
            const from = nodes.find((n) => n.id === edge.from);
            const to = nodes.find((n) => n.id === edge.to);
            if (!from || !to) return null;
            const highlighted = connectedEdges.has(edge.id);
            const isMatch = edge.type === 'matches';
            return (
              <line
                key={edge.id}
                x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                stroke={
                  highlighted
                    ? (isDark ? 'rgba(96,165,250,0.6)' : 'rgba(59,130,246,0.5)')
                    : isMatch
                      ? (isDark ? 'rgba(96,165,250,0.35)' : 'rgba(59,130,246,0.3)')
                      : (isDark ? 'rgba(96,165,250,0.2)' : 'rgba(59,130,246,0.15)')
                }
                strokeWidth={highlighted ? 2.5 : isMatch ? 2 : 1.5}
                strokeDasharray={edge.type === 'involved' ? '6,4' : undefined}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const isSelected = selectedId === node.id;
            const style = getStyle(node, isSelected);
            const isRoot = node.type === 'company' || node.type === 'client';
            const w = isRoot ? 130 : 120;
            const h = isRoot ? 48 : (node.subtitle ? 42 : 34);

            return (
              <g
                key={node.id}
                onMouseDown={(e) => onNodeMouseDown(e, node.id)}
                style={{ cursor: dragging?.id === node.id ? 'grabbing' : 'grab' }}
              >
                <rect
                  x={node.x - w / 2} y={node.y - h / 2} width={w} height={h}
                  rx={isRoot ? 10 : 8} fill={style.fill} stroke={style.stroke} strokeWidth={style.strokeWidth}
                />
                <text
                  x={node.x} y={node.subtitle ? node.y - 5 : node.y}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={isRoot ? 12 : 11} fontWeight={isRoot ? 600 : 500}
                  fontFamily="Inter, sans-serif" fill={isDark ? '#fafafa' : '#0a0a0a'}
                >
                  {node.label.length > 22 ? node.label.slice(0, 20) + '...' : node.label}
                </text>
                {node.subtitle && (
                  <text
                    x={node.x} y={node.y + 9}
                    textAnchor="middle" dominantBaseline="middle"
                    fontSize={9} fontFamily="Inter, sans-serif" fill={isDark ? '#525252' : '#a1a1a1'}
                  >
                    {node.subtitle.length > 28 ? node.subtitle.slice(0, 26) + '...' : node.subtitle}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating detail panel */}
        {selectedNode && panelPos && (
          <div
            className="absolute z-30 rounded-xl p-4 w-64"
            style={{
              left: Math.min(panelPos.x, (containerRef.current?.clientWidth || 800) - 280),
              top: Math.max(0, Math.min(panelPos.y, (containerRef.current?.clientHeight || 600) - 260)),
              backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
              boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.6)' : '0 8px 32px rgba(0,0,0,0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Type badge + close */}
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded"
                style={{
                  backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                  color: 'var(--color-text-muted)',
                }}
              >
                {typeLabels[selectedNode.type]}
              </span>
              <button onClick={() => { setSelectedId(null); setPanelPos(null); }} style={{ color: 'var(--color-text-muted)' }}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Editable label */}
            <div className="mb-2">
              <label className="text-[10px] uppercase tracking-wider mb-1 block" style={{ color: 'var(--color-text-muted)' }}>Name</label>
              <input
                value={panelEditLabel}
                onChange={(e) => setPanelEditLabel(e.target.value)}
                onBlur={savePanel}
                className="w-full rounded-lg px-2.5 py-1.5 text-sm focus:outline-none"
                style={{
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                  border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>

            {/* Subtitle / Role */}
            {(selectedNode.type === 'individual' || selectedNode.subtitle) && (
              <div className="mb-2">
                <label className="text-[10px] uppercase tracking-wider mb-1 block" style={{ color: 'var(--color-text-muted)' }}>Role</label>
                <input
                  value={panelEditSubtitle}
                  onChange={(e) => setPanelEditSubtitle(e.target.value)}
                  onBlur={savePanel}
                  className="w-full rounded-lg px-2.5 py-1.5 text-sm focus:outline-none"
                  style={{
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>
            )}

            {/* Email for individuals */}
            {selectedNode.email && (
              <div className="mb-3">
                <label className="text-[10px] uppercase tracking-wider mb-1 block" style={{ color: 'var(--color-text-muted)' }}>Email</label>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{selectedNode.email}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 pt-2" style={{ borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}` }}>
              <button
                onClick={savePanel}
                className="flex-1 text-xs py-1.5 rounded-lg font-medium transition-colors"
                style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)', color: 'var(--color-text-primary)' }}
              >
                Save
              </button>
              {canDelete && (
                <button
                  onClick={() => deleteNode(selectedId!)}
                  className="text-xs py-1.5 px-3 rounded-lg transition-colors"
                  style={{ color: 'var(--color-error)', backgroundColor: isDark ? 'rgba(239,68,68,0.08)' : 'rgba(239,68,68,0.06)' }}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 px-6 py-2" style={{ borderTop: `1px solid ${border}` }}>
        {[
          { label: 'Company', color: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)' },
          { label: 'Service', color: isDark ? 'rgba(59,130,246,0.5)' : 'rgba(59,130,246,0.4)' },
          { label: 'Need', color: isDark ? 'rgba(251,191,36,0.5)' : 'rgba(251,191,36,0.4)' },
          { label: 'Individual', color: isDark ? 'rgba(168,85,247,0.5)' : 'rgba(168,85,247,0.4)' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: item.color }} />
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{item.label}</span>
          </div>
        ))}
        <span className="text-xs ml-auto" style={{ color: 'var(--color-text-muted)', opacity: 0.7 }}>
          Click to inspect · Drag to move · Scroll to zoom · Drag canvas to pan
        </span>
      </div>
    </div>
  );
}

// ============================================
// DOCS TAB (folder system)
// ============================================

function DocsTab({ isDark, border }: { client: Client; isDark: boolean; bg: string; border: string; boxShadow: string }) {
  const [folders, setFolders] = useState<DocFolder[]>(DEFAULT_FOLDERS);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>('proposals');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const selectedFolder = folders.find((f) => f.id === selectedFolderId);

  const createFolder = () => {
    if (!newFolderName.trim()) return;
    const id = `folder-${Date.now()}`;
    setFolders((prev) => [...prev, { id, name: newFolderName.trim(), files: [] }]);
    setSelectedFolderId(id);
    setNewFolderName('');
    setCreatingFolder(false);
  };

  const deleteFolder = (id: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== id));
    if (selectedFolderId === id) setSelectedFolderId(folders[0]?.id || null);
  };

  const deleteFile = (folderId: string, fileId: string) => {
    setFolders((prev) => prev.map((f) =>
      f.id === folderId ? { ...f, files: f.files.filter((file) => file.id !== fileId) } : f
    ));
  };

  return (
    <div className="h-full flex" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
      {/* Folder sidebar */}
      <div
        className="w-56 flex-shrink-0 flex flex-col overflow-y-auto"
        style={{ borderRight: `1px solid ${border}` }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <h3 className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
            Folders
          </h3>
          <button
            onClick={() => setCreatingFolder(true)}
            className="p-1 rounded-md transition-colors hover:bg-hover"
            style={{ color: 'var(--color-text-muted)' }}
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
        </div>

        {creatingFolder && (
          <div className="px-3 mb-2">
            <input
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') createFolder(); if (e.key === 'Escape') setCreatingFolder(false); }}
              onBlur={() => { if (newFolderName.trim()) createFolder(); else setCreatingFolder(false); }}
              placeholder="Folder name..."
              className="w-full rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              style={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
                color: 'var(--color-text-primary)',
              }}
            />
          </div>
        )}

        <div className="px-2 space-y-0.5 flex-1">
          {folders.map((folder) => {
            const isActive = selectedFolderId === folder.id;
            return (
              <div key={folder.id} className="group flex items-center">
                <button
                  onClick={() => setSelectedFolderId(folder.id)}
                  className="flex-1 flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors text-left"
                  style={{
                    backgroundColor: isActive ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)') : 'transparent',
                    color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                    fontWeight: isActive ? 500 : 400,
                  }}
                >
                  <Folder className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--color-text-muted)' }} />
                  <span className="truncate">{folder.name}</span>
                  <span className="ml-auto text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{folder.files.length}</span>
                </button>
                <button
                  onClick={() => deleteFolder(folder.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* File content area */}
      <div className="flex-1 overflow-auto">
        {selectedFolder ? (
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Folder className="w-4 h-4" style={{ color: 'var(--color-text-muted)' }} />
                <h2 className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{selectedFolder.name}</h2>
              </div>
              <Button variant="ghost" icon={<Plus className="w-3.5 h-3.5" />} size="sm">
                Add File
              </Button>
            </div>

            {selectedFolder.files.length === 0 ? (
              <div className="text-center py-16">
                <File className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No files in this folder</p>
                <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)', opacity: 0.7 }}>Upload or create a document to get started</p>
              </div>
            ) : (
              <div className="space-y-1">
                {selectedFolder.files.map((file) => (
                  <div
                    key={file.id}
                    className="group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors hover:bg-hover"
                    style={{ cursor: 'pointer' }}
                  >
                    <FileText className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-text-muted)' }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate" style={{ color: 'var(--color-text-primary)' }}>{file.name}</p>
                    </div>
                    <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{file.date}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteFile(selectedFolder.id, file.id); }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Select or create a folder</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// HELPERS
// ============================================

function Divider({ isDark }: { isDark: boolean }) {
  return (
    <div
      className="my-8 mx-auto"
      style={{
        width: '60%', height: '1px',
        background: isDark
          ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)'
          : 'linear-gradient(90deg, transparent, rgba(0,0,0,0.08), transparent)',
      }}
    />
  );
}

function SectionHeader({ icon, label, color }: { icon: React.ReactNode; label: string; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span style={{ color }}>{icon}</span>
      <h3 className="text-xs font-medium uppercase tracking-wider" style={{ color }}>{label}</h3>
    </div>
  );
}

function PropertyRow({ label, value, isDark, isLink, icon, accent }: {
  label: string; value: string; isDark: boolean; isLink?: boolean; icon?: React.ReactNode; accent?: boolean;
}) {
  return (
    <div
      className="flex items-center gap-3 py-2 px-1"
      style={{ borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'}` }}
    >
      {icon && <span style={{ color: 'var(--color-text-muted)' }}>{icon}</span>}
      <span className="text-xs w-24 flex-shrink-0" style={{ color: 'var(--color-text-muted)' }}>{label}</span>
      {isLink ? (
        <a href={`https://${value}`} target="_blank" rel="noopener noreferrer" className="text-sm flex items-center gap-1 hover:underline" style={{ color: 'var(--color-accent)' }}>
          {value} <ExternalLink className="w-3 h-3" />
        </a>
      ) : (
        <span
          className="text-sm"
          style={{
            color: accent ? 'var(--color-accent)' : 'var(--color-text-primary)',
            fontWeight: accent ? 500 : 400,
          }}
        >
          {value}
        </span>
      )}
    </div>
  );
}

function StatusPropertyRow({ label, value, isDark }: { label: string; value: string; isDark: boolean }) {
  const color = value === 'active'
    ? (isDark ? '#4ade80' : '#16a34a')
    : value === 'prospect'
      ? (isDark ? '#fbbf24' : '#d97706')
      : 'var(--color-text-primary)';
  const bgColor = value === 'active'
    ? (isDark ? 'rgba(34,197,94,0.12)' : 'rgba(34,197,94,0.08)')
    : value === 'prospect'
      ? (isDark ? 'rgba(251,191,36,0.12)' : 'rgba(251,191,36,0.08)')
      : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)');

  return (
    <div
      className="flex items-center gap-3 py-2 px-1"
      style={{ borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'}` }}
    >
      <span style={{ color: 'var(--color-text-muted)' }}><ChevronRight className="w-3 h-3" /></span>
      <span className="text-xs w-24 flex-shrink-0" style={{ color: 'var(--color-text-muted)' }}>{label}</span>
      <span
        className="text-xs font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md capitalize"
        style={{ color, backgroundColor: bgColor }}
      >
        {value}
      </span>
    </div>
  );
}
