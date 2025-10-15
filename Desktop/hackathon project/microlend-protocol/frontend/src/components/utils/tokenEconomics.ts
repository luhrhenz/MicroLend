/**
 * Token Economics utility class for MicroLend Protocol
 * Handles all financial calculations and token economics
 */
export class TokenEconomics {
  static PLATFORM_FEE = 0.001; // 0.1% platform fee
  static REWARD_RATE = 0.02; // 2% annual reward rate

  /**
   * Calculate platform fee for a loan
   */
  static calculatePlatformFee(amount: number): number {
    return amount * this.PLATFORM_FEE;
  }

  /**
   * Calculate lender reward for funding a loan
   */
  static calculateLenderReward(principal: number, rate: number, days: number): number {
    const annualRate = rate / 100;
    const dailyRate = annualRate / 365;
    return principal * dailyRate * days;
  }

  /**
   * Calculate total borrower cost including interest and fees
   */
  static calculateBorrowerCost(principal: number, rate: number, days: number): number {
    const annualRate = rate / 100;
    const dailyRate = annualRate / 365;
    return principal * dailyRate * days;
  }

  /**
   * Calculate total amount borrower needs to repay
   */
  static calculateTotalRepayment(principal: number, rate: number, days: number): number {
    const interest = this.calculateBorrowerCost(principal, rate, days);
    const platformFee = this.calculatePlatformFee(principal);
    return principal + interest + platformFee;
  }

  /**
   * Calculate APR (Annual Percentage Rate)
   */
  static calculateAPR(principal: number, totalInterest: number, days: number): number {
    const annualRate = (totalInterest / principal) * (365 / days) * 100;
    return Math.round(annualRate * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Calculate APY (Annual Percentage Yield) for lenders
   */
  static calculateAPY(principal: number, totalReward: number, days: number): number {
    const annualYield = (totalReward / principal) * (365 / days) * 100;
    return Math.round(annualYield * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Format currency amount with proper decimals
   */
  static formatCurrency(amount: number, currency: string = 'ETH'): string {
    if (currency === 'ETH') {
      return `${amount.toFixed(4)} ${currency}`;
    } else {
      return `${amount.toLocaleString()} ${currency}`;
    }
  }

  /**
   * Convert ETH to USD (using approximate rates)
   */
  static ethToUSD(ethAmount: number): number {
    const ethPrice = 2650; // Approximate ETH price in USD
    return ethAmount * ethPrice;
  }

  /**
   * Convert USD to ETH
   */
  static usdToETH(usdAmount: number): number {
    const ethPrice = 2650; // Approximate ETH price in USD
    return usdAmount / ethPrice;
  }

  /**
   * Calculate risk-adjusted interest rate
   */
  static calculateRiskAdjustedRate(baseRate: number, riskLevel: 'low' | 'medium' | 'high'): number {
    const riskMultipliers = {
      low: 0.9,    // 10% discount for low risk
      medium: 1.0, // No change for medium risk
      high: 1.2    // 20% premium for high risk
    };

    return baseRate * riskMultipliers[riskLevel];
  }

  /**
   * Calculate credit score impact
   */
  static calculateCreditScoreImpact(
    currentScore: number,
    loanAmount: number,
    isSuccessful: boolean,
    onTime: boolean = true
  ): number {
    let impact = 0;

    if (isSuccessful && onTime) {
      // Successful repayment increases score
      impact = Math.floor(loanAmount * 2); // 2 points per ETH
    } else if (isSuccessful && !onTime) {
      // Late but successful repayment
      impact = Math.floor(loanAmount * 0.5); // 0.5 points per ETH
    } else {
      // Default decreases score significantly
      impact = -Math.floor(loanAmount * 5); // -5 points per ETH
    }

    // Cap the impact between -50 and +50
    return Math.max(-50, Math.min(50, impact));
  }

  /**
   * Validate loan economics
   */
  static validateLoanEconomics(
    principal: number,
    rate: number,
    duration: number,
    riskLevel: 'low' | 'medium' | 'high' = 'medium'
  ): {
    isValid: boolean;
    errors: string[];
    totalCost: number;
    totalReward: number;
    apr: number;
  } {
    const errors: string[] = [];

    // Validate principal
    if (principal <= 0) {
      errors.push('Principal amount must be greater than 0');
    }

    // Validate rate
    if (rate < 1 || rate > 20) {
      errors.push('Interest rate must be between 1% and 20%');
    }

    // Validate duration
    if (duration < 1 || duration > 365) {
      errors.push('Duration must be between 1 and 365 days');
    }

    // Calculate economics
    const adjustedRate = this.calculateRiskAdjustedRate(rate, riskLevel);
    const totalCost = this.calculateTotalRepayment(principal, adjustedRate, duration);
    const totalReward = this.calculateLenderReward(principal, adjustedRate, duration);
    const apr = this.calculateAPR(principal, totalCost - principal, duration);

    return {
      isValid: errors.length === 0,
      errors,
      totalCost,
      totalReward,
      apr
    };
  }
}