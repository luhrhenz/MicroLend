import React from 'react';
import { LoanApplicationForm } from '../../forms/LoanApplicationForm';
import { LoanCard } from '../../ui/LoanCard';
import { StatsCard, UserStatsCard } from '../../ui/StatsCard';
import { InlineLoading, DataLoadingGrid } from '../../ui/LoadingStates';
import { useLoans } from '../../hooks/useLoans';
import { useUserStats } from '../../hooks/useUserStats';
import { useNotifications } from '../../../NotificationContext';
import { useI18n } from '../../../i18n';
import { starknetService } from '../../services/starknetService';
import { TokenEconomics } from '../../utils/tokenEconomics';
import type { Loan, UserLevel, LoanFormData } from '../../types';

/**
 * Borrow Tab Component - Complete loan borrowing interface
 */
export const BorrowTab: React.FC<{
  connected: boolean;
  address: string;
  userLoans: Loan[];
  onLoanSubmit: (formData: LoanFormData) => Promise<void>;
  isLoading?: boolean;
}> = ({
  connected,
  address,
  userLoans,
  onLoanSubmit,
  isLoading = false
}) => {
  const { loans, isLoading: loansLoading } = useLoans();
  const { userStats, getUserLevel } = useUserStats(address);
  const { addNotification } = useNotifications();
  const { t } = useI18n();

  const userLevel = getUserLevel() as UserLevel;

  const handleLoanSubmit = async (formData: LoanFormData) => {
    try {
      await onLoanSubmit(formData);
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  const handleRepayLoan = async (loanId: string) => {
    try {
      const loan = userLoans.find(l => l.id === loanId);
      if (!loan) return;

      const principal = parseFloat(loan.amount);
      const totalCost = TokenEconomics.calculateTotalRepayment(
        principal,
        parseFloat(loan.interestRate),
        parseInt(loan.duration)
      );

      const result = await starknetService.repayLoan(loanId, totalCost.toString());

      addNotification({
        type: 'success',
        title: 'Payment Successful! 💚',
        message: `${result.message}\n\n💰 Total repaid: ${totalCost.toFixed(4)} ETH (including interest)`
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Payment Failed',
        message: error instanceof Error ? error.message : 'Failed to process payment'
      });
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Loan Application Section */}
        <div className="glass-card p-8 hover-lift animate-slide-up">
          <div className="text-center mb-6">
            <div className="text-5xl mb-4">💰</div>
            <h2 className="text-2xl font-bold gradient-text mb-2">{t('nav.borrow')}</h2>
            <p className="text-gray-600">{t('loans.equipmentDesc')}</p>
          </div>

          <LoanApplicationForm
            userLevel={userLevel}
            onSubmit={handleLoanSubmit}
            isLoading={isLoading}
          />
        </div>

        {/* User Statistics Section */}
        <div className="space-y-6">
          <UserStatsCard
            totalBorrowed={userStats.totalBorrowed}
            totalLent={userStats.totalLent}
            activeLoans={userStats.activeLoans}
            creditScore={userStats.creditScore}
            successfulLoans={userStats.successfulLoans}
            totalEarned={userStats.totalEarned}
          />

          {/* Active Loans Section */}
          <div className="glass-card p-8 hover-lift animate-slide-up">
            <div className="text-center mb-6">
              <div className="text-5xl mb-4">📋</div>
              <h2 className="text-2xl font-bold gradient-text mb-2">{t('profile.loanHistory')}</h2>
              <p className="text-gray-600">{t('analytics.portfolio')}</p>
            </div>

            {loansLoading ? (
              <DataLoadingGrid items={2} />
            ) : (
              <div className="space-y-4">
                {userLoans.filter(loan => loan.status === 'active').map((loan) => (
                  <LoanCard
                    key={loan.id}
                    loan={loan}
                    onRepay={handleRepayLoan}
                    showUserActions={true}
                  />
                ))}

                {userLoans.filter(loan => loan.status === 'active').length === 0 && (
                  <div className="text-center py-8">
                    <div className="text-6xl mb-4">🎯</div>
                    <p className="text-gray-500 text-lg">{t('status.pending')}</p>
                    <p className="text-sm text-gray-400 mt-2">
                      {t('analytics.portfolio')}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};