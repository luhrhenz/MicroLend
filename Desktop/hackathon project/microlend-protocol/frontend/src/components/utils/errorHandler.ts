import type { AppError, NotificationData } from '../types';

/**
 * Centralized error handling utility for MicroLend Protocol
 * Provides consistent error handling across the application
 */
export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorLog: AppError[] = [];

  private constructor() {}

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  /**
   * Handle and process errors consistently
   */
  handleError(error: unknown, context?: string): AppError {
    const appError = this.normalizeError(error, context);

    // Log error for debugging
    console.error(`[ErrorHandler] ${context || 'Unknown context'}:`, appError);

    // Add to error log
    this.errorLog.push(appError);

    // Limit error log size
    if (this.errorLog.length > 100) {
      this.errorLog = this.errorLog.slice(-50);
    }

    return appError;
  }

  /**
   * Normalize different error types to AppError format
   */
  private normalizeError(error: unknown, context?: string): AppError {
    if (error instanceof Error) {
      return {
        code: this.categorizeError(error.message),
        message: error.message,
        details: {
          name: error.name,
          stack: error.stack,
          context
        }
      };
    }

    if (typeof error === 'string') {
      return {
        code: this.categorizeError(error),
        message: error,
        details: { context }
      };
    }

    if (error && typeof error === 'object') {
      const errorObj = error as any;
      return {
        code: errorObj.code || this.categorizeError(errorObj.message || 'Unknown error'),
        message: errorObj.message || 'An unknown error occurred',
        details: {
          ...errorObj,
          context
        }
      };
    }

    return {
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
      details: { context, originalError: error }
    };
  }

  /**
   * Categorize error based on message content
   */
  private categorizeError(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('wallet') || lowerMessage.includes('starknet')) {
      return 'WALLET_ERROR';
    }

    if (lowerMessage.includes('network') || lowerMessage.includes('rpc')) {
      return 'NETWORK_ERROR';
    }

    if (lowerMessage.includes('contract') || lowerMessage.includes('blockchain')) {
      return 'CONTRACT_ERROR';
    }

    if (lowerMessage.includes('validation') || lowerMessage.includes('invalid')) {
      return 'VALIDATION_ERROR';
    }

    if (lowerMessage.includes('insufficient') || lowerMessage.includes('balance')) {
      return 'INSUFFICIENT_FUNDS';
    }

    if (lowerMessage.includes('user rejected') || lowerMessage.includes('cancelled')) {
      return 'USER_REJECTED';
    }

    if (lowerMessage.includes('timeout')) {
      return 'TIMEOUT_ERROR';
    }

    return 'GENERIC_ERROR';
  }

  /**
   * Convert error to user-friendly notification
   */
  errorToNotification(error: AppError): NotificationData {
    const friendlyMessages: Record<string, NotificationData> = {
      'WALLET_ERROR': {
        title: 'Wallet Connection Failed',
        message: 'Please make sure your StarkNet wallet is installed and connected.',
        type: 'error'
      },
      'NETWORK_ERROR': {
        title: 'Network Error',
        message: 'Please check your internet connection and try again.',
        type: 'error'
      },
      'CONTRACT_ERROR': {
        title: 'Contract Error',
        message: 'There was an issue with the blockchain contract. Please try again.',
        type: 'error'
      },
      'VALIDATION_ERROR': {
        title: 'Invalid Input',
        message: 'Please check your input values and try again.',
        type: 'warning'
      },
      'INSUFFICIENT_FUNDS': {
        title: 'Insufficient Funds',
        message: 'You don\'t have enough funds for this transaction.',
        type: 'warning'
      },
      'USER_REJECTED': {
        title: 'Transaction Cancelled',
        message: 'You cancelled the transaction. Please try again if you want to proceed.',
        type: 'info'
      },
      'TIMEOUT_ERROR': {
        title: 'Request Timeout',
        message: 'The request took too long. Please try again.',
        type: 'warning'
      },
      'GENERIC_ERROR': {
        title: 'Something Went Wrong',
        message: 'An unexpected error occurred. Please try again.',
        type: 'error'
      }
    };

    return friendlyMessages[error.code] || friendlyMessages['GENERIC_ERROR'];
  }

  /**
   * Get user-friendly error message based on error type
   */
  getErrorMessage(error: unknown, context?: string): string {
    const appError = this.handleError(error, context);
    const notification = this.errorToNotification(appError);
    return notification.message;
  }

  /**
   * Check if error is retryable
   */
  isRetryableError(error: AppError): boolean {
    const retryableCodes = [
      'NETWORK_ERROR',
      'TIMEOUT_ERROR',
      'CONTRACT_ERROR'
    ];

    return retryableCodes.includes(error.code);
  }

  /**
   * Get error log for debugging
   */
  getErrorLog(): AppError[] {
    return [...this.errorLog];
  }

  /**
   * Clear error log
   */
  clearErrorLog(): void {
    this.errorLog = [];
  }

  /**
   * Wrap async function with error handling
   */
  async withErrorHandling<T>(
    fn: () => Promise<T>,
    context?: string
  ): Promise<{ data?: T; error?: AppError }> {
    try {
      const data = await fn();
      return { data };
    } catch (error) {
      const appError = this.handleError(error, context);
      return { error: appError };
    }
  }

  /**
   * Create validation error
   */
  createValidationError(message: string, field?: string): AppError {
    return {
      code: 'VALIDATION_ERROR',
      message,
      details: { field }
    };
  }

  /**
   * Create network error
   */
  createNetworkError(message: string): AppError {
    return {
      code: 'NETWORK_ERROR',
      message,
      details: {}
    };
  }

  /**
   * Create wallet error
   */
  createWalletError(message: string): AppError {
    return {
      code: 'WALLET_ERROR',
      message,
      details: {}
    };
  }
}

// Export singleton instance
export const errorHandler = ErrorHandler.getInstance();