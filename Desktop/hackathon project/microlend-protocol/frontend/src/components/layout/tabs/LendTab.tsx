import React from 'react';
import { LoanCard } from '../../ui/LoanCard';
import { InlineLoading, DataLoadingGrid } from '../../ui/LoadingStates';
import { useLoans } from '../../hooks/useLoans';
import { useNotifications } from '../../../NotificationContext';
import { useI18n } from '../../../i18n';
import { starknetService } from '../../services/starknetService';
import { TokenEconomics } from '../../utils/tokenEconomics';
import type { Loan } from '../../types';

/**
 * Lend Tab Component - Complete lending interface for funding loans
 */
export const LendTab: React.FC<{
  connected: boolean;
  address: string;
  userLoans: Loan[];
  isLoading?: boolean;
}> = ({
  connected,
  address,
  userLoans,
  isLoading = false
}) => {
  const { loans, isLoading: loansLoading } = useLoans();
  const { addNotification } = useNotifications();
  const { t } = useI18n();

  const handleFundLoan = async (loanId: string) => {
    try {
      const loan = loans.find(l => l.id === loanId);
      if (!loan) return;

      // Validate funding amount
      const principal = parseFloat(loan.amount);
      if (principal <= 0) {
        addNotification({
          type: 'error',
          title: 'Invalid Loan Amount',
          message: 'Cannot fund a loan with zero or negative amount'
        });
        return;
      }

      const result = await starknetService.fundLoan(loanId);

      const reward = TokenEconomics.calculateLenderReward(
        principal,
        parseFloat(loan.interestRate),
        parseInt(loan.duration)
      );

      addNotification({
        type: 'success',
        title: 'Loan Funded! 🎉',
        message: `${result.message}\n\n💰 Expected reward: ${reward.toFixed(4)} ETH\n📈 Interest rate: ${loan.interestRate}%`
      });
    } catch (error) {
      console.error('Funding error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fund loan';

      let userMessage = errorMessage;
      if (errorMessage.includes('insufficient')) {
        userMessage = 'Insufficient funds to complete this transaction. Please check your wallet balance.';
      } else if (errorMessage.includes('rejected')) {
        userMessage = 'Transaction was rejected. Please try again if you want to fund this loan.';
      } else if (errorMessage.includes('network')) {
        userMessage = 'Network error. Please check your connection and try again.';
      }

      addNotification({
        type: 'error',
        title: 'Funding Failed',
        message: userMessage
      });
    }
  };

  const pendingLoans = loans.filter(loan => loan.status === 'pending');
  const userLendingLoans = userLoans.filter(loan => loan.lender === address);

  return (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Available Loans Section */}
        <div className="glass-card p-8 hover-lift animate-slide-up">
          <div className="text-center mb-6">
            <div className="text-5xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold gradient-text mb-2">{t('nav.lend')}</h2>
            <p className="text-gray-600">{t('analytics.expectedReturns')}</p>
          </div>

          {loansLoading ? (
            <DataLoadingGrid items={3} />
          ) : (
            <div className="space-y-4">
              {pendingLoans.map((loan) => (
                <LoanCard
                  key={loan.id}
                  loan={loan}
                  onFund={handleFundLoan}
                  showUserActions={true}
                />
              ))}

              {pendingLoans.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">⏰</div>
                  <p className="text-gray-500 text-lg">{t('status.pending')}</p>
                  <p className="text-sm text-gray-400 mt-2">
                    {t('analytics.marketRates')}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Lending Portfolio & Analytics */}
        <div className="space-y-6">
          {/* Market Analytics - Will be populated with real blockchain data */}
          <div className="glass-card p-8 hover-lift animate-slide-up">
            <div className="text-center mb-6">
              <div className="text-5xl mb-4">📊</div>
              <h2 className="text-2xl font-bold gradient-text mb-2">Market Analytics</h2>
              <p className="text-gray-600">Real-time blockchain data</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">--</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Avg Interest Rate</div>
              </div>
              <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">--</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Volume</div>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">--</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Active Lenders</div>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">--</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Success Rate</div>
              </div>
            </div>
          </div>

          {/* Your Lending Portfolio */}
          <div className="glass-card p-8 hover-lift animate-slide-up">
            <div className="text-center mb-6">
              <div className="text-5xl mb-4">💼</div>
              <h2 className="text-2xl font-bold gradient-text mb-2">{t('analytics.portfolio')}</h2>
              <p className="text-gray-600">{t('analytics.expectedReturns')}</p>
            </div>

            <div className="space-y-4">
              {userLendingLoans.map((loan) => (
                <div key={loan.id} className="loan-card border border-green-100">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="font-bold text-2xl text-gray-900">{loan.amount} ETH</p>
                      <p className="text-sm text-gray-500">Borrower: {loan.borrower.slice(0, 6)}...{loan.borrower.slice(-4)}</p>
                    </div>
                    <span className={`status-badge ${loan.status === 'active' ? 'status-active' : 'status-repaid'}`}>
                      {loan.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                    <div>
                      <p className="font-semibold">Expected Return</p>
                      <p className="text-emerald-600 font-bold">
                        {(parseFloat(loan.amount) * (1 + parseFloat(loan.interestRate) / 100)).toFixed(3)} ETH
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold">Duration</p>
                      <p>{loan.duration} days</p>
                    </div>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                    <p className="text-sm text-emerald-800 font-semibold">
                      💡 Earning {loan.interestRate}% interest on this investment
                    </p>
                  </div>
                </div>
              ))}

              {userLendingLoans.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🚀</div>
                  <p className="text-gray-500 text-lg">{t('status.pending')}</p>
                  <p className="text-sm text-gray-400 mt-2">
                    {t('analytics.expectedReturns')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};