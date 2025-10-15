import React from 'react';
import type { Loan, RiskLevel } from '../types';

/**
 * Enhanced Loan Card component with professional design and animations
 */
interface LoanCardProps {
  loan: Loan;
  onFund?: (loanId: string) => void;
  onRepay?: (loanId: string) => void;
  showUserActions?: boolean;
  className?: string;
}

export const LoanCard: React.FC<LoanCardProps> = ({
  loan,
  onFund,
  onRepay,
  showUserActions = false,
  className = ''
}) => {
  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      repaid: 'bg-blue-100 text-blue-800 border-blue-200',
      defaulted: 'bg-red-100 text-red-800 border-red-200',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[status as keyof typeof colors] || colors.pending;
  };

  const getRiskBadgeColor = (risk: RiskLevel) => {
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-red-100 text-red-800'
    };
    return colors[risk] || colors.medium;
  };

  const formatAmount = (amount: string) => {
    const numAmount = parseFloat(amount);
    return numAmount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4
    });
  };

  const formatAddress = (address: string) => {
    if (address === '0x123...' || address === '0x456...') {
      return address;
    }
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className={`
      loan-card group relative overflow-hidden
      bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm
      border border-gray-200/50 dark:border-gray-700/50
      rounded-2xl shadow-lg hover:shadow-xl
      transition-all duration-300 hover:-translate-y-1
      ${className}
    `}>
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Status indicator line */}
      <div className={`
        absolute top-0 left-0 right-0 h-1
        ${loan.status === 'active' ? 'bg-gradient-to-r from-emerald-400 to-green-500' :
          loan.status === 'pending' ? 'bg-gradient-to-r from-amber-400 to-orange-500' :
          loan.status === 'repaid' ? 'bg-gradient-to-r from-blue-400 to-indigo-500' :
          'bg-gradient-to-r from-gray-400 to-gray-500'}
      `} />

      <div className="relative p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatAmount(loan.amount)} ETH
              </h3>
              {loan.riskLevel && (
                <span className={`
                  px-2 py-1 rounded-full text-xs font-semibold uppercase tracking-wide
                  ${getRiskBadgeColor(loan.riskLevel)}
                `}>
                  {loan.riskLevel} Risk
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loan ID: {loan.id}
            </p>
          </div>

          <div className="text-right">
            <span className={`
              inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold
              ${getStatusColor(loan.status)}
            `}>
              <span className={`
                w-2 h-2 rounded-full mr-2
                ${loan.status === 'active' ? 'bg-emerald-500 animate-pulse' :
                  loan.status === 'pending' ? 'bg-amber-500 animate-pulse' :
                  loan.status === 'repaid' ? 'bg-blue-500' :
                  'bg-gray-500'}
              `} />
              {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
            </span>
          </div>
        </div>

        {/* Loan Purpose and Category */}
        {loan.category && (
          <div className="mb-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100/50 dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-lg">
                {loan.category === 'equipment' ? '💻' :
                 loan.category === 'skills' ? '📚' : '🚨'}
              </span>
              <p className="font-semibold text-gray-900 dark:text-white capitalize">
                {loan.category}
              </p>
            </div>
            {loan.purpose && (
              <p className="text-sm text-gray-600 dark:text-gray-400 italic leading-relaxed">
                "{loan.purpose}"
              </p>
            )}
          </div>
        )}

        {/* Loan Details Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="space-y-3">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Interest Rate
              </p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {loan.interestRate}%
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Duration
              </p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {loan.duration} days
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Borrower
              </p>
              <p className="text-sm font-mono text-gray-700 dark:text-gray-300">
                {formatAddress(loan.borrower)}
              </p>
            </div>

            {loan.lender && (
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Lender
                </p>
                <p className="text-sm font-mono text-gray-700 dark:text-gray-300">
                  {formatAddress(loan.lender)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {showUserActions && (onFund || onRepay) && (
          <div className="flex space-x-3">
            {loan.status === 'pending' && onFund && (
              <button
                onClick={() => onFund(loan.id)}
                className="flex-1 btn-primary group/btn"
              >
                <span className="mr-2 group-hover/btn:scale-110 transition-transform">💰</span>
                Fund Loan
              </button>
            )}

            {loan.status === 'active' && onRepay && (
              <button
                onClick={() => onRepay(loan.id)}
                className="flex-1 btn-success group/btn"
              >
                <span className="mr-2 group-hover/btn:scale-110 transition-transform">💳</span>
                Repay Loan
              </button>
            )}
          </div>
        )}

        {/* Progress indicator for active loans */}
        {loan.status === 'active' && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Repayment Progress
              </span>
              <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                75%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-400 to-green-500 h-full rounded-full transition-all duration-1000 ease-out relative"
                style={{ width: '75%' }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  );
};