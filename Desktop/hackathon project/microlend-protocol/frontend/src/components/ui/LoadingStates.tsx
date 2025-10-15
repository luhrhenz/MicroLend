import React from 'react';

/**
 * Enhanced Loading States for MicroLend Protocol
 * Professional loading indicators with animations and context-aware messaging
 */

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'primary',
  className = ''
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const colorClasses = {
    primary: 'text-blue-500',
    secondary: 'text-gray-500',
    success: 'text-emerald-500',
    warning: 'text-amber-500',
    error: 'text-red-500'
  };

  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <div className={`
        ${sizeClasses[size]} ${colorClasses[color]}
        border-2 border-current border-t-transparent
        rounded-full animate-spin
      `} />
    </div>
  );
};

/**
 * Skeleton Loader for content placeholders
 */
interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
  rounded?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '1rem',
  className = '',
  rounded = false
}) => {
  return (
    <div
      className={`
        bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200
        dark:from-gray-700 dark:via-gray-600 dark:to-gray-700
        animate-pulse
        ${rounded ? 'rounded-full' : 'rounded'}
        ${className}
      `}
      style={{ width, height }}
    />
  );
};

/**
 * Loan Card Skeleton
 */
export const LoanCardSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`loan-card bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-2xl p-6 ${className}`}>
      {/* Status line */}
      <Skeleton width="100%" height="4px" className="mb-4" />

      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <Skeleton width="60%" height="2rem" className="mb-2" />
          <Skeleton width="40%" height="1rem" />
        </div>
        <Skeleton width="80px" height="32px" rounded />
      </div>

      {/* Purpose section */}
      <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <div className="flex items-center space-x-2 mb-2">
          <Skeleton width="24px" height="24px" rounded />
          <Skeleton width="50%" height="1.25rem" />
        </div>
        <Skeleton width="80%" height="1rem" />
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <Skeleton width="60%" height="0.875rem" />
            <Skeleton width="40%" height="1.5rem" />
          </div>
        ))}
      </div>

      {/* Action button */}
      <Skeleton width="100%" height="48px" rounded />
    </div>
  );
};

/**
 * Stats Card Skeleton
 */
export const StatsCardSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 p-6 ${className}`}>
      <Skeleton width="60%" height="1.5rem" className="mb-6 mx-auto" />

      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
            <Skeleton width="32px" height="32px" className="mb-3" />
            <Skeleton width="80%" height="2rem" className="mb-2" />
            <Skeleton width="60%" height="1rem" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Form Skeleton
 */
export const FormSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`space-y-8 ${className}`}>
      {/* Progress section */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-4">
          <Skeleton width="40%" height="1.5rem" />
          <Skeleton width="100px" height="32px" rounded />
        </div>
        <div className="space-y-2">
          <Skeleton width="50%" height="1rem" />
          <Skeleton width="100%" height="12px" />
        </div>
      </div>

      {/* Form sections */}
      <div className="space-y-6">
        {/* Category selection */}
        <div>
          <Skeleton width="30%" height="1.25rem" className="mb-3" />
          <div className="grid grid-cols-1 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 border-2 border-gray-200 rounded-xl">
                <div className="flex items-center space-x-3">
                  <Skeleton width="24px" height="24px" />
                  <div className="flex-1">
                    <Skeleton width="60%" height="1.25rem" className="mb-1" />
                    <Skeleton width="80%" height="1rem" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Text area */}
        <div>
          <Skeleton width="40%" height="1.25rem" className="mb-2" />
          <Skeleton width="100%" height="96px" />
        </div>

        {/* Currency selection */}
        <div>
          <Skeleton width="30%" height="1.25rem" className="mb-3" />
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} width="100%" height="48px" />
            ))}
          </div>
        </div>

        {/* Amount inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i}>
              <Skeleton width="40%" height="1.25rem" className="mb-2" />
              <Skeleton width="100%" height="56px" />
            </div>
          ))}
        </div>

        {/* Submit button */}
        <Skeleton width="100%" height="56px" />
      </div>
    </div>
  );
};

/**
 * Page Loading State
 */
export const PageLoading: React.FC<{
  message?: string;
  className?: string;
}> = ({
  message = 'Loading...',
  className = ''
}) => {
  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center ${className}`}>
      <div className="text-center">
        <LoadingSpinner size="xl" color="primary" className="mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {message}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Please wait while we load your content
        </p>
      </div>
    </div>
  );
};

/**
 * Inline Loading State
 */
export const InlineLoading: React.FC<{
  message?: string;
  size?: LoadingSpinnerProps['size'];
  className?: string;
}> = ({
  message = 'Loading...',
  size = 'md',
  className = ''
}) => {
  return (
    <div className={`flex items-center justify-center space-x-3 py-8 ${className}`}>
      <LoadingSpinner size={size} color="primary" />
      <span className="text-gray-600 dark:text-gray-400 font-medium">
        {message}
      </span>
    </div>
  );
};

/**
 * Button Loading State
 */
export const ButtonLoading: React.FC<{
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
}> = ({
  children,
  loading = false,
  disabled = false,
  className = '',
  onClick
}) => {
  return (
    <button
      onClick={onClick}
      disabled={loading || disabled}
      className={`
        btn-primary flex items-center justify-center space-x-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
    >
      {loading && <LoadingSpinner size="sm" color="primary" />}
      <span>{children}</span>
    </button>
  );
};

/**
 * Transaction Loading State
 */
export const TransactionLoading: React.FC<{
  message?: string;
  step?: number;
  totalSteps?: number;
  className?: string;
}> = ({
  message = 'Processing transaction...',
  step = 1,
  totalSteps = 3,
  className = ''
}) => {
  return (
    <div className={`bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 text-center ${className}`}>
      <div className="mb-4">
        <LoadingSpinner size="lg" color="primary" />
      </div>

      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
        {message}
      </h3>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        This may take a few moments
      </p>

      {/* Progress steps */}
      <div className="flex justify-center space-x-2">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div
            key={i}
            className={`
              w-3 h-3 rounded-full transition-all duration-300
              ${i + 1 <= step
                ? 'bg-blue-500 scale-110'
                : 'bg-gray-300 dark:bg-gray-600'
              }
            `}
          />
        ))}
      </div>

      <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
        Step {step} of {totalSteps}
      </div>
    </div>
  );
};

/**
 * Wallet Connection Loading State
 */
export const WalletConnectionLoading: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  return (
    <div className={`bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 text-center ${className}`}>
      <div className="mb-4">
        <div className="relative">
          <LoadingSpinner size="lg" color="primary" />
          <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping" />
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
        Connecting to Wallet
      </h3>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Please approve the connection in your wallet
      </p>

      <div className="flex justify-center space-x-2 text-xs text-gray-500">
        <span className="flex items-center">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-1" />
          Checking wallet
        </span>
        <span className="flex items-center">
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse mr-1" />
          Establishing connection
        </span>
        <span className="flex items-center">
          <div className="w-2 h-2 bg-gray-400 rounded-full mr-1" />
          Verifying network
        </span>
      </div>
    </div>
  );
};

/**
 * Data Loading Grid
 */
export const DataLoadingGrid: React.FC<{
  items?: number;
  className?: string;
}> = ({
  items = 6,
  className = ''
}) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
      {Array.from({ length: items }, (_, i) => (
        <LoanCardSkeleton key={i} />
      ))}
    </div>
  );
};

/**
 * Table Loading State
 */
export const TableLoading: React.FC<{
  rows?: number;
  columns?: number;
  className?: string;
}> = ({
  rows = 5,
  columns = 4,
  className = ''
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }, (_, i) => (
          <Skeleton key={i} width="100%" height="1.25rem" />
        ))}
      </div>

      {/* Rows */}
      {Array.from({ length: rows }, (_, rowIndex) => (
        <div key={rowIndex} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }, (_, colIndex) => (
            <Skeleton key={colIndex} width="100%" height="1rem" />
          ))}
        </div>
      ))}
    </div>
  );
};