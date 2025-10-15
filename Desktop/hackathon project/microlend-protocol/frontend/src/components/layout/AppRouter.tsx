import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import App from '../../App';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import type { TabType } from '../types';

/**
 * Application Router component for MicroLend Protocol
 * Handles client-side routing and navigation
 */
interface AppRouterProps {
  initialTab?: TabType;
}

export const AppRouter: React.FC<AppRouterProps> = ({ initialTab = 'borrow' }) => {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          {/* Main application route */}
          <Route path="/" element={<App initialTab={initialTab} />} />

          {/* Specific tab routes */}
          <Route path="/borrow" element={<App initialTab="borrow" />} />
          <Route path="/lend" element={<App initialTab="lend" />} />
          <Route path="/profile" element={<App initialTab="profile" />} />

          {/* Loan detail routes */}
          <Route path="/loans/:loanId" element={<App initialTab="borrow" />} />

          {/* User profile routes */}
          <Route path="/users/:address" element={<App initialTab="profile" />} />

          {/* Catch all route - redirect to main app */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
};

/**
 * Navigation hook for programmatic navigation
 */
export const useAppNavigation = () => {
  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    // Dispatch custom event to notify app of navigation
    window.dispatchEvent(new CustomEvent('app-navigation', { detail: { path } }));
  };

  const goToBorrow = () => navigate('/borrow');
  const goToLend = () => navigate('/lend');
  const goToProfile = () => navigate('/profile');
  const goToLoan = (loanId: string) => navigate(`/loans/${loanId}`);
  const goToUser = (address: string) => navigate(`/users/${address}`);
  const goHome = () => navigate('/');

  return {
    navigate,
    goToBorrow,
    goToLend,
    goToProfile,
    goToLoan,
    goToUser,
    goHome
  };
};

/**
 * Route-based tab detection utility
 */
export const getTabFromRoute = (pathname: string): TabType => {
  if (pathname.startsWith('/lend') || pathname.includes('/lend')) {
    return 'lend';
  }
  if (pathname.startsWith('/profile') || pathname.includes('/profile')) {
    return 'profile';
  }
  return 'borrow'; // default to borrow
};

/**
 * Generate loan URL
 */
export const generateLoanUrl = (loanId: string): string => {
  return `/loans/${loanId}`;
};

/**
 * Generate user profile URL
 */
export const generateUserUrl = (address: string): string => {
  return `/users/${address}`;
};

/**
 * Check if current route is active
 */
export const isRouteActive = (currentPath: string, targetPath: string): boolean => {
  return currentPath === targetPath || currentPath.startsWith(targetPath + '/');
};