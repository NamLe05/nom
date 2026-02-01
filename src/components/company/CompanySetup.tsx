import { useState, useEffect } from 'react';
import {
  Pencil,
  Globe,
  Briefcase,
  FolderOpen,
  Target,
  Shield,
  Zap,
  Linkedin,
  Heart,
  MessageCircle,
  Repeat2,
} from 'lucide-react';
import { useCompanyStore } from '../../stores';
import { useThemeStore } from '../../stores/themeStore';

// ============================================
// Demo data — Epic (Healthcare Technology)
// ============================================

const DEMO = {
  name: 'Epic',
  industry: 'Healthcare Technology',
  size: '13,000+',
  website: 'epic.com',
  description:
    'Leading healthcare software company building the most widely used electronic health records system in the US. Trusted by top hospitals and health systems to improve patient care, streamline operations, and connect communities through technology.',
  linkedin: {
    url: 'linkedin.com/company/epic-systems',
    followers: 185000,
    employeesOnPlatform: 13400,
    recentPosts: [
      {
        author: 'Epic Leadership',
        avatar: 'EL',
        text: 'Excited to share our interoperability milestone — 250M+ patient records now exchangeable across networks.',
        timeAgo: '2d ago',
        likes: 3240,
        comments: 156,
        reposts: 428,
      },
      {
        author: 'Epic Events',
        avatar: 'EE',
        text: "Join us at HIMSS 2026 in Las Vegas. Stop by Booth #1200 to see what's next. We're looking forward to connecting with healthcare innovators!",
        timeAgo: '1w ago',
        likes: 1820,
        comments: 342,
        reposts: 512,
      },
      {
        author: 'Epic Success Stories',
        avatar: 'ES',
        text: 'Case Study: How Duke Health reduced ER wait times by 23% with our clinical decision support tools. Read the full story on our blog.',
        timeAgo: '2w ago',
        likes: 5670,
        comments: 234,
        reposts: 1230,
      },
    ],
  },
  services: [
    {
      name: 'EHR Implementation',
      description:
        'Full-scale electronic health record deployment with custom clinical workflows, data migration, and go-live support.',
      bestFor: 'Health systems transitioning from legacy or paper-based systems',
      priceRange: '$2M – $50M+',
      keywords: ['deployment', 'migration', 'go-live', 'training'],
    },
    {
      name: 'Interoperability Suite',
      description:
        'Connect disparate clinical systems via HL7 FHIR standards and the Care Everywhere network.',
      bestFor: 'Multi-facility health systems and cross-organization data sharing',
      priceRange: '$500K – $5M',
      keywords: ['FHIR', 'HL7', 'data exchange', 'integration'],
    },
    {
      name: 'Patient Engagement',
      description:
        'MyChart patient portal for scheduling, messaging, records access, and telehealth visits.',
      bestFor: 'Improving patient satisfaction and reducing call volume',
      priceRange: '$200K – $2M',
      keywords: ['MyChart', 'portal', 'telehealth', 'scheduling'],
    },
    {
      name: 'Clinical Decision Support',
      description:
        'Evidence-based alerts, order sets, and predictive models embedded in clinical workflows.',
      bestFor: 'Reducing diagnostic errors and supporting value-based care',
      priceRange: '$300K – $3M',
      keywords: ['CDS', 'alerts', 'predictive', 'quality'],
    },
  ],
  caseStudies: [
    {
      clientName: 'Mayo Clinic',
      tagline: 'Unified Patient Record',
      industry: 'Health System',
      size: '70,000+ employees',
      problem:
        'Fragmented records across multiple campuses leading to duplicate tests and inconsistent care protocols.',
      solution:
        'Enterprise-wide Epic deployment with unified patient record and cross-campus scheduling.',
      result:
        '30% reduction in duplicate tests, unified record for 1.3M+ patients annually.',
      useWhen: 'Client has multi-site fragmentation or inconsistent care delivery',
    },
    {
      clientName: 'Kaiser Permanente',
      tagline: 'Interoperability at Scale',
      industry: 'Integrated Health',
      size: '300K+ employees',
      problem: 'Siloed data across 39 hospitals and 700+ medical offices hindered coordinated care.',
      solution: 'Epic Care Everywhere rollout connecting all facilities with real-time data exchange.',
      result: 'Real-time access to 12M+ patient records, 40% faster referral processing.',
      useWhen: 'Client operates a large, distributed network',
    },
    {
      clientName: 'Duke Health',
      tagline: 'ER Efficiency Boost',
      industry: 'Academic Medical Center',
      size: '25,000+ employees',
      problem: 'Long ER wait times and bottlenecks in diagnostic workflows.',
      solution: 'Deployed CDS tools with predictive triage and automated order sets.',
      result: '23% reduction in ER wait times, improved patient satisfaction scores.',
      useWhen: 'Client focuses on operational efficiency and patient experience',
    },
  ],
  targetClients: {
    industries: ['Health Systems', 'Hospitals', 'Academic Medical Centers', 'Integrated Delivery Networks'],
    sizes: ['1,000–5,000 employees', '5,000–10,000 employees', '10,000+ employees'],
    stages: ['Growth', 'Expansion', 'Digital Transformation'],
    painPoints: [
      'Fragmented patient data across multiple systems',
      'Low interoperability between facilities',
      'High administrative burden on clinical staff',
      'Difficulty meeting value-based care metrics',
      'Legacy system maintenance costs',
    ],
  },
  differentiators: [
    {
      versus: 'Cerner (Oracle Health)',
      pitch: 'We integrate clinical and administrative workflows more seamlessly, reducing clicks and improving clinician satisfaction.',
    },
    {
      versus: 'Meditech',
      pitch: 'Our interoperability network connects you to 250M+ patient records — far beyond what regional competitors offer.',
    },
    {
      versus: 'Custom In-House Solutions',
      pitch: 'We deliver enterprise-scale reliability and continuous innovation without the overhead of maintaining custom code.',
    },
  ],
};

function formatCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 100000) return `${Math.round(n / 1000)}K`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

// ============================================
// Main component
// ============================================

export function CompanySetup() {
  const { loadCompany } = useCompanyStore();
  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === 'dark';

  useEffect(() => {
    loadCompany();
  }, [loadCompany]);

  return <CompanyViewMode isDark={isDark} />;
}

// ============================================
// VIEW MODE WITH TABS
// ============================================

type TabType = 'services' | 'caseStudies' | 'idealClient' | 'differentiators';

function CompanyViewMode({ isDark }: { isDark: boolean }) {
  const [activeTab, setActiveTab] = useState<TabType>('services');
  const [editingSection, setEditingSection] = useState<string | null>(null);

  const bg = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)';
  const border = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
  const boxShadow = isDark
    ? '0 2px 8px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)'
    : '0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)';

  const tabs = [
    { id: 'services' as TabType, label: 'Services', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'caseStudies' as TabType, label: 'Case Studies', icon: <FolderOpen className="w-4 h-4" /> },
    { id: 'idealClient' as TabType, label: 'Ideal Client', icon: <Target className="w-4 h-4" /> },
    { id: 'differentiators' as TabType, label: 'Differentiators', icon: <Shield className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-5xl mx-auto pb-12">
      {/* === Integrated Header & LinkedIn (Seamless Design) === */}
      <div className="mb-8">
        {/* Company Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1
                  className="text-3xl font-semibold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {DEMO.name}
                </h1>
                <button
                  onClick={() => setEditingSection(editingSection === 'header' ? null : 'header')}
                  className="p-1.5 rounded-lg transition-colors hover:bg-hover"
                  style={{ color: 'var(--color-text-muted)' }}
                  title="Edit company info"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                {DEMO.industry} · {DEMO.size} employees
              </p>
            </div>

            {/* LinkedIn Badge - Integrated Top Right */}
            <div
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl backdrop-blur-sm"
              style={{
                background: 'linear-gradient(135deg, rgba(10,102,194,0.1), rgba(10,102,194,0.05))',
                border: '1px solid rgba(10,102,194,0.25)',
                boxShadow: '0 4px 12px rgba(10,102,194,0.15), inset 0 1px 0 rgba(255,255,255,0.1)',
              }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #0A66C2, #004182)',
                  boxShadow: '0 2px 8px rgba(10,102,194,0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                }}
              >
                <Linkedin className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold" style={{ color: '#0A66C2' }}>
                  {formatCount(DEMO.linkedin.followers)}
                </p>
                <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                  followers
                </p>
              </div>
            </div>
          </div>

          <p
            className="text-sm leading-relaxed mb-3"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {DEMO.description}
          </p>

          <a
            href={`https://${DEMO.website}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm hover:underline"
            style={{ color: 'var(--color-text-muted)' }}
          >
            <Globe className="w-3.5 h-3.5" />
            {DEMO.website}
          </a>
        </div>

        {/* LinkedIn Recent Posts - Seamless Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-sm font-semibold flex items-center gap-2"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <Linkedin className="w-4 h-4" style={{ color: '#0A66C2' }} />
              Recent Activity
            </h2>
            <a
              href={`https://${DEMO.linkedin.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-3 py-1 rounded hover:opacity-80 transition-opacity"
              style={{
                backgroundColor: 'rgba(10,102,194,0.1)',
                color: '#0A66C2',
                border: '1px solid rgba(10,102,194,0.2)',
              }}
            >
              View Profile
            </a>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {DEMO.linkedin.recentPosts.map((post, idx) => (
              <div
                key={idx}
                className="rounded-xl p-5 transition-all duration-300 hover:translate-y-[-2px] group"
                style={{
                  backgroundColor: bg,
                  border: `1px solid ${border}`,
                  boxShadow,
                }}
              >
                {/* Post Header */}
                <div className="flex items-start gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-transform group-hover:scale-105"
                    style={{
                      background: 'linear-gradient(135deg, #0A66C2, #004182)',
                      color: 'white',
                      boxShadow: '0 2px 6px rgba(10,102,194,0.3)',
                    }}
                  >
                    {post.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-semibold"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {post.author}
                    </p>
                    <p
                      className="text-xs flex items-center gap-1.5"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      <span>{post.timeAgo}</span>
                      <span className="w-1 h-1 rounded-full" style={{ backgroundColor: 'var(--color-text-muted)' }} />
                      <Linkedin className="w-3 h-3" style={{ color: '#0A66C2' }} />
                    </p>
                  </div>
                </div>

                {/* Post Content */}
                <p
                  className="text-sm leading-relaxed mb-4"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {post.text}
                </p>

                {/* Engagement Metrics */}
                <div
                  className="flex items-center gap-5 pt-3.5"
                  style={{ borderTop: `1px solid ${border}` }}
                >
                  <button className="flex items-center gap-2 text-xs transition-colors hover:text-rose-500 group/like">
                    <Heart className="w-4 h-4 transition-transform group-hover/like:scale-110" />
                    <span className="font-medium">{formatCount(post.likes)}</span>
                  </button>
                  <button className="flex items-center gap-2 text-xs transition-colors hover:text-blue-500 group/comment">
                    <MessageCircle className="w-4 h-4 transition-transform group-hover/comment:scale-110" />
                    <span className="font-medium">{formatCount(post.comments)}</span>
                  </button>
                  <button className="flex items-center gap-2 text-xs transition-colors hover:text-emerald-500 group/repost">
                    <Repeat2 className="w-4 h-4 transition-transform group-hover/repost:scale-110" />
                    <span className="font-medium">{formatCount(post.reposts)}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* === Modern Tabs === */}
      <div className="mb-6 relative">
        <div
          className="flex items-center gap-1 p-1 rounded-2xl backdrop-blur-sm"
          style={{
            backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.5)',
            border: `1px solid ${border}`,
            boxShadow: isDark
              ? '0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)'
              : '0 4px 16px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
          }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl transition-all duration-300 ease-out relative group"
                style={{
                  backgroundColor: isActive
                    ? (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.9)')
                    : 'transparent',
                  color: isActive
                    ? 'var(--color-text-primary)'
                    : 'var(--color-text-muted)',
                  fontWeight: isActive ? 600 : 400,
                  transform: isActive ? 'translateY(-1px)' : 'translateY(0)',
                  boxShadow: isActive
                    ? (isDark
                      ? '0 2px 8px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)'
                      : '0 2px 8px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)')
                    : 'none',
                }}
              >
                <span className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'scale-100 group-hover:scale-105'}`}>
                  {tab.icon}
                </span>
                <span className="text-sm">{tab.label}</span>
                {isActive && (
                  <div
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, transparent, var(--color-text-primary), transparent)',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* === Tab Content === */}
      <div>
        {activeTab === 'services' && (
          <ServicesTab bg={bg} border={border} boxShadow={boxShadow} isDark={isDark} onEdit={() => setEditingSection(editingSection === 'services' ? null : 'services')} />
        )}
        {activeTab === 'caseStudies' && (
          <CaseStudiesTab bg={bg} border={border} boxShadow={boxShadow} isDark={isDark} onEdit={() => setEditingSection(editingSection === 'caseStudies' ? null : 'caseStudies')} />
        )}
        {activeTab === 'idealClient' && (
          <IdealClientTab bg={bg} border={border} boxShadow={boxShadow} isDark={isDark} onEdit={() => setEditingSection(editingSection === 'idealClient' ? null : 'idealClient')} />
        )}
        {activeTab === 'differentiators' && (
          <DifferentiatorsTab bg={bg} border={border} boxShadow={boxShadow} isDark={isDark} onEdit={() => setEditingSection(editingSection === 'differentiators' ? null : 'differentiators')} />
        )}
      </div>
    </div>
  );
}

// ============================================
// TAB COMPONENTS
// ============================================

function ServicesTab({ bg, border, boxShadow, isDark, onEdit }: any) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Services & Offerings
        </h2>
        <button
          onClick={onEdit}
          className="p-1.5 rounded-lg transition-colors hover:bg-hover"
          style={{ color: 'var(--color-text-muted)' }}
          title="Edit services"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {DEMO.services.map((service) => (
          <div
            key={service.name}
            className="rounded-xl p-4"
            style={{ backgroundColor: bg, border: `1px solid ${border}`, boxShadow }}
          >
            <h4
              className="text-sm font-medium mb-1.5"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {service.name}
            </h4>
            <p
              className="text-xs mb-3 leading-relaxed"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {service.description}
            </p>
            <p className="text-xs mb-1" style={{ color: 'var(--color-text-muted)' }}>
              <span className="font-medium">Best for:</span> {service.bestFor}
            </p>
            <p className="text-xs mb-3" style={{ color: 'var(--color-text-muted)' }}>
              {service.priceRange}
            </p>
            <div className="flex flex-wrap gap-1">
              {service.keywords.map((kw) => (
                <span
                  key={kw}
                  className="text-[10px] px-1.5 py-0.5 rounded"
                  style={{
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CaseStudiesTab({ bg, border, boxShadow, onEdit }: any) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Case Studies
        </h2>
        <button
          onClick={onEdit}
          className="p-1.5 rounded-lg transition-colors hover:bg-hover"
          style={{ color: 'var(--color-text-muted)' }}
          title="Edit case studies"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="space-y-4">
        {DEMO.caseStudies.map((cs) => (
          <div
            key={cs.clientName}
            className="rounded-xl p-5"
            style={{ backgroundColor: bg, border: `1px solid ${border}`, boxShadow }}
          >
            <div className="flex items-start justify-between mb-1">
              <div>
                <h4
                  className="text-sm font-medium"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {cs.clientName}
                </h4>
                <p
                  className="text-xs mt-0.5"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {cs.tagline}
                </p>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: bg,
                    color: 'var(--color-text-muted)',
                    border: `1px solid ${border}`,
                  }}
                >
                  {cs.industry}
                </span>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: bg,
                    color: 'var(--color-text-muted)',
                    border: `1px solid ${border}`,
                  }}
                >
                  {cs.size}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 mt-4">
              <div>
                <span
                  className="text-[10px] font-medium uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  Problem
                </span>
                <p
                  className="text-xs mt-0.5 leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {cs.problem}
                </p>
              </div>
              <div>
                <span
                  className="text-[10px] font-medium uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  Solution
                </span>
                <p
                  className="text-xs mt-0.5 leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {cs.solution}
                </p>
              </div>
              <div>
                <span
                  className="text-[10px] font-medium uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  Result
                </span>
                <p
                  className="text-xs mt-0.5 leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {cs.result}
                </p>
              </div>
            </div>

            <div
              className="mt-3 pt-3"
              style={{ borderTop: `1px solid ${border}` }}
            >
              <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                <span className="font-medium">Suggest when:</span> {cs.useWhen}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function IdealClientTab({ bg, border, boxShadow, isDark, onEdit }: any) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Ideal Client Profile
        </h2>
        <button
          onClick={onEdit}
          className="p-1.5 rounded-lg transition-colors hover:bg-hover"
          style={{ color: 'var(--color-text-muted)' }}
          title="Edit ideal client"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="space-y-5">
        <ChipGroup label="Industries" items={DEMO.targetClients.industries} isDark={isDark} />
        <ChipGroup label="Company Size" items={DEMO.targetClients.sizes} isDark={isDark} />
        <ChipGroup label="Stage" items={DEMO.targetClients.stages} isDark={isDark} />

        <div>
          <p
            className="text-xs font-medium mb-2.5"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Pain Points You Solve
          </p>
          <div className="space-y-2">
            {DEMO.targetClients.painPoints.map((pp) => (
              <div
                key={pp}
                className="flex items-start gap-2 p-3 rounded-lg"
                style={{ backgroundColor: bg, border: `1px solid ${border}`, boxShadow }}
              >
                <Zap
                  className="w-3 h-3 shrink-0 mt-0.5"
                  style={{ color: 'var(--color-text-muted)' }}
                />
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {pp}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DifferentiatorsTab({ bg, border, boxShadow, onEdit }: any) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Differentiators
        </h2>
        <button
          onClick={onEdit}
          className="p-1.5 rounded-lg transition-colors hover:bg-hover"
          style={{ color: 'var(--color-text-muted)' }}
          title="Edit differentiators"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="space-y-3">
        {DEMO.differentiators.map((d) => (
          <div
            key={d.versus}
            className="rounded-xl p-4"
            style={{ backgroundColor: bg, border: `1px solid ${border}`, boxShadow }}
          >
            <p
              className="text-xs font-medium mb-1.5"
              style={{ color: 'var(--color-text-muted)' }}
            >
              vs. {d.versus}
            </p>
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              &ldquo;{d.pitch}&rdquo;
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// HELPER COMPONENTS
// ============================================

function ChipGroup({ label, items, isDark }: { label: string; items: string[]; isDark: boolean }) {
  return (
    <div>
      <p
        className="text-xs font-medium mb-2.5"
        style={{ color: 'var(--color-text-muted)' }}
      >
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="px-3 py-1.5 rounded-lg text-xs"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              color: 'var(--color-text-primary)',
            }}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
