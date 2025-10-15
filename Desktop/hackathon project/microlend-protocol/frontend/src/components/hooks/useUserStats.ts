import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/apiService';
import { errorHandler } from '../utils/errorHandler';
import { useNotifications } from '../../NotificationContext';
import type { UserStats, Network } from '../types';

/**
 * Custom hook for managing user statistics and profile data
 */
export const useUserStats = (userAddress: string | null, network: Network = 'mainnet') => {
  const [userStats, setUserStats] = useState<UserStats>({
    totalBorrowed: '0',
    totalLent: '0',
    activeLoans: 0,
    creditScore: 300,
    successfulLoans: 0,
    totalEarned: '0'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const { addNotification } = useNotifications();

  /**
   * Fetch user statistics from API
   */
  const fetchUserStats = useCallback(async () => {
    if (!userAddress) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiService.getUserStats(userAddress);

      if (response.success && response.data) {
        setUserStats(response.data);
        setLastUpdated(new Date());
      } else {
        // Generate mock data based on address for demo
        const mockStats = generateMockUserStats(userAddress);
        setUserStats(mockStats);
        setLastUpdated(new Date());
      }
    } catch (err) {
      const errorMessage = errorHandler.getErrorMessage(err, 'fetchUserStats');
      setError(errorMessage);

      // Fallback to mock data
      const mockStats = generateMockUserStats(userAddress);
      setUserStats(mockStats);

      addNotification({
        type: 'warning',
        title: 'Using Demo Data',
        message: 'Could not fetch user stats from server. Showing demo data instead.'
      });
    } finally {
      setIsLoading(false);
    }
  }, [userAddress, addNotification]);

  /**
    * Generate mock user statistics for demo purposes
    */
   const generateMockUserStats = (address: string): UserStats => {
     // Use address to generate consistent but varied mock data
     const hash = address.slice(-8);
     const seed = parseInt(hash, 16);

     // For demo mode, start most users with minimal activity
     // Only generate significant history for specific demo addresses
     const isDemoUser = address.toLowerCase().includes('demo') ||
                       address.toLowerCase().includes('test') ||
                       seed % 10 === 0; // 10% chance of having history

     if (isDemoUser) {
       // Demo users get some history for showcase
       return {
         totalBorrowed: (seed % 1000 / 100).toFixed(2),
         totalLent: (seed % 2000 / 100).toFixed(2),
         activeLoans: seed % 5,
         creditScore: Math.max(300, Math.min(850, 600 + (seed % 250))),
         successfulLoans: seed % 20,
         totalEarned: (seed % 100 / 1000).toFixed(4)
       };
     } else {
       // Regular users start fresh
       return {
         totalBorrowed: '0',
         totalLent: '0',
         activeLoans: 0,
         creditScore: 650, // Fair credit score to start
         successfulLoans: 0,
         totalEarned: '0'
       };
     }
   };

  /**
   * Update user statistics locally (for optimistic updates)
   */
  const updateUserStats = useCallback((updates: Partial<UserStats>) => {
    setUserStats(prev => ({ ...prev, ...updates }));
  }, []);

  /**
   * Calculate user level based on stats
   */
  const getUserLevel = useCallback((): 'new' | 'beginner' | 'experienced' | 'expert' => {
    const { successfulLoans, creditScore } = userStats;

    if (successfulLoans === 0 || creditScore < 600) return 'new';
    if (successfulLoans <= 2 || creditScore < 700) return 'beginner';
    if (successfulLoans <= 5 || creditScore < 750) return 'experienced';
    return 'expert';
  }, [userStats]);

  /**
   * Get credit score category
   */
  const getCreditScoreCategory = useCallback(() => {
    const { creditScore } = userStats;

    if (creditScore >= 750) {
      return {
        category: 'Excellent',
        color: 'text-green-600',
        description: 'Outstanding credit history'
      };
    } else if (creditScore >= 700) {
      return {
        category: 'Good',
        color: 'text-blue-600',
        description: 'Strong credit performance'
      };
    } else if (creditScore >= 650) {
      return {
        category: 'Fair',
        color: 'text-yellow-600',
        description: 'Average credit history'
      };
    } else {
      return {
        category: 'Poor',
        color: 'text-red-600',
        description: 'Needs improvement'
      };
    }
  }, [userStats]);

  /**
   * Get borrowing power based on credit score and history
   */
  const getBorrowingPower = useCallback(() => {
    const { creditScore, successfulLoans } = userStats;
    const level = getUserLevel();

    // Base amounts by level
    const baseAmounts = {
      new: { max: 0.01, recommended: 0.005 },
      beginner: { max: 0.05, recommended: 0.025 },
      experienced: { max: 0.1, recommended: 0.05 },
      expert: { max: 0.2, recommended: 0.1 }
    };

    let amounts = baseAmounts[level];

    // Adjust based on credit score
    if (creditScore >= 750) {
      amounts = {
        max: amounts.max * 2,
        recommended: amounts.recommended * 2
      };
    } else if (creditScore >= 700) {
      amounts = {
        max: amounts.max * 1.5,
        recommended: amounts.recommended * 1.5
      };
    }

    // Boost for successful loan history
    const historyMultiplier = 1 + (successfulLoans * 0.1);
    amounts = {
      max: amounts.max * historyMultiplier,
      recommended: amounts.recommended * historyMultiplier
    };

    return {
      maxAmount: Math.round(amounts.max * 10000) / 10000, // Round to 4 decimal places
      recommendedAmount: Math.round(amounts.recommended * 10000) / 10000,
      currency: 'ETH'
    };
  }, [userStats, getUserLevel]);

  /**
   * Get lending capacity
   */
  const getLendingCapacity = useCallback(() => {
    const { totalLent } = userStats;
    const utilized = parseFloat(totalLent);

    // Simple calculation: 10x the amount they've lent successfully
    const totalCapacity = utilized * 10;

    return {
      available: Math.max(0, totalCapacity - utilized),
      utilized,
      totalCapacity
    };
  }, [userStats]);

  /**
   * Refresh user stats
   */
  const refreshUserStats = useCallback(() => {
    return fetchUserStats();
  }, [fetchUserStats]);

  // Auto-refresh when user address changes
  useEffect(() => {
    if (userAddress) {
      fetchUserStats();
    } else {
      // Reset to default stats when no user
      setUserStats({
        totalBorrowed: '0',
        totalLent: '0',
        activeLoans: 0,
        creditScore: 300,
        successfulLoans: 0,
        totalEarned: '0'
      });
    }
  }, [userAddress, fetchUserStats]);

  return {
    userStats,
    isLoading,
    error,
    lastUpdated,
    fetchUserStats,
    refreshUserStats,
    updateUserStats,
    getUserLevel,
    getCreditScoreCategory,
    getBorrowingPower,
    getLendingCapacity
  };
};