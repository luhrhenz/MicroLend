// Core types for MicroLend Protocol
export type Network = 'mainnet' | 'testnet';

export type LoanStatus = 'pending' | 'active' | 'repaid' | 'defaulted' | 'cancelled';

export type LoanCategory = 'equipment' | 'skills' | 'emergency';

export type UserLevel = 'new' | 'beginner' | 'experienced' | 'expert';

export type Currency = 'ETH' | 'USDC' | 'USDT' | 'DAI';

export type TabType = 'borrow' | 'lend' | 'profile';

export type RiskLevel = 'low' | 'medium' | 'high';

// Loan interface
export interface Loan {
  id: string;
  amount: string;
  interestRate: string;
  duration: string;
  status: LoanStatus;
  borrower: string;
  lender?: string;
  category?: LoanCategory;
  purpose?: string;
  riskLevel?: RiskLevel;
  createdAt?: string;
  repaidAmount?: string;
}

// User statistics interface
export interface UserStats {
  totalBorrowed: string;
  totalLent: string;
  activeLoans: number;
  creditScore: number;
  totalEarned: string;
  successfulLoans: number;
  preferredCurrency?: Currency;
}

// Platform statistics interface
export interface PlatformStats {
  totalLoans: number;
  totalVolume: number;
  activeUsers: number;
  avgInterestRate: number;
}

// Loan form data interface
export interface LoanFormData {
  amount: string;
  interestRate: string;
  duration: string;
  selectedCurrency: Currency;
  category: LoanCategory;
  purpose: string;
}

// Loan preset interface
export interface LoanPreset {
  name: string;
  amount: string;
  interestRate: string;
  duration: string;
  description: string;
  icon: string;
  recommended: boolean;
  isCustom?: boolean;
}

// StarkNet service response interface
export interface StarkNetResponse {
  success: boolean;
  transactionHash?: string;
  loanId?: string;
  message: string;
}

// Balance interface
export interface TokenBalance {
  ETH: string;
  USDC: string;
  USDT: string;
  DAI: string;
}

// Exchange rates interface
export interface ExchangeRates {
  ETH: number;
  USDC: number;
  USDT: number;
  DAI: number;
}

// Demo user stats interface
export interface DemoUserStats {
  totalBorrowed: number;
  totalLent: number;
  activeLoans: number;
  creditScore: number;
  totalEarned: number;
  successfulLoans: number;
}

// Notification types
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationData {
  type: NotificationType;
  title: string;
  message: string;
}

// API response wrapper
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  success: boolean;
}

// Contract ABI types (simplified for frontend use)
export interface ContractFunction {
  name: string;
  type: string;
  inputs: Array<{
    name: string;
    type: string;
  }>;
  outputs: Array<{
    name: string;
    type: string;
  }>;
  state_mutability: string;
}

// Wallet connection state
export interface WalletState {
  connected: boolean;
  address: string;
  chainId?: string;
  isConnecting: boolean;
}

// Theme types
export type Theme = 'light' | 'dark' | 'system';

// Language types
export type Language = 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ar';

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Loading states
export interface LoadingState {
  isLoading: boolean;
  loadingMessage?: string;
}

// Blockchain status
export type BlockchainStatus = 'ready' | 'deployed' | 'pending';

// Token economics
export interface TokenEconomics {
  PLATFORM_FEE: number;
  REWARD_RATE: number;
}

// Component props interfaces
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// Form validation
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Loan validation limits
export interface LoanLimits {
  ETH: { min: number; max: number };
  USDC: { min: number; max: number };
  USDT: { min: number; max: number };
  DAI: { min: number; max: number };
}