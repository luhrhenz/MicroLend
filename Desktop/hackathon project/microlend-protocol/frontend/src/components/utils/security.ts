import DOMPurify from 'dompurify';
import { Validation } from './validation';
import { errorHandler } from './errorHandler';
import type { AppError } from '../types';

/**
 * Comprehensive security utility for MicroLend Protocol
 * Handles input sanitization, XSS prevention, and security validations
 */
export class Security {
  private static readonly MAX_INPUT_LENGTH = 10000;
  private static readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  private static readonly ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];

  /**
   * Sanitize user input to prevent XSS attacks
   */
  static sanitizeInput(input: string): string {
    if (typeof input !== 'string') {
      return '';
    }

    // Basic length check
    if (input.length > this.MAX_INPUT_LENGTH) {
      throw errorHandler.createValidationError('Input too long');
    }

    // Use DOMPurify for HTML sanitization
    const sanitized = DOMPurify.sanitize(input, {
      ALLOWED_TAGS: [], // No HTML tags allowed
      ALLOWED_ATTR: [], // No attributes allowed
      KEEP_CONTENT: true // Keep text content
    });

    // Additional cleaning
    return sanitized
      .trim()
      .replace(/[<>'"&]/g, (match: string) => {
        const escapeMap: { [key: string]: string } = {
          '<': '<',
          '>': '>',
          '"': '"',
          "'": '&#x27;',
          '&': '&'
        };
        return escapeMap[match] || match;
      })
      .slice(0, this.MAX_INPUT_LENGTH);
  }

  /**
   * Validate and sanitize wallet address
   */
  static sanitizeAddress(address: string): string {
    const sanitized = this.sanitizeInput(address);

    // Remove any non-hex characters except 0x prefix
    const cleanAddress = sanitized.replace(/[^0-9a-fA-Fx]/g, '');

    // Ensure it starts with 0x
    if (!cleanAddress.startsWith('0x')) {
      throw errorHandler.createValidationError('Invalid address format');
    }

    // Check length (StarkNet addresses are 66 characters including 0x)
    if (cleanAddress.length !== 66) {
      throw errorHandler.createValidationError('Invalid address length');
    }

    return cleanAddress.toLowerCase();
  }

  /**
   * Validate and sanitize numeric input
   */
  static sanitizeNumericInput(value: string, fieldName: string): string {
    const sanitized = this.sanitizeInput(value);

    // Remove any non-numeric characters except decimal point
    const cleanValue = sanitized.replace(/[^0-9.]/g, '');

    // Check for multiple decimal points
    const decimalCount = (cleanValue.match(/\./g) || []).length;
    if (decimalCount > 1) {
      throw errorHandler.createValidationError(`Invalid ${fieldName} format`);
    }

    // Validate the cleaned value
    const validation = Validation.validateNumericInput(cleanValue, fieldName, {
      min: 0,
      max: Number.MAX_SAFE_INTEGER,
      decimals: fieldName.includes('ETH') ? 18 : 6
    });

    if (!validation.isValid) {
      throw errorHandler.createValidationError(validation.errors[0]);
    }

    return cleanValue;
  }

  /**
   * Validate file upload for security
   */
  static validateFileUpload(file: File): { isValid: boolean; error?: string } {
    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      return {
        isValid: false,
        error: `File size must be less than ${this.MAX_FILE_SIZE / (1024 * 1024)}MB`
      };
    }

    // Check file type
    if (!this.ALLOWED_FILE_TYPES.includes(file.type)) {
      return {
        isValid: false,
        error: 'File type not allowed. Please upload JPG, PNG, GIF, or PDF files only.'
      };
    }

    // Check for suspicious file names
    const suspiciousPatterns = [
      /\.exe$/i,
      /\.bat$/i,
      /\.cmd$/i,
      /\.scr$/i,
      /\.pif$/i,
      /\.jar$/i,
      /\.com$/i,
      /<script/i,
      /javascript:/i
    ];

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(file.name)) {
        return {
          isValid: false,
          error: 'Suspicious file detected'
        };
      }
    }

    return { isValid: true };
  }

  /**
   * Rate limiting for form submissions
   */
  private static submissionAttempts = new Map<string, { count: number; lastAttempt: number }>();
  private static readonly MAX_ATTEMPTS = 5;
  private static readonly TIME_WINDOW = 60000; // 1 minute

  static checkRateLimit(identifier: string): { allowed: boolean; error?: string } {
    const now = Date.now();
    const attempts = this.submissionAttempts.get(identifier);

    if (!attempts) {
      this.submissionAttempts.set(identifier, { count: 1, lastAttempt: now });
      return { allowed: true };
    }

    // Reset counter if time window has passed
    if (now - attempts.lastAttempt > this.TIME_WINDOW) {
      this.submissionAttempts.set(identifier, { count: 1, lastAttempt: now });
      return { allowed: true };
    }

    // Check if too many attempts
    if (attempts.count >= this.MAX_ATTEMPTS) {
      return {
        allowed: false,
        error: 'Too many submission attempts. Please wait before trying again.'
      };
    }

    // Increment counter
    attempts.count++;
    attempts.lastAttempt = now;
    this.submissionAttempts.set(identifier, attempts);

    return { allowed: true };
  }

  /**
   * Validate transaction amount for security
   */
  static validateTransactionAmount(amount: string, maxAmount?: number): { isValid: boolean; error?: string } {
    try {
      const sanitizedAmount = this.sanitizeNumericInput(amount, 'amount');

      const numAmount = parseFloat(sanitizedAmount);

      // Check for reasonable limits
      if (numAmount < 0.000001) {
        return {
          isValid: false,
          error: 'Amount too small for transaction'
        };
      }

      if (maxAmount && numAmount > maxAmount) {
        return {
          isValid: false,
          error: `Amount exceeds maximum limit of ${maxAmount}`
        };
      }

      // Check for suspiciously large amounts
      if (numAmount > 1000000) {
        return {
          isValid: false,
          error: 'Amount exceeds security limits'
        };
      }

      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Invalid amount'
      };
    }
  }

  /**
   * Generate secure nonce for CSRF protection
   */
  static generateNonce(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Validate nonce for CSRF protection
   */
  static validateNonce(nonce: string, storedNonce: string): boolean {
    return nonce === storedNonce && nonce.length === 64;
  }

  /**
   * Encrypt sensitive data (basic implementation)
   */
  static encryptData(data: string, key: string): string {
    // This is a basic implementation - in production, use proper encryption
    try {
      // Simple XOR encryption (NOT secure for production)
      const encrypted = data.split('').map((char, index) => {
        const keyChar = key[index % key.length];
        return String.fromCharCode(char.charCodeAt(0) ^ keyChar.charCodeAt(0));
      }).join('');

      return btoa(encrypted); // Base64 encode
    } catch (error) {
      throw errorHandler.createValidationError('Failed to encrypt data');
    }
  }

  /**
   * Decrypt sensitive data
   */
  static decryptData(encryptedData: string, key: string): string {
    try {
      // Decode from base64
      const encrypted = atob(encryptedData);

      // Simple XOR decryption
      const decrypted = encrypted.split('').map((char, index) => {
        const keyChar = key[index % key.length];
        return String.fromCharCode(char.charCodeAt(0) ^ keyChar.charCodeAt(0));
      }).join('');

      return decrypted;
    } catch (error) {
      throw errorHandler.createValidationError('Failed to decrypt data');
    }
  }

  /**
   * Check for common attack patterns
   */
  static detectAttackPatterns(input: string): string[] {
    const warnings: string[] = [];
    const patterns = [
      { pattern: /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, type: 'Script injection' },
      { pattern: /javascript:/gi, type: 'JavaScript protocol' },
      { pattern: /on\w+\s*=/gi, type: 'Event handler' },
      { pattern: /<iframe\b/gi, type: 'Iframe injection' },
      { pattern: /<object\b/gi, type: 'Object injection' },
      { pattern: /<embed\b/gi, type: 'Embed injection' },
      { pattern: /expression\s*\(/gi, type: 'CSS expression' },
      { pattern: /vbscript:/gi, type: 'VBScript protocol' },
      { pattern: /data:text\/html/gi, type: 'Data URL injection' },
      { pattern: /eval\s*\(/gi, type: 'Eval function' }
    ];

    for (const { pattern, type } of patterns) {
      if (pattern.test(input)) {
        warnings.push(type);
      }
    }

    return warnings;
  }

  /**
   * Comprehensive input validation with security checks
   */
  static validateSecureInput(input: string, fieldName: string, options: {
    maxLength?: number;
    required?: boolean;
    pattern?: RegExp;
    allowHtml?: boolean;
  } = {}): { isValid: boolean; sanitizedValue: string; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check if required
    if (options.required && (!input || input.trim() === '')) {
      errors.push(`${fieldName} is required`);
    }

    if (!input) {
      return { isValid: errors.length === 0, sanitizedValue: '', errors, warnings };
    }

    // Length check
    if (options.maxLength && input.length > options.maxLength) {
      errors.push(`${fieldName} exceeds maximum length of ${options.maxLength} characters`);
    }

    // Pattern validation
    if (options.pattern && !options.pattern.test(input)) {
      errors.push(`${fieldName} format is invalid`);
    }

    // Security checks
    if (!options.allowHtml) {
      const attackPatterns = this.detectAttackPatterns(input);
      if (attackPatterns.length > 0) {
        warnings.push(`Potential security risks detected: ${attackPatterns.join(', ')}`);
      }
    }

    // Sanitize input
    let sanitizedValue = input;
    try {
      sanitizedValue = this.sanitizeInput(input);
    } catch (error) {
      errors.push(`Invalid ${fieldName} content`);
    }

    return {
      isValid: errors.length === 0,
      sanitizedValue,
      errors,
      warnings
    };
  }

  /**
   * Validate form data comprehensively
   */
  static validateSecureForm(formData: Record<string, any>): {
    isValid: boolean;
    sanitizedData: Record<string, string>;
    errors: Record<string, string[]>;
    warnings: Record<string, string[]>;
  } {
    const sanitizedData: Record<string, string> = {};
    const errors: Record<string, string[]> = {};
    const warnings: Record<string, string[]> = {};

    for (const [field, value] of Object.entries(formData)) {
      const validation = this.validateSecureInput(
        String(value || ''),
        field,
        {
          maxLength: 1000,
          required: ['amount', 'purpose'].includes(field),
          pattern: field === 'amount' ? /^\d*\.?\d+$/ :
                   field === 'interestRate' ? /^\d*\.?\d+$/ :
                   field === 'duration' ? /^\d+$/ : undefined
        }
      );

      sanitizedData[field] = validation.sanitizedValue;

      if (!validation.isValid) {
        errors[field] = validation.errors;
      }

      if (validation.warnings.length > 0) {
        warnings[field] = validation.warnings;
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      sanitizedData,
      errors,
      warnings
    };
  }

  /**
   * Generate secure session token
   */
  static generateSessionToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Validate session token
   */
  static validateSessionToken(token: string): boolean {
    return /^[0-9a-f]{64}$/.test(token);
  }

  /**
   * Clear expired rate limit entries
   */
  static clearExpiredRateLimits(): void {
    const now = Date.now();
    for (const [identifier, attempts] of this.submissionAttempts.entries()) {
      if (now - attempts.lastAttempt > this.TIME_WINDOW) {
        this.submissionAttempts.delete(identifier);
      }
    }
  }
}

// Auto-cleanup rate limits every minute
setInterval(() => {
  Security.clearExpiredRateLimits();
}, 60000);