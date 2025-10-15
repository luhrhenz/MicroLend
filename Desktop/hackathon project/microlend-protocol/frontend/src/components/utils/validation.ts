import { errorHandler } from './errorHandler';
import type { ValidationResult, Currency, LoanLimits } from '../types';

/**
 * Comprehensive validation utility for MicroLend Protocol
 * Handles form validation, security checks, and input sanitization
 */
export class Validation {
  private static readonly LOAN_LIMITS: LoanLimits = {
    ETH: { min: 0.001, max: 0.5 },
    USDC: { min: 10, max: 1000 },
    USDT: { min: 10, max: 1000 },
    DAI: { min: 10, max: 1000 }
  };

  private static readonly INTEREST_RATE_LIMITS = {
    min: 1,
    max: 20
  };

  private static readonly DURATION_LIMITS = {
    min: 1,
    max: 365
  };

  /**
   * Validate loan amount based on currency and limits
   */
  static validateLoanAmount(amount: string, currency: Currency): ValidationResult {
    const errors: string[] = [];

    // Basic format validation
    if (!amount || amount.trim() === '') {
      errors.push('Amount is required');
      return { isValid: false, errors };
    }

    // Numeric validation
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount)) {
      errors.push('Amount must be a valid number');
      return { isValid: false, errors };
    }

    if (numAmount <= 0) {
      errors.push('Amount must be greater than 0');
      return { isValid: false, errors };
    }

    // Currency-specific limits
    const limits = this.LOAN_LIMITS[currency];
    if (numAmount < limits.min) {
      errors.push(`Minimum amount for ${currency} is ${limits.min}`);
    }

    if (numAmount > limits.max) {
      errors.push(`Maximum amount for ${currency} is ${limits.max}`);
    }

    // Security checks
    if (numAmount > 1000000) {
      errors.push('Amount exceeds security limits');
    }

    // Decimal precision check
    const decimalPlaces = (amount.split('.')[1] || '').length;
    if (currency === 'ETH' && decimalPlaces > 18) {
      errors.push('Too many decimal places for ETH');
    } else if (currency !== 'ETH' && decimalPlaces > 6) {
      errors.push('Too many decimal places for stablecoin');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate interest rate
   */
  static validateInterestRate(rate: string): ValidationResult {
    const errors: string[] = [];

    if (!rate || rate.trim() === '') {
      errors.push('Interest rate is required');
      return { isValid: false, errors };
    }

    const numRate = parseFloat(rate);
    if (isNaN(numRate)) {
      errors.push('Interest rate must be a valid number');
      return { isValid: false, errors };
    }

    if (numRate < this.INTEREST_RATE_LIMITS.min) {
      errors.push(`Minimum interest rate is ${this.INTEREST_RATE_LIMITS.min}%`);
    }

    if (numRate > this.INTEREST_RATE_LIMITS.max) {
      errors.push(`Maximum interest rate is ${this.INTEREST_RATE_LIMITS.max}%`);
    }

    // Check for reasonable market rates
    if (numRate > 50) {
      errors.push('Interest rate seems unusually high');
    }

    if (numRate < 0.1) {
      errors.push('Interest rate seems unusually low');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate loan duration
   */
  static validateDuration(duration: string): ValidationResult {
    const errors: string[] = [];

    if (!duration || duration.trim() === '') {
      errors.push('Duration is required');
      return { isValid: false, errors };
    }

    const numDuration = parseInt(duration);
    if (isNaN(numDuration)) {
      errors.push('Duration must be a valid number');
      return { isValid: false, errors };
    }

    if (numDuration < this.DURATION_LIMITS.min) {
      errors.push(`Minimum duration is ${this.DURATION_LIMITS.min} day`);
    }

    if (numDuration > this.DURATION_LIMITS.max) {
      errors.push(`Maximum duration is ${this.DURATION_LIMITS.max} days`);
    }

    // Warning for very long durations
    if (numDuration > 180) {
      errors.push('Long duration loans may be harder to fund');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate wallet address format
   */
  static validateAddress(address: string): ValidationResult {
    const errors: string[] = [];

    if (!address || address.trim() === '') {
      errors.push('Address is required');
      return { isValid: false, errors };
    }

    // Basic StarkNet address format validation
    if (!address.startsWith('0x')) {
      errors.push('Address must start with 0x');
    }

    if (address.length !== 66) { // 0x + 64 hex characters
      errors.push('Invalid address length');
    }

    // Check if it's a valid hex string
    if (!/^(0x)?[0-9a-fA-F]{64}$/.test(address)) {
      errors.push('Invalid address format');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate loan purpose/description
   */
  static validatePurpose(purpose: string): ValidationResult {
    const errors: string[] = [];

    if (!purpose || purpose.trim() === '') {
      errors.push('Purpose description is required');
      return { isValid: false, errors };
    }

    const trimmedPurpose = purpose.trim();

    if (trimmedPurpose.length < 10) {
      errors.push('Purpose description must be at least 10 characters');
    }

    if (trimmedPurpose.length > 500) {
      errors.push('Purpose description must be less than 500 characters');
    }

    // Check for potentially harmful content
    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /<iframe/i,
      /<object/i,
      /<embed/i
    ];

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(trimmedPurpose)) {
        errors.push('Purpose contains invalid content');
        break;
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Comprehensive loan form validation
   */
  static validateLoanForm(formData: {
    amount: string;
    interestRate: string;
    duration: string;
    currency: Currency;
    purpose: string;
  }): ValidationResult {
    const allErrors: string[] = [];

    // Validate each field
    const amountValidation = this.validateLoanAmount(formData.amount, formData.currency);
    if (!amountValidation.isValid) {
      allErrors.push(...amountValidation.errors.map(error => `Amount: ${error}`));
    }

    const rateValidation = this.validateInterestRate(formData.interestRate);
    if (!rateValidation.isValid) {
      allErrors.push(...rateValidation.errors.map(error => `Interest Rate: ${error}`));
    }

    const durationValidation = this.validateDuration(formData.duration);
    if (!durationValidation.isValid) {
      allErrors.push(...durationValidation.errors.map(error => `Duration: ${error}`));
    }

    const purposeValidation = this.validatePurpose(formData.purpose);
    if (!purposeValidation.isValid) {
      allErrors.push(...purposeValidation.errors.map(error => `Purpose: ${error}`));
    }

    // Cross-field validation
    const amount = parseFloat(formData.amount);
    const rate = parseFloat(formData.interestRate);
    const duration = parseInt(formData.duration);

    if (amount && rate && duration) {
      // Check if the loan makes economic sense
      const totalCost = amount * (1 + (rate / 100) * (duration / 365));
      if (totalCost > amount * 2) {
        allErrors.push('Total repayment amount seems unusually high');
      }

      // Check for potential usury
      if (rate > 30 && duration > 30) {
        allErrors.push('High interest rate for long duration may not be fundable');
      }
    }

    return {
      isValid: allErrors.length === 0,
      errors: allErrors
    };
  }

  /**
   * Sanitize user input to prevent XSS and injection attacks
   */
  static sanitizeInput(input: string): string {
    if (typeof input !== 'string') {
      return '';
    }

    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocols
      .replace(/on\w+\s*=/gi, '') // Remove event handlers
      .slice(0, 1000); // Limit length
  }

  /**
   * Validate and sanitize loan ID
   */
  static validateLoanId(loanId: string): ValidationResult {
    const errors: string[] = [];

    if (!loanId || loanId.trim() === '') {
      errors.push('Loan ID is required');
      return { isValid: false, errors };
    }

    // Check for valid format (alphanumeric, hyphens, underscores)
    if (!/^[a-zA-Z0-9_-]+$/.test(loanId)) {
      errors.push('Invalid loan ID format');
    }

    if (loanId.length < 3 || loanId.length > 100) {
      errors.push('Loan ID must be between 3 and 100 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate transaction hash
   */
  static validateTransactionHash(hash: string): ValidationResult {
    const errors: string[] = [];

    if (!hash || hash.trim() === '') {
      errors.push('Transaction hash is required');
      return { isValid: false, errors };
    }

    if (!hash.startsWith('0x')) {
      errors.push('Transaction hash must start with 0x');
    }

    if (hash.length !== 66) {
      errors.push('Invalid transaction hash length');
    }

    if (!/^(0x)?[0-9a-fA-F]{64}$/.test(hash)) {
      errors.push('Invalid transaction hash format');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate numeric input with security checks
   */
  static validateNumericInput(value: string, fieldName: string, options: {
    min?: number;
    max?: number;
    decimals?: number;
    allowZero?: boolean;
  } = {}): ValidationResult {
    const errors: string[] = [];

    if (!value || value.trim() === '') {
      errors.push(`${fieldName} is required`);
      return { isValid: false, errors };
    }

    const numValue = parseFloat(value);

    if (isNaN(numValue)) {
      errors.push(`${fieldName} must be a valid number`);
      return { isValid: false, errors };
    }

    if (!options.allowZero && numValue === 0) {
      errors.push(`${fieldName} must be greater than 0`);
    }

    if (options.min !== undefined && numValue < options.min) {
      errors.push(`${fieldName} must be at least ${options.min}`);
    }

    if (options.max !== undefined && numValue > options.max) {
      errors.push(`${fieldName} must be at most ${options.max}`);
    }

    // Check decimal precision
    if (options.decimals !== undefined) {
      const decimalPlaces = (value.split('.')[1] || '').length;
      if (decimalPlaces > options.decimals) {
        errors.push(`${fieldName} cannot have more than ${options.decimals} decimal places`);
      }
    }

    // Security check for extremely large numbers
    if (numValue > Number.MAX_SAFE_INTEGER) {
      errors.push(`${fieldName} exceeds maximum safe value`);
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Get validation limits for UI display
   */
  static getValidationLimits() {
    return {
      loanLimits: this.LOAN_LIMITS,
      interestRateLimits: this.INTEREST_RATE_LIMITS,
      durationLimits: this.DURATION_LIMITS
    };
  }
}