import { useReducer, useCallback, useEffect } from 'react';
import { starknetService } from '../services/starknetService';
import { errorHandler } from '../utils/errorHandler';
import { useNotifications } from '../../NotificationContext';
import type {
  Loan,
  PlatformStats,
  Network,
  TabType,
  LoanFormData,
  UserStats,
  BlockchainStatus
} from '../types';

/**
 * Application State Interface
 */
interface AppState {
  // Core app state
  connected: boolean;
  address: string;
  activeTab: TabType;
  isLoading: boolean;
  network: Network;

  // Platform data
  stats: PlatformStats;
  loans: Loan[];
  isLoadingLoans: boolean;
  blockchainStatus: BlockchainStatus;

  // User data
  userLoans: Loan[];
  userStats: UserStats;

  // Form state
  loanForm: LoanFormData;

  // UI state
  showOnboarding: boolean;
  showDemo: boolean;

  // Demo data
  demoLoans: Loan[];
  demoUserStats: {
    totalBorrowed: number;
    totalLent: number;
    activeLoans: number;
    creditScore: number;
    totalEarned: number;
    successfulLoans: number;
  };
}

/**
 * Action Types
 */
type AppAction =
  | { type: 'SET_CONNECTED'; payload: boolean }
  | { type: 'SET_ADDRESS'; payload: string }
  | { type: 'SET_ACTIVE_TAB'; payload: TabType }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_STATS'; payload: PlatformStats }
  | { type: 'SET_LOANS'; payload: Loan[] }
  | { type: 'SET_LOADING_LOANS'; payload: boolean }
  | { type: 'SET_BLOCKCHAIN_STATUS'; payload: BlockchainStatus }
  | { type: 'SET_USER_LOANS'; payload: Loan[] }
  | { type: 'SET_USER_STATS'; payload: UserStats }
  | { type: 'UPDATE_LOAN_FORM'; payload: Partial<LoanFormData> }
  | { type: 'RESET_LOAN_FORM' }
  | { type: 'SET_SHOW_ONBOARDING'; payload: boolean }
  | { type: 'SET_SHOW_DEMO'; payload: boolean }
  | { type: 'ADD_DEMO_LOAN'; payload: Loan }
  | { type: 'UPDATE_DEMO_LOAN'; payload: { id: string; updates: Partial<Loan> } }
  | { type: 'RESET_DEMO_DATA' };

/**
 * Initial State
 */
const initialState: AppState = {
  connected: false,
  address: '',
  activeTab: 'borrow',
  isLoading: false,
  network: 'mainnet',
  stats: {
    totalLoans: 1247,
    totalVolume: 89.5,
    activeUsers: 342,
    avgInterestRate: 6.8
  },
  loans: [],
  isLoadingLoans: false,
  blockchainStatus: 'deployed',
  userLoans: [],
  userStats: {
    totalBorrowed: '0.05',
    totalLent: '0.1',
    activeLoans: 1,
    creditScore: 750,
    successfulLoans: 3,
    totalEarned: '0.0025'
  },
  loanForm: {
    amount: '',
    interestRate: '',
    duration: '',
    selectedCurrency: 'ETH',
    category: 'equipment',
    purpose: ''
  },
  showOnboarding: false,
  showDemo: false,
  demoLoans: [],
  demoUserStats: {
    totalBorrowed: 0.15,
    totalLent: 0.3,
    activeLoans: 2,
    creditScore: 780,
    totalEarned: 0.025,
    successfulLoans: 5
  }
};

/**
 * App State Reducer
 */
function appStateReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CONNECTED':
      return { ...state, connected: action.payload };

    case 'SET_ADDRESS':
      return { ...state, address: action.payload };

    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_STATS':
      return { ...state, stats: action.payload };

    case 'SET_LOANS':
      return { ...state, loans: action.payload };

    case 'SET_LOADING_LOANS':
      return { ...state, isLoadingLoans: action.payload };

    case 'SET_BLOCKCHAIN_STATUS':
      return { ...state, blockchainStatus: action.payload };

    case 'SET_USER_LOANS':
      return { ...state, userLoans: action.payload };

    case 'SET_USER_STATS':
      return { ...state, userStats: action.payload };

    case 'UPDATE_LOAN_FORM':
      return {
        ...state,
        loanForm: { ...state.loanForm, ...action.payload }
      };

    case 'RESET_LOAN_FORM':
      return {
        ...state,
        loanForm: initialState.loanForm
      };

    case 'SET_SHOW_ONBOARDING':
      return { ...state, showOnboarding: action.payload };

    case 'SET_SHOW_DEMO':
      return { ...state, showDemo: action.payload };

    case 'ADD_DEMO_LOAN':
      return {
        ...state,
        demoLoans: [...state.demoLoans, action.payload],
        loans: [...state.loans, action.payload]
      };

    case 'UPDATE_DEMO_LOAN':
      return {
        ...state,
        demoLoans: state.demoLoans.map(loan =>
          loan.id === action.payload.id
            ? { ...loan, ...action.payload.updates }
            : loan
        ),
        loans: state.loans.map(loan =>
          loan.id === action.payload.id
            ? { ...loan, ...action.payload.updates }
            : loan
        )
      };

    case 'RESET_DEMO_DATA':
      return {
        ...state,
        demoLoans: [],
        loans: [],
        userLoans: [],
        userStats: {
          totalBorrowed: '0',
          totalLent: '0',
          activeLoans: 0,
          creditScore: 300,
          successfulLoans: 0,
          totalEarned: '0'
        }
      };

    default:
      return state;
  }
}

/**
 * Custom hook for global application state management
 */
export const useAppState = () => {
  const [state, dispatch] = useReducer(appStateReducer, initialState);
  const { addNotification } = useNotifications();

  /**
   * Wallet connection handler
   */
  const handleConnect = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const starknet = await starknetService.initialize();

      if (starknet && starknet.selectedAddress) {
        dispatch({ type: 'SET_CONNECTED', payload: true });
        dispatch({ type: 'SET_ADDRESS', payload: starknet.selectedAddress });
        dispatch({ type: 'SET_SHOW_ONBOARDING', payload: true });

        addNotification({
          type: 'success',
          title: 'Wallet Connected! 🎉',
          message: `Connected to StarkNet ${state.network}!`
        });
      }
    } catch (error) {
      const errorMessage = errorHandler.getErrorMessage(error, 'handleConnect');
      addNotification({
        type: 'error',
        title: 'Connection Failed',
        message: errorMessage
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [addNotification, state.network]);

  /**
   * Wallet disconnection handler
   */
  const handleDisconnect = useCallback(() => {
    starknetService.disconnect();
    dispatch({ type: 'SET_CONNECTED', payload: false });
    dispatch({ type: 'SET_ADDRESS', payload: '' });
  }, []);

  /**
   * Load blockchain data
   */
  const loadBlockchainData = useCallback(async () => {
    if (!state.connected) return;

    dispatch({ type: 'SET_LOADING_LOANS', payload: true });

    try {
      const realLoans = await starknetService.getLoans();
      dispatch({ type: 'SET_LOANS', payload: realLoans });

      // Update stats based on real data
      const totalLoans = realLoans.length;
      const totalVolume = realLoans.reduce((sum, loan) => sum + parseFloat(loan.amount), 0);

      dispatch({
        type: 'SET_STATS',
        payload: {
          totalLoans,
          totalVolume: Math.round(totalVolume * 100) / 100,
          activeUsers: Math.max(1, Math.floor(totalLoans / 3)),
          avgInterestRate: 6.8
        }
      });
    } catch (error) {
      const errorMessage = errorHandler.getErrorMessage(error, 'loadBlockchainData');
      addNotification({
        type: 'error',
        title: 'Data Load Failed',
        message: errorMessage
      });
    } finally {
      dispatch({ type: 'SET_LOADING_LOANS', payload: false });
    }
  }, [state.connected, addNotification]);

  /**
   * Update loan form data
   */
  const updateLoanForm = useCallback((updates: Partial<LoanFormData>) => {
    dispatch({ type: 'UPDATE_LOAN_FORM', payload: updates });
  }, []);

  /**
   * Reset loan form
   */
  const resetLoanForm = useCallback(() => {
    dispatch({ type: 'RESET_LOAN_FORM' });
  }, []);

  /**
   * Demo mode functions
   */
  const resetDemoData = useCallback(() => {
    dispatch({ type: 'RESET_DEMO_DATA' });
    addNotification({
      type: 'info',
      title: 'Demo Data Cleared',
      message: 'All demo data has been cleared for a fresh start.'
    });
  }, [addNotification]);

  /**
   * Auto-load blockchain data when wallet connects
   */
  useEffect(() => {
    if (state.connected && state.address) {
      loadBlockchainData();
      dispatch({ type: 'SET_BLOCKCHAIN_STATUS', payload: 'ready' });
    }
  }, [state.connected, state.address, loadBlockchainData]);

  /**
   * Update platform stats based on network
   */
  useEffect(() => {
    dispatch({
      type: 'SET_STATS',
      payload: {
        totalLoans: state.network === 'mainnet' ? 1247 : 127,
        totalVolume: state.network === 'mainnet' ? 89.5 : 8.9,
        activeUsers: state.network === 'mainnet' ? 342 : 34,
        avgInterestRate: 6.8
      }
    });
  }, [state.network]);

  return {
    // State
    ...state,

    // Actions
    dispatch,
    handleConnect,
    handleDisconnect,
    loadBlockchainData,
    updateLoanForm,
    resetLoanForm,
    resetDemoData,

    // Computed values
    getUserLoans: useCallback(() => {
      if (!state.address) return [];
      return state.loans.filter(loan =>
        loan.borrower === state.address || loan.lender === state.address
      );
    }, [state.address, state.loans]),

    getUserLevel: useCallback(() => {
      const successfulLoans = state.userLoans.length;
      if (successfulLoans === 0) return 'new';
      if (successfulLoans <= 2) return 'beginner';
      if (successfulLoans <= 5) return 'experienced';
      return 'expert';
    }, [state.userLoans]),

    getLoanPresets: useCallback(() => {
      const userLevel = state.userLoans.length === 0 ? 'new' :
                       state.userLoans.length <= 2 ? 'beginner' :
                       state.userLoans.length <= 5 ? 'experienced' : 'expert';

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
    }, [state.userLoans])
  };
};