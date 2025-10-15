import { errorHandler } from '../utils/errorHandler';
import type {
  Loan,
  PlatformStats,
  UserStats,
  ApiResponse,
  Network,
  Currency
} from '../types';

/**
 * API Service Layer for MicroLend Protocol
 * Handles backend API integration with fallback to blockchain
 */
export class ApiService {
  private baseURL: string;
  private network: Network;

  constructor(network: Network = 'mainnet') {
    this.network = network;
    this.baseURL = this.getBaseURL();
  }

  private getBaseURL(): string {
    const envBaseURL = (import.meta as any).env?.VITE_API_BASE_URL;
    if (envBaseURL) {
      return envBaseURL;
    }

    // Fallback URLs for different networks
    const fallbackURLs = {
      mainnet: 'https://api.microlend.protocol/v1',
      testnet: 'https://testnet.api.microlend.protocol/v1'
    };

    return fallbackURLs[this.network];
  }

  /**
   * Generic API request handler with error handling
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;

    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'x-network': this.network,
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return { data, success: true };
    } catch (error) {
      const appError = errorHandler.handleError(error, `API request to ${endpoint}`);
      return {
        error: appError.message,
        success: false
      };
    }
  }

  /**
   * Get platform statistics
   */
  async getPlatformStats(): Promise<ApiResponse<PlatformStats>> {
    return this.request<PlatformStats>('/stats');
  }

  /**
   * Get loans with filtering and pagination
   */
  async getLoans(filters?: {
    status?: string;
    category?: string;
    minAmount?: number;
    maxAmount?: number;
    limit?: number;
    offset?: number;
  }): Promise<ApiResponse<{
    loans: Loan[];
    total: number;
    hasMore: boolean;
  }>> {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, value.toString());
        }
      });
    }

    const queryString = params.toString();
    const endpoint = `/loans${queryString ? `?${queryString}` : ''}`;

    return this.request(endpoint);
  }

  /**
   * Get specific loan by ID
   */
  async getLoan(loanId: string): Promise<ApiResponse<Loan>> {
    return this.request<Loan>(`/loans/${loanId}`);
  }

  /**
   * Get user-specific loans
   */
  async getUserLoans(address: string): Promise<ApiResponse<Loan[]>> {
    return this.request<Loan[]>(`/users/${address}/loans`);
  }

  /**
   * Get user statistics and profile
   */
  async getUserStats(address: string): Promise<ApiResponse<UserStats>> {
    return this.request<UserStats>(`/users/${address}/stats`);
  }

  /**
   * Create a new loan application
   */
  async createLoan(loanData: {
    amount: string;
    interestRate: string;
    duration: string;
    currency: Currency;
    category: string;
    purpose: string;
    borrowerAddress: string;
  }): Promise<ApiResponse<{
    loanId: string;
    transactionHash?: string;
    estimatedGas?: string;
  }>> {
    return this.request('/loans', {
      method: 'POST',
      body: JSON.stringify(loanData),
    });
  }

  /**
   * Fund an existing loan
   */
  async fundLoan(loanId: string, lenderAddress: string): Promise<ApiResponse<{
    transactionHash?: string;
    gasUsed?: string;
  }>> {
    return this.request(`/loans/${loanId}/fund`, {
      method: 'POST',
      body: JSON.stringify({ lenderAddress }),
    });
  }

  /**
   * Repay a loan
   */
  async repayLoan(loanId: string, amount: string, borrowerAddress: string): Promise<ApiResponse<{
    transactionHash?: string;
    remainingAmount?: string;
  }>> {
    return this.request(`/loans/${loanId}/repay`, {
      method: 'POST',
      body: JSON.stringify({ amount, borrowerAddress }),
    });
  }

  /**
   * Get market data and rates
   */
  async getMarketData(): Promise<ApiResponse<{
    averageRates: Record<string, number>;
    totalVolume: number;
    activeLoans: number;
    exchangeRates: Record<Currency, number>;
  }>> {
    return this.request('/market');
  }

  /**
   * Get lending opportunities with risk assessment
   */
  async getLendingOpportunities(address: string): Promise<ApiResponse<{
    opportunities: Array<{
      loan: Loan;
      riskScore: number;
      expectedReturn: number;
      recommended: boolean;
    }>;
  }>> {
    return this.request(`/users/${address}/opportunities`);
  }

  /**
   * Submit loan application for underwriting
   */
  async submitLoanApplication(applicationData: {
    personalInfo: {
      name?: string;
      email?: string;
      country?: string;
    };
    loanDetails: {
      amount: string;
      currency: Currency;
      purpose: string;
      duration: string;
    };
    riskAssessment: {
      creditScore?: number;
      incomeVerification?: boolean;
      collateral?: string;
    };
  }): Promise<ApiResponse<{
    applicationId: string;
    status: 'pending' | 'approved' | 'rejected';
    estimatedApproval: string;
  }>> {
    return this.request('/applications', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
  }

  /**
   * Get application status
   */
  async getApplicationStatus(applicationId: string): Promise<ApiResponse<{
    status: string;
    approvedAmount?: string;
    approvedRate?: string;
    conditions?: string[];
    nextSteps?: string[];
  }>> {
    return this.request(`/applications/${applicationId}`);
  }

  /**
   * Get real-time price feeds
   */
  async getPriceFeeds(): Promise<ApiResponse<{
    ETH: { price: number; change24h: number };
    USDC: { price: number; change24h: number };
    USDT: { price: number; change24h: number };
    DAI: { price: number; change24h: number };
  }>> {
    return this.request('/prices');
  }

  /**
   * Get gas price estimates
   */
  async getGasPrices(): Promise<ApiResponse<{
    slow: string;
    standard: string;
    fast: string;
    estimatedTime: {
      slow: string;
      standard: string;
      fast: string;
    };
  }>> {
    return this.request('/gas-prices');
  }

  /**
   * Report suspicious activity
   */
  async reportActivity(reportData: {
    type: 'suspicious_loan' | 'fraud_attempt' | 'spam' | 'other';
    description: string;
    loanId?: string;
    userAddress?: string;
    evidence?: string[];
  }): Promise<ApiResponse<{
    reportId: string;
    status: 'received' | 'investigating' | 'resolved';
  }>> {
    return this.request('/reports', {
      method: 'POST',
      body: JSON.stringify(reportData),
    });
  }

  /**
   * Get community endorsements for a borrower
   */
  async getEndorsements(borrowerAddress: string): Promise<ApiResponse<{
    endorsements: Array<{
      endorser: string;
      trustScore: number;
      comment?: string;
      timestamp: string;
    }>;
    averageScore: number;
    totalEndorsements: number;
  }>> {
    return this.request(`/users/${borrowerAddress}/endorsements`);
  }

  /**
   * Submit endorsement for a borrower
   */
  async submitEndorsement(endorsementData: {
    borrowerAddress: string;
    trustScore: number;
    comment?: string;
    endorserAddress: string;
  }): Promise<ApiResponse<{
    endorsementId: string;
    timestamp: string;
  }>> {
    return this.request('/endorsements', {
      method: 'POST',
      body: JSON.stringify(endorsementData),
    });
  }

  /**
   * Get trending loan categories and purposes
   */
  async getTrendingData(): Promise<ApiResponse<{
    trendingCategories: Array<{
      category: string;
      count: number;
      avgAmount: number;
      avgRate: number;
    }>;
    trendingPurposes: Array<{
      purpose: string;
      frequency: number;
    }>;
  }>> {
    return this.request('/trending');
  }

  /**
   * Health check for API availability
   */
  async healthCheck(): Promise<boolean> {
    try {
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${this.baseURL}/health`, {
        method: 'GET',
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Get API status and capabilities
   */
  async getApiStatus(): Promise<ApiResponse<{
    status: 'online' | 'offline' | 'degraded';
    version: string;
    features: string[];
    lastUpdated: string;
  }>> {
    return this.request('/status');
  }
}

// Export singleton instance
export const apiService = new ApiService();