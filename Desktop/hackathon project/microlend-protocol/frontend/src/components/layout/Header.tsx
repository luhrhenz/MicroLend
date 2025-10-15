import React from 'react';
import { LoadingSpinner } from '../../LoadingSpinner';
import { LanguageSelector } from '../../LanguageSelector';
import { useNotifications } from '../../NotificationContext';
import { useI18n } from '../../i18n';
import type { PlatformStats, Network, WalletState } from '../types';

/**
 * Header component for MicroLend Protocol
 * Contains logo, navigation, wallet connection, and platform statistics
 */
interface HeaderProps {
  connected: boolean;
  address: string;
  isLoading: boolean;
  network: Network;
  stats: PlatformStats;
  onConnect: () => void;
  onDisconnect: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  connected,
  address,
  isLoading,
  network,
  stats,
  onConnect,
  onDisconnect
}) => {
  const { addNotification } = useNotifications();
  const { t } = useI18n();

  const debugWalletDetection = () => {
    console.log('=== WALLET DEBUG INFO ===');
    console.log('window.starknet exists:', !!window.starknet);
    console.log('Braavos extension installed:', !!document.querySelector('[data-extension-id="braavos"]'));
    console.log('ArgentX extension installed:', !!document.querySelector('[data-extension-id="argent"]'));
    console.log('Available wallet providers:', window.starknet ? 'StarkNet wallets detected' : 'No StarkNet wallets found');
    console.log('========================');
  };

  const handleConnect = () => {
    debugWalletDetection();
    onConnect();
  };

  const handleDisconnect = () => {
    onDisconnect();
    addNotification({
      type: 'info',
      title: 'Disconnected',
      message: 'Wallet disconnected successfully.'
    });
  };

  return (
    <header className="relative glass-card m-4 sm:m-6 mb-0 shadow-2xl border-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex flex-col lg:flex-row justify-between items-center space-y-3 lg:space-y-0">

          {/* Logo & Brand - Left Side */}
          <div className="flex items-center justify-center lg:justify-start">
            <div className="relative">
              <div className="text-3xl sm:text-4xl hover:animate-bounce transition-transform duration-1000">🌍</div>
              <div className="absolute -top-1 -right-1 w-2 h-2 sm:w-3 sm:h-3 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            <div className="ml-3 text-center lg:text-left">
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl sm:text-3xl font-bold gradient-text">MicroLend</h1>
                {network === 'testnet' && (
                  <span className="px-2 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300 text-xs font-semibold rounded-full border border-orange-200 dark:border-orange-800/30">
                    TESTNET
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-gray-600 font-medium">Decentralized Micro-Credit</p>
            </div>
          </div>

          {/* Controls - Right Side - Mobile Optimized */}
          <div className="flex items-center space-x-2">

            {/* Production Mode Indicator */}
            {connected && network === 'mainnet' && (
              <div className="relative group">
                <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300 text-xs font-semibold rounded-full border border-green-200 dark:border-green-800/30">
                  MAINNET
                </span>
                <div className="absolute bottom-full right-0 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  StarkNet Mainnet Active
                </div>
              </div>
            )}

            {/* Essential Controls - Mobile First */}
            <div className="flex items-center space-x-1">

              {/* Demo Controls - REMOVED for production */}

              {/* Settings - Compact */}
              <div className="flex items-center space-x-1">
                <LanguageSelector />
              </div>

              {/* Wallet Connection - Responsive */}
              {!connected ? (
                <button
                  onClick={handleConnect}
                  disabled={isLoading}
                  className="btn-primary flex items-center space-x-2 disabled:opacity-50 text-sm px-3 py-2"
                >
                  {isLoading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span className="hidden sm:inline">Connecting...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-base">🔗</span>
                      <span className="hidden sm:inline">Connect</span>
                    </>
                  )}
                </button>
              ) : (
                <div className="flex items-center space-x-2">
                  <div className="glass-card px-2 py-1 border border-green-200/50 dark:border-green-700/50">
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-xs font-mono text-gray-700 dark:text-gray-300 hidden sm:inline">
                        {address.slice(0, 6)}...{address.slice(-4)}
                      </span>
                      <span className="text-xs font-mono text-gray-700 dark:text-gray-300 sm:hidden">
                        {address.slice(0, 4)}...{address.slice(-3)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleDisconnect}
                    className="btn-secondary text-xs sm:text-sm px-2 py-1.5"
                  >
                    <span className="hidden sm:inline">Disconnect</span>
                    <span className="sm:hidden">×</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Platform Statistics Bar */}
        <div className="mt-4 p-3 bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-100/50 dark:border-blue-800/30">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="space-y-1">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalLoans.toLocaleString()}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Total Loans</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.totalVolume} ETH</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Volume</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.activeUsers}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Active Users</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.avgInterestRate}%</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Avg Rate</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};