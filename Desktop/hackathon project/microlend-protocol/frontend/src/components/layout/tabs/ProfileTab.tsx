import React from 'react';
import { LoanCard } from '../../ui/LoanCard';
import { UserStatsCard } from '../../ui/StatsCard';
import { InlineLoading } from '../../ui/LoadingStates';
import { useUserStats } from '../../hooks/useUserStats';
import { useNotifications } from '../../../NotificationContext';
import { useI18n } from '../../../i18n';
import { starknetService } from '../../services/starknetService';
import { TokenEconomics } from '../../utils/tokenEconomics';
import type { Loan } from '../../types';

/**
 * Profile Tab Component - User profile and portfolio management
 */
export const ProfileTab: React.FC<{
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
  const { userStats, getUserLevel, getCreditScoreCategory, getBorrowingPower, isLoading: statsLoading } = useUserStats(address);
  const { addNotification } = useNotifications();
  const { t } = useI18n();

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

  const userLevel = getUserLevel();
  const creditScoreCategory = getCreditScoreCategory();
  const borrowingPower = getBorrowingPower();

  const activeBorrowerLoans = userLoans.filter(loan => loan.borrower === address && loan.status === 'active');
  const activeLenderLoans = userLoans.filter(loan => loan.lender === address && loan.status === 'active');

  return (
    <div className="animate-fade-in max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - User Stats & Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* User Statistics */}
          <div className="glass-card p-8 hover-lift animate-slide-up">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                {address.slice(0, 2).toUpperCase()}
              </div>
              <h2 className="text-2xl font-bold gradient-text mb-2">{t('nav.profile')}</h2>
              <p className="text-gray-600">Wallet: {address.slice(0, 6)}...{address.slice(-4)}</p>
            </div>

            {statsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="flex justify-between items-center py-2">
                    <div className="w-20 h-4 bg-gray-200 rounded animate-pulse" />
                    <div className="w-16 h-4 bg-gray-200 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">User Level</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    userLevel === 'new' ? 'bg-green-100 text-green-800' :
                    userLevel === 'beginner' ? 'bg-blue-100 text-blue-800' :
                    userLevel === 'experienced' ? 'bg-purple-100 text-purple-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {userLevel.toUpperCase()}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Credit Score</span>
                  <span className={`text-lg font-bold ${creditScoreCategory.color}`}>
                    {userStats.creditScore}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Active Loans</span>
                  <span className="text-lg font-bold text-blue-600">{userStats.activeLoans}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Borrowed</span>
                  <span className="text-lg font-bold text-emerald-600">
                    {parseFloat(userStats.totalBorrowed).toFixed(3)} {userStats.preferredCurrency || 'ETH'}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Lent</span>
                  <span className="text-lg font-bold text-purple-600">
                    {parseFloat(userStats.totalLent).toFixed(3)} {userStats.preferredCurrency || 'ETH'}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Earned</span>
                  <span className="text-lg font-bold text-green-600">
                    {parseFloat(userStats.totalEarned).toFixed(4)} {userStats.preferredCurrency || 'ETH'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Borrowing Power */}
          <div className="glass-card p-8 hover-lift animate-slide-up">
            <div className="text-center mb-6">
              <div className="text-4xl mb-4">💪</div>
              <h3 className="text-xl font-bold gradient-text mb-2">{t('profile.creditScore')}</h3>
            </div>

            <div className="space-y-4">
              <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl">
                <p className="text-sm text-gray-600 mb-1">Maximum Amount</p>
                <p className="text-2xl font-bold text-blue-600">{borrowingPower.maxAmount} ETH</p>
              </div>

              <div className="text-center p-4 bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-xl">
                <p className="text-sm text-gray-600 mb-1">Recommended</p>
                <p className="text-xl font-bold text-emerald-600">{borrowingPower.recommendedAmount} ETH</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Columns - Loans */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Borrower Loans */}
          <div className="glass-card p-8 hover-lift animate-slide-up">
            <div className="text-center mb-6">
              <div className="text-5xl mb-4">📥</div>
              <h2 className="text-2xl font-bold gradient-text mb-2">{t('nav.borrow')}</h2>
              <p className="text-gray-600">{t('analytics.portfolio')}</p>
            </div>

            <div className="space-y-4">
              {activeBorrowerLoans.map((loan) => (
                <LoanCard
                  key={loan.id}
                  loan={loan}
                  onRepay={handleRepayLoan}
                  showUserActions={true}
                />
              ))}

              {activeBorrowerLoans.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">💰</div>
                  <p className="text-gray-500 text-lg">{t('status.pending')}</p>
                  <p className="text-sm text-gray-400 mt-2">
                    {t('nav.borrow')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Active Lender Loans */}
          <div className="glass-card p-8 hover-lift animate-slide-up">
            <div className="text-center mb-6">
              <div className="text-5xl mb-4">📤</div>
              <h2 className="text-2xl font-bold gradient-text mb-2">{t('nav.lend')}</h2>
              <p className="text-gray-600">{t('analytics.portfolio')}</p>
            </div>

            <div className="space-y-4">
              {activeLenderLoans.map((loan) => (
                <div key={loan.id} className="loan-card border border-green-100">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="font-bold text-2xl text-gray-900">{loan.amount} ETH</p>
                      <p className="text-sm text-gray-500">Borrower: {loan.borrower.slice(0, 6)}...{loan.borrower.slice(-4)}</p>
                    </div>
                    <span className="status-badge status-active">Active</span>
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

              {activeLenderLoans.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🏦</div>
                  <p className="text-gray-500 text-lg">{t('status.pending')}</p>
                  <p className="text-sm text-gray-400 mt-2">
                    {t('nav.lend')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Credit Score Improvement Tips */}
          <div className="glass-card p-8 hover-lift animate-slide-up">
            <div className="text-center mb-6">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="text-xl font-bold gradient-text mb-2">{t('profile.creditScore')}</h3>
              <p className="text-gray-600">{t('analytics.riskLevel')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-200/50">
                <div className="text-2xl mb-2">📈</div>
                <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-1">Complete Loans Successfully</h4>
                <p className="text-sm text-blue-700 dark:text-blue-400">Pay back loans on time to build trust</p>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl border border-emerald-200/50">
                <div className="text-2xl mb-2">🤝</div>
                <h4 className="font-semibold text-emerald-800 dark:text-emerald-300 mb-1">Get Community Endorsements</h4>
                <p className="text-sm text-emerald-700 dark:text-emerald-400">Ask trusted users to endorse you</p>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl border border-purple-200/50">
                <div className="text-2xl mb-2">💰</div>
                <h4 className="font-semibold text-purple-800 dark:text-purple-300 mb-1">Start Small</h4>
                <p className="text-sm text-purple-700 dark:text-purple-400">Begin with smaller amounts to build history</p>
              </div>

              <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl border border-amber-200/50">
                <div className="text-2xl mb-2">🔄</div>
                <h4 className="font-semibold text-amber-800 dark:text-amber-300 mb-1">Be Consistent</h4>
                <p className="text-sm text-amber-700 dark:text-amber-400">Regular activity improves your score</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};