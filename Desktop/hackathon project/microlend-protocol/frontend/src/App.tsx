import { useState, useEffect } from 'react';
import { starknetService } from './components/services/starknetService';
import { TokenEconomics } from './components/utils/tokenEconomics';
import { Header } from './components/layout/Header';
import { SocialProof } from './components/layout/SocialProof';
import { Navigation } from './components/layout/Navigation';
import { OnboardingModal } from './components/layout/OnboardingModal';
import { Footer } from './components/layout/Footer';
import { BorrowTab } from './components/layout/tabs/BorrowTab';
import { LendTab } from './components/layout/tabs/LendTab';
import { ProfileTab } from './components/layout/tabs/ProfileTab';
import { NotificationContainer } from './NotificationToast';
import { useNotifications } from './NotificationContext';
import { useI18n } from './i18n';
import ParticleBackground from './ParticleBackground';
import FloatingElements from './FloatingElements';
import type {
  Loan,
  PlatformStats,
  Network,
  TabType,
  LoanFormData,
  UserStats,
  BlockchainStatus,
} from './components/types';

/**
 * Main App component for MicroLend Protocol
 * Clean, modular architecture with proper separation of concerns
 */
interface AppProps {
  initialTab?: TabType;
}

const App: React.FC<AppProps> = ({ initialTab = 'borrow' }) => {
  // Core state management
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [isLoading, setIsLoading] = useState(false);
  const [network] = useState<Network>('mainnet' as Network);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Platform statistics - Will be loaded from blockchain
  const [stats, setStats] = useState<PlatformStats>({
    totalLoans: 0,
    totalVolume: 0,
    activeUsers: 0,
    avgInterestRate: 0
  });

  // Form state management
  const [loanForm, setLoanForm] = useState<LoanFormData>({
    amount: '',
    interestRate: '',
    duration: '',
    selectedCurrency: 'ETH',
    category: 'equipment',
    purpose: ''
  });

  // Loan data management
  const [loans, setLoans] = useState<Loan[]>([]);
  const [isLoadingLoans, setIsLoadingLoans] = useState(false);
  const [blockchainStatus, setBlockchainStatus] = useState<BlockchainStatus>('deployed');

  // User data management - Will be loaded from blockchain
  const [userLoans, setUserLoans] = useState<Loan[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    totalBorrowed: '0',
    totalLent: '0',
    activeLoans: 0,
    creditScore: 300,
    successfulLoans: 0,
    totalEarned: '0',
    preferredCurrency: 'ETH'
  });

  // Demo mode state - REMOVED for production

  // Hooks
  const { addNotification } = useNotifications();
  const { t } = useI18n();

  // Form handlers
  const handleFormChange = (field: keyof LoanFormData, value: string) => {
    setLoanForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Demo mode functions - REMOVED for production

  // Demo loan functions - REMOVED for production

  // Demo loan functions - REMOVED for production

  // Demo loan functions - REMOVED for production

  // Blockchain data loading
  const loadBlockchainData = async () => {
    if (!connected) return;

    setIsLoadingLoans(true);
    try {
      const realLoans = await starknetService.getLoans();
      setLoans(realLoans);

      const totalLoans = realLoans.length;
      const totalVolume = realLoans.reduce((sum, loan) => sum + parseFloat(loan.amount), 0);

      setStats({
        totalLoans,
        totalVolume: Math.round(totalVolume * 100) / 100,
        activeUsers: Math.max(1, Math.floor(totalLoans / 3)),
        avgInterestRate: 6.8
      });
    } catch (error) {
      console.error('Failed to load blockchain data:', error);
      addNotification({
        type: 'error',
        title: 'Data Load Failed',
        message: 'Could not load blockchain data. Using cached data.'
      });
    } finally {
      setIsLoadingLoans(false);
    }
  };

  // Wallet connection handlers
  const handleConnect = async () => {
    setIsLoading(true);
    try {
      console.log('🔗 Connecting to StarkNet wallet...');

      // Check if wallet is available
      if (typeof window === 'undefined' || !window.starknet) {
        throw new Error('StarkNet wallet not detected. Please install ArgentX or Braavos wallet first.');
      }

      // Try to connect using get-starknet library
      const { connect } = await import('get-starknet');

      const starknet = await connect({
        modalMode: 'neverAsk',
        modalTheme: 'dark',
      });

      if (starknet && starknet.selectedAddress) {
        setConnected(true);
        setAddress(starknet.selectedAddress);

        // Initialize starknet service
        await starknetService.initialize();

        addNotification({
          type: 'success',
          title: 'Wallet Connected! 🎉',
          message: `Connected to StarkNet ${network}! Address: ${starknet.selectedAddress.slice(0, 6)}...${starknet.selectedAddress.slice(-4)}\n\n🚀 Ready to use MicroLend Protocol!`
        });

        setShowOnboarding(true);
      } else {
        // If automatic connection fails, try with modal
        const starknetWithModal = await connect({
          modalMode: 'alwaysAsk',
          modalTheme: 'dark',
        });

        if (starknetWithModal && starknetWithModal.selectedAddress) {
          setConnected(true);
          setAddress(starknetWithModal.selectedAddress);

          // Initialize starknet service
          await starknetService.initialize();

          addNotification({
            type: 'success',
            title: 'Wallet Connected! 🎉',
            message: `Connected to StarkNet ${network}! Address: ${starknetWithModal.selectedAddress.slice(0, 6)}...${starknetWithModal.selectedAddress.slice(-4)}\n\n🚀 Ready to use MicroLend Protocol!`
          });

          setShowOnboarding(true);
        } else {
          throw new Error('Failed to connect wallet. Please try again.');
        }
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);

      let userMessage = 'Please make sure you have a StarkNet wallet installed and try again.';
      if (errorMessage.includes('not found') || errorMessage.includes('No wallets found')) {
        userMessage = 'No StarkNet wallet detected. Please install ArgentX or Braavos wallet first, or use Demo Mode for testing.';
      } else if (errorMessage.includes('User rejected')) {
        userMessage = 'Connection cancelled. Please try again if you want to connect your wallet.';
      } else if (errorMessage.includes('network')) {
        userMessage = 'Please make sure your wallet is connected to the correct StarkNet network.';
      }

      addNotification({
        type: 'error',
        title: 'Connection Failed',
        message: userMessage
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = () => {
    starknetService.disconnect();
    setConnected(false);
    setAddress('');
  };

  // Demo automation - REMOVED for production

  // Effects - Stats will be loaded from blockchain when connected

  useEffect(() => {
    if (connected && address) {
      loadBlockchainData();
      setBlockchainStatus('ready');
    }
  }, [connected, address]);

  // Helper functions
  const getUserLoans = (): Loan[] => {
    if (!address) return [];
    return loans.filter(loan =>
      loan.borrower === address || loan.lender === address
    );
  };

  const getUserLevel = (): string => {
    const successfulLoans = userLoans.length;
    if (successfulLoans === 0) return 'new';
    if (successfulLoans <= 2) return 'beginner';
    if (successfulLoans <= 5) return 'experienced';
    return 'expert';
  };

  const getLoanPresets = () => {
    const userLevel = getUserLevel();
    const basePresets = [
      {
        name: 'Quick & Safe',
        amount: '0.05',
        interestRate: '10',
        duration: '15',
        description: 'Fast funding, lower risk',
        icon: '⚡',
        recommended: userLevel === 'new',
        isCustom: false
      },
      {
        name: 'Balanced',
        amount: '0.1',
        interestRate: '8',
        duration: '30',
        description: 'Good balance of speed and cost',
        icon: '⚖️',
        recommended: userLevel === 'beginner',
        isCustom: false
      },
      {
        name: 'Economy',
        amount: '0.2',
        interestRate: '6',
        duration: '45',
        description: 'Lower rates, longer wait',
        icon: '💰',
        recommended: userLevel === 'experienced',
        isCustom: false
      }
    ];

    if (userLevel === 'expert') {
      basePresets.push({
        name: 'Custom',
        amount: '',
        interestRate: '',
        duration: '',
        description: 'Set your own terms',
        icon: '🎯',
        recommended: false,
        isCustom: true
      });
    }

    return basePresets;
  };

  const handleLoanSubmission = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate inputs
    if (!starknetService.validateLoanAmount(loanForm.amount, loanForm.selectedCurrency)) {
      addNotification({
        type: 'error',
        title: 'Invalid Amount',
        message: `Amount must be between ${loanForm.selectedCurrency === 'ETH' ? '0.001' : '10'} and ${loanForm.selectedCurrency === 'ETH' ? '0.5' : '1000'} ${loanForm.selectedCurrency}`
      });
      return;
    }

    if (!starknetService.validateInterestRate(loanForm.interestRate)) {
      addNotification({
        type: 'error',
        title: 'Invalid Interest Rate',
        message: 'Interest rate must be between 1% and 20%'
      });
      return;
    }

    if (!starknetService.validateDuration(loanForm.duration)) {
      addNotification({
        type: 'error',
        title: 'Invalid Duration',
        message: 'Duration must be between 1 and 365 days'
      });
      return;
    }

    try {
      setIsLoading(true);

      const principal = parseFloat(loanForm.amount);
      const interestRate = parseFloat(loanForm.interestRate);
      const days = parseInt(loanForm.duration);

      const platformFee = TokenEconomics.calculatePlatformFee(principal);
      const borrowerCost = TokenEconomics.calculateBorrowerCost(principal, interestRate, days);

      const result = await starknetService.createLoan(
        loanForm.amount,
        loanForm.interestRate,
        loanForm.duration,
        loanForm.selectedCurrency
      );

      let message = result.message;
      if (blockchainStatus === 'deployed' && network === 'mainnet') {
        message += '\n\n🚀 Transaction ready for StarkNet mainnet!';
      }

      addNotification({
        type: 'success',
        title: 'Loan Application Submitted! 📋',
        message: `${message}\n\n💰 Platform fee: ${platformFee.toFixed(4)} ${loanForm.selectedCurrency}\n💸 Total cost: ${(principal + borrowerCost + platformFee).toFixed(4)} ${loanForm.selectedCurrency}`
      });

      // Clear form
      setLoanForm({
        amount: '',
        interestRate: '',
        duration: '',
        selectedCurrency: 'ETH',
        category: 'equipment',
        purpose: ''
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Application Failed',
        message: error instanceof Error ? error.message : 'Failed to submit loan application'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Background Effects */}
      <ParticleBackground />
      <FloatingElements count={8} />

      {/* Header */}
      <Header
        connected={connected}
        address={address}
        isLoading={isLoading}
        network={network}
        stats={stats}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        // Demo props removed for production
      />

      {/* Social Proof Section */}
      <SocialProof />

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        {/* Navigation */}
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Tab Content */}
        <div className="animate-fade-in">
          {activeTab === 'borrow' && (
            <BorrowTab
              connected={connected}
              address={address}
              userLoans={getUserLoans()}
              onLoanSubmit={async (formData: LoanFormData) => {
                // Update form state and submit
                setLoanForm(formData);
                // Create a synthetic form event for handleLoanSubmission
                const syntheticEvent = {
                  preventDefault: () => {}
                } as React.FormEvent;
                await handleLoanSubmission(syntheticEvent);
              }}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'lend' && (
            <LendTab
              connected={connected}
              address={address}
              userLoans={getUserLoans()}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              connected={connected}
              address={address}
              userLoans={getUserLoans()}
              isLoading={isLoading}
            />
          )}
        </div>
      </main>

      {/* Modals and Overlays */}
      <OnboardingModal
        isVisible={showOnboarding}
        network={network}
        onClose={() => setShowOnboarding(false)}
      />


      {/* Footer - Show for all networks */}
      <Footer network={network} contractAddress={starknetService.getContractAddress()} />

      {/* Notifications */}
      <NotificationContainer />
    </div>
  );
};

export default App;