import { useState } from 'react';
import { Briefcase, ArrowRight, ArrowLeft, CheckCircle2, Target, Building2, Globe } from 'lucide-react';
import { useThemeStore } from '../../stores/themeStore';

const ROLES = [
  { id: 'pm', label: 'Product Manager', icon: '📦', description: 'Building and shipping products' },
  { id: 'sales', label: 'Sales / Account Executive', icon: '💼', description: 'Closing deals and growing revenue' },
  { id: 'cs', label: 'Customer Success', icon: '🤝', description: 'Helping customers thrive' },
  { id: 'founder', label: 'Founder / Executive', icon: '🚀', description: 'Building the future' },
  { id: 'other', label: 'Other', icon: '✨', description: 'Something else entirely' },
];

const GOALS = [
  { id: 'research', label: 'Research prospects', icon: '🔍', description: 'Deep dive into potential customers' },
  { id: 'understand', label: 'Understand customers better', icon: '💡', description: 'Get insights into existing clients' },
  { id: 'prepare', label: 'Prepare for meetings', icon: '📋', description: 'Be ready with relevant context' },
  { id: 'track', label: 'Track customer feedback', icon: '📊', description: 'Monitor and organize feedback' },
  { id: 'competitive', label: 'Competitive analysis', icon: '⚔️', description: 'Stay ahead of competitors' },
];

type OnboardingStep = 'role' | 'goals' | 'company';

interface ProfileSetupPageProps {
  userName: string;
  userEmail: string;
  onComplete: () => void;
  onLogout: () => void;
}

export function ProfileSetupPage({ userName, userEmail, onComplete, onLogout }: ProfileSetupPageProps) {
  const [step, setStep] = useState<OnboardingStep>('role');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === 'dark';

  const steps: OnboardingStep[] = ['role', 'goals', 'company'];
  const currentStepIndex = steps.indexOf(step);

  const toggleGoal = (goalId: string) => {
    setSelectedGoals(prev => 
      prev.includes(goalId) 
        ? prev.filter(g => g !== goalId)
        : [...prev, goalId]
    );
  };

  const handleNext = () => {
    if (step === 'role') setStep('goals');
    else if (step === 'goals') setStep('company');
  };

  const handleBack = () => {
    if (step === 'goals') setStep('role');
    else if (step === 'company') setStep('goals');
  };

  const handleComplete = async () => {
    setIsLoading(true);
    // Save onboarding data to localStorage for dev mode
    const onboardingData = {
      role: selectedRole,
      goals: selectedGoals,
      company: { name: companyName, website: companyWebsite },
    };
    localStorage.setItem('nom-onboarding-data', JSON.stringify(onboardingData));
    await new Promise(resolve => setTimeout(resolve, 500));
    onComplete();
  };

  const canProceed = () => {
    if (step === 'role') return selectedRole !== null;
    if (step === 'goals') return selectedGoals.length > 0;
    if (step === 'company') return companyName.trim() !== '';
    return false;
  };

  // Progress indicator component
  const ProgressIndicator = () => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {steps.map((s, index) => (
        <div key={s} className="flex items-center gap-2">
          <div 
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300"
            style={{ 
              backgroundColor: index <= currentStepIndex 
                ? (isDark ? '#fafafa' : '#0a0a0a')
                : (isDark ? '#27272a' : '#e4e4e7'),
              color: index <= currentStepIndex 
                ? (isDark ? '#0a0a0a' : '#fafafa')
                : (isDark ? '#71717a' : '#a1a1aa'),
            }}
          >
            {index < currentStepIndex ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              index + 1
            )}
          </div>
          {index < steps.length - 1 && (
            <div 
              className="w-8 h-0.5 transition-all duration-300"
              style={{ 
                backgroundColor: index < currentStepIndex 
                  ? (isDark ? '#fafafa' : '#0a0a0a')
                  : (isDark ? '#27272a' : '#e4e4e7'),
              }}
            />
          )}
        </div>
      ))}
    </div>
  );

  // Step 1: Role Selection
  const RoleStep = () => (
    <>
      <div className="text-center mb-8">
        <div 
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
          style={{ backgroundColor: isDark ? '#18181b' : '#f4f4f5' }}
        >
          <Briefcase className="w-8 h-8" style={{ color: isDark ? '#fafafa' : '#0a0a0a' }} />
        </div>
        <h1 
          className="text-2xl font-bold mb-2"
          style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
        >
          Tell us who you are
        </h1>
        <p style={{ color: isDark ? '#71717a' : '#52525b' }}>
          Hey {userName.split(' ')[0]}! What's your role?
        </p>
      </div>

      <div className="space-y-3 mb-6">
        {ROLES.map((role) => (
          <button
            key={role.id}
            onClick={() => setSelectedRole(role.id)}
            className="w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-200 text-left"
            style={{
              backgroundColor: selectedRole === role.id 
                ? (isDark ? '#27272a' : '#e4e4e7')
                : (isDark ? '#18181b' : '#f4f4f5'),
            }}
          >
            <span 
              className="text-2xl p-2 rounded-lg"
              style={{ backgroundColor: isDark ? '#0a0a0a' : '#ffffff' }}
            >
              {role.icon}
            </span>
            <div className="flex-1">
              <p 
                className="font-medium"
                style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
              >
                {role.label}
              </p>
              <p 
                className="text-sm"
                style={{ color: isDark ? '#52525b' : '#71717a' }}
              >
                {role.description}
              </p>
            </div>
            {selectedRole === role.id && (
              <CheckCircle2 className="w-5 h-5" style={{ color: isDark ? '#fafafa' : '#0a0a0a' }} />
            )}
          </button>
        ))}
      </div>
    </>
  );

  // Step 2: Goals Selection
  const GoalsStep = () => (
    <>
      <div className="text-center mb-8">
        <div 
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
          style={{ backgroundColor: isDark ? '#18181b' : '#f4f4f5' }}
        >
          <Target className="w-8 h-8" style={{ color: isDark ? '#fafafa' : '#0a0a0a' }} />
        </div>
        <h1 
          className="text-2xl font-bold mb-2"
          style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
        >
          What are your goals?
        </h1>
        <p style={{ color: isDark ? '#71717a' : '#52525b' }}>
          Select all that apply
        </p>
      </div>

      <div className="space-y-3 mb-6">
        {GOALS.map((goal) => (
          <button
            key={goal.id}
            onClick={() => toggleGoal(goal.id)}
            className="w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-200 text-left"
            style={{
              backgroundColor: selectedGoals.includes(goal.id) 
                ? (isDark ? '#27272a' : '#e4e4e7')
                : (isDark ? '#18181b' : '#f4f4f5'),
            }}
          >
            <span 
              className="text-2xl p-2 rounded-lg"
              style={{ backgroundColor: isDark ? '#0a0a0a' : '#ffffff' }}
            >
              {goal.icon}
            </span>
            <div className="flex-1">
              <p 
                className="font-medium"
                style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
              >
                {goal.label}
              </p>
              <p 
                className="text-sm"
                style={{ color: isDark ? '#52525b' : '#71717a' }}
              >
                {goal.description}
              </p>
            </div>
            {selectedGoals.includes(goal.id) && (
              <CheckCircle2 className="w-5 h-5" style={{ color: isDark ? '#fafafa' : '#0a0a0a' }} />
            )}
          </button>
        ))}
      </div>
    </>
  );

  // Step 3: Company Info
  const CompanyStep = () => (
    <>
      <div className="text-center mb-8">
        <div 
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
          style={{ backgroundColor: isDark ? '#18181b' : '#f4f4f5' }}
        >
          <Building2 className="w-8 h-8" style={{ color: isDark ? '#fafafa' : '#0a0a0a' }} />
        </div>
        <h1 
          className="text-2xl font-bold mb-2"
          style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
        >
          Tell us about your company
        </h1>
        <p style={{ color: isDark ? '#71717a' : '#52525b' }}>
          We'll personalize your experience
        </p>
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <label 
            className="block text-sm font-medium mb-2"
            style={{ color: isDark ? '#a1a1aa' : '#52525b' }}
          >
            Company Name *
          </label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Acme Inc."
            className="w-full px-4 py-3 rounded-xl transition-all duration-200 focus:outline-none"
            style={{
              backgroundColor: isDark ? '#18181b' : '#f4f4f5',
              color: isDark ? '#fafafa' : '#0a0a0a',
              border: 'none',
            }}
          />
        </div>

        <div>
          <label 
            className="block text-sm font-medium mb-2"
            style={{ color: isDark ? '#a1a1aa' : '#52525b' }}
          >
            Company Website
          </label>
          <div 
            className="flex items-center gap-2 px-4 py-3 rounded-xl"
            style={{ backgroundColor: isDark ? '#18181b' : '#f4f4f5' }}
          >
            <Globe className="w-5 h-5" style={{ color: isDark ? '#52525b' : '#a1a1aa' }} />
            <input
              type="url"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
              placeholder="https://example.com"
              className="flex-1 bg-transparent focus:outline-none"
              style={{ color: isDark ? '#fafafa' : '#0a0a0a' }}
            />
          </div>
          <p 
            className="text-xs mt-2"
            style={{ color: isDark ? '#52525b' : '#a1a1aa' }}
          >
            We'll use this to auto-populate your company profile
          </p>
        </div>
      </div>
    </>
  );

  return (
    <div 
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: isDark ? '#0a0a0a' : '#ffffff' }}
    >
      {/* Drag region */}
      <div className="h-12 drag-region" />

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md">
          {/* Progress */}
          <ProgressIndicator />

          {/* Step Content */}
          {step === 'role' && <RoleStep />}
          {step === 'goals' && <GoalsStep />}
          {step === 'company' && <CompanyStep />}

          {/* Navigation Buttons */}
          <div className="flex gap-3">
            {step !== 'role' && (
              <button
                onClick={handleBack}
                className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-medium transition-all duration-200"
                style={{
                  backgroundColor: isDark ? '#18181b' : '#f4f4f5',
                  color: isDark ? '#fafafa' : '#0a0a0a',
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}
            
            <button
              onClick={step === 'company' ? handleComplete : handleNext}
              disabled={!canProceed() || isLoading}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-medium transition-all duration-200 disabled:opacity-50"
              style={{
                backgroundColor: isDark ? '#fafafa' : '#0a0a0a',
                color: isDark ? '#0a0a0a' : '#fafafa',
              }}
            >
              {isLoading ? (
                <div 
                  className="w-5 h-5 rounded-full animate-spin"
                  style={{ 
                    border: `2px solid ${isDark ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'}`,
                    borderTopColor: isDark ? '#0a0a0a' : '#fafafa',
                  }}
                />
              ) : (
                <>
                  {step === 'company' ? 'Get Started' : 'Continue'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Skip */}
          <button
            onClick={onComplete}
            className="w-full mt-4 py-2 text-sm transition-colors"
            style={{ color: isDark ? '#52525b' : '#71717a' }}
          >
            Skip for now
          </button>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p 
              className="text-xs mb-2"
              style={{ color: isDark ? '#3f3f46' : '#a1a1aa' }}
            >
              Signed in as {userEmail}
            </p>
            <button
              onClick={onLogout}
              className="text-xs underline"
              style={{ color: isDark ? '#52525b' : '#71717a' }}
            >
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Dev mode indicator */}
      <div 
        className="fixed bottom-4 left-4 px-3 py-1.5 rounded-full text-xs font-medium"
        style={{ 
          backgroundColor: isDark ? '#422006' : '#fef3c7',
          color: isDark ? '#fbbf24' : '#92400e',
        }}
      >
        Dev Mode
      </div>
    </div>
  );
}
