import React, { useState } from 'react';
import { Validation } from '../utils/validation';
import { TokenEconomics } from '../utils/tokenEconomics';
import { useNotifications } from '../../NotificationContext';
import { useUserStats } from '../hooks/useUserStats';
import type { LoanFormData, Currency, LoanCategory, UserLevel } from '../types';

/**
 * Enhanced Loan Application Form with professional UX and real-time validation
 */
interface LoanApplicationFormProps {
  initialData?: Partial<LoanFormData>;
  userLevel: UserLevel;
  onSubmit: (formData: LoanFormData) => Promise<void>;
  isLoading?: boolean;
  className?: string;
}

export const LoanApplicationForm: React.FC<LoanApplicationFormProps> = ({
  initialData = {},
  userLevel,
  onSubmit,
  isLoading = false,
  className = ''
}) => {
  const [formData, setFormData] = useState<LoanFormData>({
    amount: '',
    interestRate: '',
    duration: '',
    selectedCurrency: 'ETH',
    category: 'equipment',
    purpose: '',
    ...initialData
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [preview, setPreview] = useState<{
    totalCost: number;
    platformFee: number;
    monthlyPayment: number;
  } | null>(null);

  const [suggestedRate, setSuggestedRate] = useState<number | null>(null);
  const [rateReason, setRateReason] = useState<string>('');

  const { addNotification } = useNotifications();

  // Get actual user stats for progress calculation
  const { userStats } = useUserStats(null); // We'll get the address from context or props

  /**
   * Calculate optimal interest rate based on loan parameters
   */
  const calculateOptimalRate = (amount: string, duration: string, category: string): number => {
    const principal = parseFloat(amount);
    const days = parseInt(duration);

    if (!principal || !days) return 10; // Default fallback

    // Base rate calculation
    let baseRate = 8; // Minimum viable rate

    // Adjust for loan amount (smaller loans need higher rates)
    if (principal < 0.05) baseRate += 4; // +4% for micro loans
    else if (principal < 0.1) baseRate += 2; // +2% for small loans
    else if (principal > 0.3) baseRate -= 1; // -1% for larger loans

    // Adjust for duration (longer loans can have lower rates)
    if (days < 15) baseRate += 3; // +3% for short duration
    else if (days > 60) baseRate -= 1; // -1% for long duration

    // Adjust for category risk
    const categoryRisk = {
      equipment: 0,    // Low risk
      skills: 1,       // Medium risk
      emergency: 2     // High risk
    };

    baseRate += categoryRisk[category as keyof typeof categoryRisk] || 0;

    // Adjust for user reputation (if available)
    if (userStats.creditScore > 800) baseRate -= 1; // Good credit gets discount
    else if (userStats.creditScore < 600) baseRate += 2; // Poor credit pays premium

    // Ensure rate is within bounds
    return Math.max(1, Math.min(20, baseRate));
  };

  /**
   * Handle input changes with real-time validation
   */
  const handleInputChange = (field: keyof LoanFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // Calculate preview when relevant fields change
    if (['amount', 'interestRate', 'duration'].includes(field)) {
      calculatePreview();
    }

    // Calculate suggested rate when amount or duration changes
    if (['amount', 'duration', 'category'].includes(field)) {
      const optimalRate = calculateOptimalRate(
        field === 'amount' ? value : formData.amount,
        field === 'duration' ? value : formData.duration,
        field === 'category' ? value : formData.category
      );

      setSuggestedRate(optimalRate);

      // Generate explanation
      let reason = `Calculated optimal rate: ${optimalRate}%`;
      if (parseFloat(formData.amount || value) < 0.05) {
        reason += ' (micro loan = higher rate)';
      }
      if (parseInt(formData.duration || value) < 15) {
        reason += ' (short duration = higher rate)';
      }
      if (userStats.creditScore > 800) {
        reason += ' (good credit = rate discount)';
      }

      setRateReason(reason);
    }
  };

  /**
   * Handle input blur for validation
   */
  const handleInputBlur = (field: keyof LoanFormData) => {
    setTouched(prev => ({ ...prev, [field]: true }));

    // Validate field
    let validation;
    switch (field) {
      case 'amount':
        validation = Validation.validateLoanAmount(formData.amount, formData.selectedCurrency);
        break;
      case 'interestRate':
        validation = Validation.validateInterestRate(formData.interestRate);
        break;
      case 'duration':
        validation = Validation.validateDuration(formData.duration);
        break;
      case 'purpose':
        validation = Validation.validatePurpose(formData.purpose);
        break;
      default:
        return;
    }

    if (!validation.isValid) {
      setErrors(prev => ({ ...prev, [field]: validation.errors[0] }));
    }
  };

  /**
   * Calculate loan preview
   */
  const calculatePreview = () => {
    const amount = parseFloat(formData.amount);
    const rate = parseFloat(formData.interestRate);
    const duration = parseInt(formData.duration);

    if (amount && rate && duration) {
      const platformFee = TokenEconomics.calculatePlatformFee(amount);
      const totalCost = TokenEconomics.calculateTotalRepayment(amount, rate, duration);
      const monthlyPayment = totalCost / (duration / 30); // Approximate monthly payment

      setPreview({
        totalCost,
        platformFee,
        monthlyPayment
      });
    } else {
      setPreview(null);
    }
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      amount: true,
      interestRate: true,
      duration: true,
      purpose: true
    });

    // Validate all fields
    const amountValidation = Validation.validateLoanAmount(formData.amount, formData.selectedCurrency);
    const rateValidation = Validation.validateInterestRate(formData.interestRate);
    const durationValidation = Validation.validateDuration(formData.duration);
    const purposeValidation = Validation.validatePurpose(formData.purpose);

    const allErrors = {
      ...(amountValidation.isValid ? {} : { amount: amountValidation.errors[0] }),
      ...(rateValidation.isValid ? {} : { interestRate: rateValidation.errors[0] }),
      ...(durationValidation.isValid ? {} : { duration: durationValidation.errors[0] }),
      ...(purposeValidation.isValid ? {} : { purpose: purposeValidation.errors[0] })
    };

    setErrors(allErrors);

    if (Object.keys(allErrors).length > 0) {
      addNotification({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fix the errors below and try again.'
      });
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  /**
   * Get field error state
   */
  const getFieldState = (field: keyof LoanFormData) => {
    return {
      hasError: touched[field] && errors[field],
      errorMessage: errors[field]
    };
  };

  const loanCategories: Array<{
    id: LoanCategory;
    name: string;
    icon: string;
    description: string;
    risk: 'low' | 'medium' | 'high';
  }> = [
    {
      id: 'equipment',
      name: 'Equipment Financing',
      icon: '💻',
      description: 'Laptops, phones, tools for work',
      risk: 'low'
    },
    {
      id: 'skills',
      name: 'Skill Development',
      icon: '📚',
      description: 'Courses, certifications, training',
      risk: 'medium'
    },
    {
      id: 'emergency',
      name: 'Emergency Funds',
      icon: '🚨',
      description: 'Urgent needs, unexpected expenses',
      risk: 'high'
    }
  ];

  return (
    <div className={`space-y-8 ${className}`}>
      {/* User Level Progress */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-2xl border border-blue-200/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Your Progress</h3>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            userLevel === 'new' ? 'bg-green-100 text-green-800' :
            userLevel === 'beginner' ? 'bg-blue-100 text-blue-800' :
            userLevel === 'experienced' ? 'bg-purple-100 text-purple-800' :
            'bg-amber-100 text-amber-800'
          }`}>
            {userLevel.toUpperCase()} LEVEL
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Level Progress</span>
            <span className="font-semibold">{userStats.successfulLoans}/5 loans</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-400 via-purple-500 to-amber-500 h-full rounded-full transition-all duration-1000 ease-out relative"
              style={{ width: `${Math.min(100, (userStats.successfulLoans / 5) * 100)}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse" />
            </div>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {userStats.successfulLoans >= 5
              ? '🎉 Congratulations! You\'ve reached Expert level!'
              : `Complete ${5 - userStats.successfulLoans} more successful ${userStats.successfulLoans === 4 ? 'loan' : 'loans'} to reach Expert level!`
            }
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Loan Category Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Loan Purpose *
          </label>
          <div className="grid grid-cols-1 gap-3">
            {loanCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => handleInputChange('category', category.id)}
                className={`
                  p-4 rounded-xl border-2 transition-all duration-200 text-left group
                  ${formData.category === category.id
                    ? 'border-blue-300 bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-200 dark:ring-blue-800'
                    : 'border-gray-200 bg-white dark:bg-gray-800 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }
                `}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl group-hover:scale-110 transition-transform">
                    {category.icon}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {category.name}
                      </p>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        category.risk === 'low' ? 'bg-green-100 text-green-800' :
                        category.risk === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {category.risk.toUpperCase()} RISK
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {category.description}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Purpose Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Describe Your Purpose *
          </label>
          <textarea
            className={`
              input-field resize-none transition-all duration-200
              ${getFieldState('purpose').hasError ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : ''}
            `}
            rows={4}
            placeholder="e.g., I need a new laptop for freelance graphic design work..."
            value={formData.purpose}
            onChange={(e) => handleInputChange('purpose', e.target.value)}
            onBlur={() => handleInputBlur('purpose')}
          />
          {getFieldState('purpose').hasError && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center">
              <span className="mr-1">⚠️</span>
              {getFieldState('purpose').errorMessage}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Help lenders understand exactly how you'll use the funds
          </p>
        </div>

        {/* Currency Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Currency
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(['ETH', 'USDC', 'USDT', 'DAI'] as Currency[]).map((currency) => (
              <button
                key={currency}
                type="button"
                onClick={() => handleInputChange('selectedCurrency', currency)}
                className={`
                  py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200
                  ${formData.selectedCurrency === currency
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg transform scale-105'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300'
                  }
                `}
              >
                {currency}
              </button>
            ))}
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Loan Amount *
          </label>
          <div className="relative">
            <input
              type="number"
              min="0.001"
              max={formData.selectedCurrency === 'ETH' ? 0.5 : 1000}
              step={formData.selectedCurrency === 'ETH' ? 0.001 : 1}
              className={`
                input-field text-lg pr-16 transition-all duration-200
                ${getFieldState('amount').hasError ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : ''}
              `}
              placeholder={formData.selectedCurrency === 'ETH' ? "0.1" : "100"}
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              onBlur={() => handleInputBlur('amount')}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm font-semibold text-gray-500">
              {formData.selectedCurrency}
            </div>
          </div>

          {getFieldState('amount').hasError && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center">
              <span className="mr-1">⚠️</span>
              {getFieldState('amount').errorMessage}
            </p>
          )}

          <div className="flex justify-between items-center mt-2">
            <p className="text-xs text-gray-500">
              Min: {formData.selectedCurrency === 'ETH' ? '0.001 ETH' : '$10'}, Max: {formData.selectedCurrency === 'ETH' ? '0.5 ETH' : '$1,000'}
            </p>
            <p className="text-xs text-blue-600 font-semibold">
              ≈ $265 USD
            </p>
          </div>
        </div>

        {/* Interest Rate and Duration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Interest Rate (%) *
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="20"
                className={`
                  input-field text-lg transition-all duration-200 pr-20
                  ${getFieldState('interestRate').hasError ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : ''}
                `}
                placeholder="8"
                value={formData.interestRate}
                onChange={(e) => handleInputChange('interestRate', e.target.value)}
                onBlur={() => handleInputBlur('interestRate')}
              />

              {/* Smart Rate Suggestion */}
              {suggestedRate && formData.amount && formData.duration && (
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                  <button
                    type="button"
                    onClick={() => {
                      handleInputChange('interestRate', suggestedRate.toString());
                      addNotification({
                        type: 'info',
                        title: 'Smart Rate Applied',
                        message: `Applied ${suggestedRate}% rate for optimal funding success!`
                      });
                    }}
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white px-2 py-1 rounded-lg text-xs font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                    title={rateReason}
                  >
                    {suggestedRate}%
                  </button>
                </div>
              )}
            </div>

            {getFieldState('interestRate').hasError && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center">
                <span className="mr-1">⚠️</span>
                {getFieldState('interestRate').errorMessage}
              </p>
            )}

            {/* Smart Rate Explanation */}
            {suggestedRate && (
              <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-blue-600 dark:text-blue-400">💡</span>
                    <span className="text-sm font-semibold text-blue-800 dark:text-blue-300">
                      Recommended Rate: {suggestedRate}%
                    </span>
                  </div>
                  <button
                    onClick={() => handleInputChange('interestRate', suggestedRate.toString())}
                    className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded transition-colors duration-200"
                  >
                    Apply
                  </button>
                </div>
                <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
                  {rateReason}
                </p>
              </div>
            )}

            <p className="text-xs text-gray-500 mt-1">Competitive rates from 1-20%</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Duration (Days) *
            </label>
            <input
              type="number"
              min="1"
              max="365"
              className={`
                input-field text-lg transition-all duration-200
                ${getFieldState('duration').hasError ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : ''}
              `}
              placeholder="30"
              value={formData.duration}
              onChange={(e) => handleInputChange('duration', e.target.value)}
              onBlur={() => handleInputBlur('duration')}
            />
            {getFieldState('duration').hasError && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center">
                <span className="mr-1">⚠️</span>
                {getFieldState('duration').errorMessage}
              </p>
            )}
            <p className="text-xs text-gray-500 mt-1">Flexible terms from 1-365 days</p>
          </div>
        </div>

        {/* Loan Preview */}
        {preview && (
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 p-6 rounded-2xl border border-emerald-200/50">
            <h4 className="font-semibold text-emerald-800 dark:text-emerald-300 mb-4 flex items-center">
              <span className="mr-2">📊</span>
              Loan Preview
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">Platform Fee</p>
                <p className="text-lg font-bold text-emerald-600">
                  {preview.platformFee.toFixed(4)} {formData.selectedCurrency}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">Monthly Payment</p>
                <p className="text-lg font-bold text-blue-600">
                  {preview.monthlyPayment.toFixed(2)} {formData.selectedCurrency}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Cost</p>
                <p className="text-lg font-bold text-purple-600">
                  {preview.totalCost.toFixed(4)} {formData.selectedCurrency}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full btn-primary text-lg py-4 flex items-center justify-center space-x-2 group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="group-hover:scale-110 transition-transform">
            {isLoading ? '⏳' : '🚀'}
          </span>
          <span>
            {isLoading ? 'Submitting Application...' : 'Apply for Loan'}
          </span>
        </button>
      </form>
    </div>
  );
};