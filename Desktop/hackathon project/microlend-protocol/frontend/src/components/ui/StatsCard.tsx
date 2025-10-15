import React, { useEffect, useState } from 'react';

/**
 * Enhanced Statistics Card component with animated counters and beautiful design
 */
interface StatItem {
  label: string;
  value: string | number;
  prefix?: string;
  suffix?: string;
  icon?: string;
  color?: string;
  description?: string;
}

interface StatsCardProps {
  title: string;
  stats: StatItem[];
  className?: string;
  animated?: boolean;
  layout?: 'grid' | 'list';
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  stats,
  className = '',
  animated = true,
  layout = 'grid'
}) => {
  const [animatedValues, setAnimatedValues] = useState<Record<number, number>>({});
  const [isVisible, setIsVisible] = useState(false);

  // Intersection Observer for animation trigger
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    const element = document.getElementById(`stats-card-${title.replace(/\s+/g, '-').toLowerCase()}`);
    if (element) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [title]);

  // Animate numbers when component becomes visible
  useEffect(() => {
    if (isVisible && animated) {
      stats.forEach((stat, index) => {
        const numericValue = typeof stat.value === 'number' ? stat.value : parseFloat(stat.value.toString().replace(/,/g, ''));
        if (!isNaN(numericValue)) {
          let current = 0;
          const increment = numericValue / 60; // Animate over ~1 second at 60fps
          const timer = setInterval(() => {
            current += increment;
            if (current >= numericValue) {
              current = numericValue;
              clearInterval(timer);
            }
            setAnimatedValues(prev => ({ ...prev, [index]: current }));
          }, 16);

          return () => clearInterval(timer);
        }
      });
    }
  }, [isVisible, animated, stats]);

  const getStatColor = (color?: string) => {
    const colors = {
      blue: 'from-blue-500 to-indigo-500',
      emerald: 'from-emerald-500 to-green-500',
      purple: 'from-purple-500 to-pink-500',
      amber: 'from-amber-500 to-orange-500',
      red: 'from-red-500 to-rose-500',
      cyan: 'from-cyan-500 to-blue-500',
      gray: 'from-gray-500 to-slate-500'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const formatValue = (stat: StatItem, animatedValue?: number) => {
    const displayValue = animated && animatedValue !== undefined ? animatedValue : stat.value;

    if (typeof displayValue === 'number') {
      if (stat.label.toLowerCase().includes('loans') || stat.label.toLowerCase().includes('users')) {
        return Math.floor(displayValue).toLocaleString();
      }
      return displayValue.toLocaleString(undefined, {
        minimumFractionDigits: displayValue % 1 === 0 ? 0 : 1,
        maximumFractionDigits: 2
      });
    }
    return displayValue;
  };

  if (layout === 'list') {
    return (
      <div className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 p-6 ${className}`}>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{title}</h3>
        <div className="space-y-4">
          {stats.map((stat, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
              <div className="flex items-center space-x-3">
                {stat.icon && (
                  <span className="text-2xl">{stat.icon}</span>
                )}
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {stat.prefix}{formatValue(stat, animatedValues[index])}{stat.suffix}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
                </div>
              </div>
              {stat.description && (
                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-32 text-right">
                  {stat.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      id={`stats-card-${title.replace(/\s+/g, '-').toLowerCase()}`}
      className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 p-6 ${className}`}
    >
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 text-center">{title}</h3>

      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="group relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100/50 dark:from-gray-700/50 dark:to-gray-600/50 rounded-xl p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
          >
            {/* Animated background gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${getStatColor(stat.color)} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

            <div className="relative">
              {/* Icon */}
              {stat.icon && (
                <div className="mb-3">
                  <span className="text-3xl group-hover:scale-110 transition-transform duration-300">
                    {stat.icon}
                  </span>
                </div>
              )}

              {/* Value */}
              <div className="mb-2">
                <p className={`text-2xl font-bold bg-gradient-to-r ${getStatColor(stat.color)} bg-clip-text text-transparent`}>
                  {stat.prefix}
                  {formatValue(stat, animatedValues[index])}
                  {stat.suffix}
                </p>
              </div>

              {/* Label */}
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                {stat.label}
              </p>

              {/* Description */}
              {stat.description && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {stat.description}
                </p>
              )}

              {/* Animated progress bar for certain stats */}
              {stat.label.toLowerCase().includes('progress') && (
                <div className="mt-3">
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`bg-gradient-to-r ${getStatColor(stat.color)} h-full rounded-full transition-all duration-1000 ease-out`}
                      style={{
                        width: isVisible ? `${Math.min(100, animatedValues[index] || 0)}%` : '0%'
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Platform Statistics Component
 */
interface PlatformStatsCardProps {
  totalLoans: number;
  totalVolume: number;
  activeUsers: number;
  avgInterestRate: number;
  network: 'mainnet' | 'testnet';
  className?: string;
}

export const PlatformStatsCard: React.FC<PlatformStatsCardProps> = ({
  totalLoans,
  totalVolume,
  activeUsers,
  avgInterestRate,
  network,
  className = ''
}) => {
  const stats: StatItem[] = [
    {
      label: 'Total Loans',
      value: totalLoans,
      icon: '📋',
      color: 'blue',
      description: 'All time loans'
    },
    {
      label: 'Volume',
      value: totalVolume,
      suffix: ' ETH',
      icon: '💰',
      color: 'emerald',
      description: 'Total value lent'
    },
    {
      label: 'Active Users',
      value: activeUsers,
      icon: '👥',
      color: 'purple',
      description: 'Currently active'
    },
    {
      label: 'Avg Rate',
      value: avgInterestRate,
      suffix: '%',
      icon: '📈',
      color: 'amber',
      description: 'Average interest'
    }
  ];

  return (
    <StatsCard
      title={`MicroLend ${network === 'mainnet' ? 'Mainnet' : 'Testnet'} Statistics`}
      stats={stats}
      className={className}
      animated={true}
      layout="grid"
    />
  );
};

/**
 * User Statistics Component
 */
interface UserStatsCardProps {
  totalBorrowed: string;
  totalLent: string;
  activeLoans: number;
  creditScore: number;
  successfulLoans: number;
  totalEarned: string;
  className?: string;
}

export const UserStatsCard: React.FC<UserStatsCardProps> = ({
  totalBorrowed,
  totalLent,
  activeLoans,
  creditScore,
  successfulLoans,
  totalEarned,
  className = ''
}) => {
  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return 'emerald';
    if (score >= 700) return 'blue';
    if (score >= 650) return 'amber';
    return 'red';
  };

  const stats: StatItem[] = [
    {
      label: 'Active Loans',
      value: activeLoans,
      icon: '🔄',
      color: 'blue',
      description: 'Currently active'
    },
    {
      label: 'Total Borrowed',
      value: totalBorrowed,
      suffix: ' ETH',
      icon: '📥',
      color: 'purple',
      description: 'Lifetime borrowed'
    },
    {
      label: 'Total Lent',
      value: totalLent,
      suffix: ' ETH',
      icon: '📤',
      color: 'emerald',
      description: 'Lifetime lent'
    },
    {
      label: 'Total Earned',
      value: totalEarned,
      suffix: ' ETH',
      icon: '💎',
      color: 'amber',
      description: 'Interest earned'
    },
    {
      label: 'Credit Score',
      value: creditScore,
      icon: '⭐',
      color: getCreditScoreColor(creditScore),
      description: 'Community rating'
    },
    {
      label: 'Successful Loans',
      value: successfulLoans,
      icon: '✅',
      color: 'green',
      description: 'Completed loans'
    }
  ];

  return (
    <StatsCard
      title="Your Statistics"
      stats={stats}
      className={className}
      animated={true}
      layout="list"
    />
  );
};