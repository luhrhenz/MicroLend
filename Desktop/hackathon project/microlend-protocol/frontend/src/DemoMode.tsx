import React, { useState } from 'react';
import { useNotifications } from './NotificationContext';

interface DemoModeProps {
  isVisible: boolean;
  onClose: () => void;
}

export const DemoMode: React.FC<DemoModeProps> = ({ isVisible, onClose }) => {
  const { addNotification } = useNotifications();
  const [currentStep, setCurrentStep] = useState(0);

  const demoSteps = [
    {
      title: "Welcome to MicroLend Protocol! 🎉",
      message: "Experience decentralized micro-lending on StarkNet. This demo will guide you through our key features.",
      action: "Next"
    },
    {
      title: "💰 Apply for Micro-Loans",
      message: "Borrow 0.001 - 0.5 ETH with competitive interest rates. Community trust determines your creditworthiness.",
      action: "Show Me"
    },
    {
      title: "🏦 Fund Loans & Earn Interest",
      message: "Lend your ETH to community members and earn attractive returns while helping others achieve their goals.",
      action: "Continue"
    },
    {
      title: "👥 Community Credit Scoring",
      message: "Build your reputation through community endorsements. Higher trust scores unlock better loan terms.",
      action: "Try Demo"
    },
    {
      title: "🎯 Ready to Explore!",
      message: "Switch between Borrow, Lend, and Profile tabs to see all features. Toggle themes and enjoy the experience!",
      action: "Start Exploring"
    }
  ];

  const handleNext = () => {
    if (currentStep < demoSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    onClose();
    setCurrentStep(0);
    addNotification({
      type: 'success',
      title: 'Demo Completed!',
      message: 'Enjoy exploring MicroLend Protocol. Toggle between light and dark themes using the button in the header!'
    });
  };

  const handleAction = () => {
    switch (currentStep) {
      case 1: // Show borrowing section
        const borrowTab = document.querySelector('[data-tab="borrow"]') as HTMLButtonElement;
        borrowTab?.click();
        break;
      case 2: // Show lending section
        const lendTab = document.querySelector('[data-tab="lend"]') as HTMLButtonElement;
        lendTab?.click();
        break;
      case 3: // Show profile section
        const profileTab = document.querySelector('[data-tab="profile"]') as HTMLButtonElement;
        profileTab?.click();
        break;
    }
    handleNext();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-6 bg-black/30 backdrop-blur-sm">
      <div className="relative max-w-md w-full mt-20 mr-6">
        {/* Demo Card */}
        <div className="glass-card p-8 text-center relative overflow-hidden shadow-2xl border-2 border-white/20">
          {/* Animated background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-indigo-500/5 rounded-2xl"></div>

          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-all duration-200 rounded-full hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Progress indicator */}
          <div className="mb-8">
            <div className="flex justify-center space-x-2 mb-3">
              {demoSteps.map((_, index) => (
                <div
                  key={index}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index <= currentStep
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-500 shadow-lg scale-110'
                      : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Step {currentStep + 1} of {demoSteps.length}
            </p>
          </div>

          {/* Content */}
          <div className="mb-8 relative z-10">
            <div className="text-5xl mb-6 animate-bounce">
              {currentStep === 0 && "🚀"}
              {currentStep === 1 && "💰"}
              {currentStep === 2 && "🏦"}
              {currentStep === 3 && "👥"}
              {currentStep === 4 && "✨"}
            </div>
            <h3 className="text-2xl font-bold gradient-text mb-4 leading-tight">
              {demoSteps[currentStep].title}
            </h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm max-w-xs mx-auto">
              {demoSteps[currentStep].message}
            </p>
          </div>

          {/* Action button */}
          <button
            onClick={handleAction}
            className="btn-primary w-full py-4 text-lg font-semibold relative z-10 group"
          >
            <span className="group-hover:scale-105 transition-transform duration-200">
              {demoSteps[currentStep].action}
            </span>
          </button>

          {/* Demo badge */}
          <div className="absolute -top-4 -right-4">
            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 text-white shadow-xl border-2 border-white/20">
              🎬 DEMO
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};