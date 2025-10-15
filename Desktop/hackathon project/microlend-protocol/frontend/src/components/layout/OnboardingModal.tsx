import React from 'react';
import type { Network } from '../types';

/**
 * Onboarding Modal component for MicroLend Protocol
 * Welcome modal shown to new users after wallet connection
 */
interface OnboardingModalProps {
  isVisible: boolean;
  network: Network;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isVisible,
  network,
  onClose
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-card max-w-2xl w-full p-8 text-center">
        <div className="text-6xl mb-6">🎉</div>
        <h2 className="text-3xl font-bold gradient-text mb-4">Welcome to MicroLend!</h2>
        <p className="text-lg text-gray-600 mb-8">
          You're now connected to {network === 'testnet' ? 'StarkNet Testnet' : 'StarkNet Mainnet'}.
          Here's how to get started:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="text-center">
            <div className="text-4xl mb-3">💰</div>
            <h3 className="font-bold text-lg mb-2">Borrow</h3>
            <p className="text-sm text-gray-600">Apply for micro-loans for equipment, skills, or emergencies</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">🏦</div>
            <h3 className="font-bold text-lg mb-2">Lend</h3>
            <p className="text-sm text-gray-600">Fund loans and earn competitive interest rates</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">👤</div>
            <h3 className="font-bold text-lg mb-2">Profile</h3>
            <p className="text-sm text-gray-600">Track your reputation and lending history</p>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl mb-6">
          <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">💡 Pro Tips:</h4>
          <ul className="text-sm text-blue-700 dark:text-blue-400 text-left space-y-1">
            <li>• Start with small amounts to build your reputation</li>
            <li>• Complete loans on time to improve your credit score</li>
            <li>• Use Testnet to learn without financial risk</li>
          </ul>
        </div>

        <button
          onClick={onClose}
          className="btn-primary px-8 py-3 text-lg"
        >
          Let's Get Started! 🚀
        </button>
      </div>
    </div>
  );
};