import { useState, useEffect, useCallback } from 'react';
import { starknetService } from '../services/starknetService';
import { apiService } from '../services/apiService';
import { errorHandler } from '../utils/errorHandler';
import { useNotifications } from '../../NotificationContext';
import type { Loan, Network } from '../types';

/**
 * Custom hook for managing loans data
 * Provides consistent interface for both API and blockchain data
 */
export const useLoans = (network: Network = 'mainnet') => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const { addNotification } = useNotifications();

  /**
   * Fetch loans from API with fallback to blockchain
   */
  const fetchLoans = useCallback(async (filters?: {
    status?: string;
    category?: string;
    limit?: number;
  }) => {
    setIsLoading(true);
    setError(null);

    try {
      // Try API first
      const apiResponse = await apiService.getLoans(filters);

      if (apiResponse.success && apiResponse.data) {
        setLoans(apiResponse.data.loans);
        setLastUpdated(new Date());
        return apiResponse.data.loans;
      } else {
        // Fallback to blockchain
        console.log('API unavailable, falling back to blockchain data');
        const blockchainLoans = await starknetService.getLoans();
        setLoans(blockchainLoans);
        setLastUpdated(new Date());
        return blockchainLoans;
      }
    } catch (err) {
      const errorMessage = errorHandler.getErrorMessage(err, 'fetchLoans');
      setError(errorMessage);

      addNotification({
        type: 'error',
        title: 'Failed to Load Loans',
        message: errorMessage
      });

      // Return empty array on error
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [addNotification]);

  /**
   * Refresh loans data
   */
  const refreshLoans = useCallback(() => {
    return fetchLoans();
  }, [fetchLoans]);

  /**
   * Get loan by ID
   */
  const getLoanById = useCallback(async (loanId: string): Promise<Loan | null> => {
    try {
      // Try API first
      const apiResponse = await apiService.getLoan(loanId);

      if (apiResponse.success && apiResponse.data) {
        return apiResponse.data;
      }

      // For demo purposes, find in current loans
      return loans.find(loan => loan.id === loanId) || null;
    } catch (err) {
      console.error('Failed to get loan by ID:', err);
      return null;
    }
  }, [loans]);

  /**
   * Filter loans by status
   */
  const getLoansByStatus = useCallback((status: string) => {
    return loans.filter(loan => loan.status === status);
  }, [loans]);

  /**
   * Filter loans by category
   */
  const getLoansByCategory = useCallback((category: string) => {
    return loans.filter(loan => loan.category === category);
  }, [loans]);

  /**
   * Get pending loans (available for funding)
   */
  const getPendingLoans = useCallback(() => {
    return getLoansByStatus('pending');
  }, [getLoansByStatus]);

  /**
   * Get active loans
   */
  const getActiveLoans = useCallback(() => {
    return getLoansByStatus('active');
  }, [getLoansByStatus]);

  /**
   * Get user's loans (as borrower or lender)
   */
  const getUserLoans = useCallback((userAddress: string) => {
    return loans.filter(loan =>
      loan.borrower === userAddress || loan.lender === userAddress
    );
  }, [loans]);

  /**
   * Add new loan to local state (for optimistic updates)
   */
  const addLoan = useCallback((loan: Loan) => {
    setLoans(prev => [loan, ...prev]);
  }, []);

  /**
   * Update loan in local state
   */
  const updateLoan = useCallback((loanId: string, updates: Partial<Loan>) => {
    setLoans(prev => prev.map(loan =>
      loan.id === loanId ? { ...loan, ...updates } : loan
    ));
  }, []);

  /**
   * Remove loan from local state
   */
  const removeLoan = useCallback((loanId: string) => {
    setLoans(prev => prev.filter(loan => loan.id !== loanId));
  }, []);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isLoading) {
        refreshLoans();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [refreshLoans, isLoading]);

  // Initial load
  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  return {
    loans,
    isLoading,
    error,
    lastUpdated,
    fetchLoans,
    refreshLoans,
    getLoanById,
    getLoansByStatus,
    getLoansByCategory,
    getPendingLoans,
    getActiveLoans,
    getUserLoans,
    addLoan,
    updateLoan,
    removeLoan
  };
};