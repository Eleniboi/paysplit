export type Onboarding = {
  emailVerified: boolean;
  profileCompleted: boolean;
  kycStatus: string;
  kyc: { identityStatus: string; livenessStatus: string };
  setupChecklist: {
    salaryDateSet: boolean;
    hasWallet: boolean;
    hasBeneficiary: boolean;
    hasSplitRule: boolean;
    completed: boolean;
  };
  progress: {
    signupCompleted: boolean;
    kycCompleted: boolean;
    setupCompleted: boolean;
    percent: number;
  };
  nextStep: string;
};

export type DashboardSummary = {
  firstName: string;
  tier: number;
  salaryAccount: {
    status: 'not_issued' | 'pending' | 'active' | 'failed' | 'closed';
    accountNumber: string | null;
    maskedAccountNumber: string | null;
    bankName: string | null;
    actionRequired: string | null;
    balance: number;
    currency: string;
    accountName: string;
  };
  income: unknown | null;
  splitAllocation: { amount: number; activeRules: number; percentOfSalary: number };
  wallets: { total: number; activeCount: number; withTargetCount: number };
  nextSplitRun: { date: string | null; fundStatus: string };
  partition: {
    baselineSalary: number | null;
    toWallets: number;
    toBeneficiaries: number;
    remaining: number;
    remainingPercent: number;
  };
  unreadNotifications: number;
  onboarding: Onboarding;
};
