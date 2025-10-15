import React from 'react';
import { useI18n } from '../../i18n';
import type { TabType } from '../types';

/**
 * Navigation component for MicroLend Protocol
 * Tab-based navigation between Borrow, Lend, and Profile sections
 */
interface NavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const { t } = useI18n();

  const tabs = [
    { id: 'borrow' as TabType, label: t('nav.borrow'), icon: '💰', color: 'from-blue-500 to-indigo-500' },
    { id: 'lend' as TabType, label: t('nav.lend'), icon: '🏦', color: 'from-emerald-500 to-green-500' },
    { id: 'profile' as TabType, label: t('nav.profile'), icon: '👤', color: 'from-purple-500 to-pink-500' }
  ];

  return (
    <div className="mb-12">
      <nav className="flex justify-center space-x-8 bg-white/60 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-white/20">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            data-tab={tab.id}
            className={`tab-button flex-1 py-4 px-6 rounded-xl font-semibold text-sm transition-all duration-300 ${
              activeTab === tab.id
                ? 'active text-white shadow-lg transform scale-105'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-white/10'
            }`}
            style={{
              background: activeTab === tab.id ? `linear-gradient(to right, ${tab.color.split(' ')[1]}, ${tab.color.split(' ')[3]})` : undefined
            }}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
};