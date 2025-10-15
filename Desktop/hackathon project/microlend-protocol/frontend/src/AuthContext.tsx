import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { connect, disconnect } from 'get-starknet';

export interface User {
  id: string;
  address: string;
  name?: string;
  avatar?: string;
  joinedDate: string;
  creditScore: number;
  totalLoans: number;
  successfulRepayments: number;
  communityEndorsements: number;
  trustScore: number;
  communityRank: string;
  walletConnected: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  connectWallet: () => Promise<{ success: boolean; message: string }>;
  disconnectWallet: () => void;
  updateProfile: (updates: Partial<User>) => Promise<{ success: boolean; message: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check for existing wallet connection on mount
    const savedAddress = localStorage.getItem('microlend-wallet-address');
    if (savedAddress) {
      // Create user from saved wallet address
      const walletUser: User = {
        id: savedAddress,
        address: savedAddress,
        joinedDate: new Date().toISOString(),
        creditScore: 750,
        totalLoans: 3,
        successfulRepayments: 2,
        communityEndorsements: 5,
        trustScore: 8.2,
        communityRank: 'Top 15%',
        walletConnected: true
      };
      setUser(walletUser);
    }
  }, []);

  const connectWallet = async (): Promise<{ success: boolean; message: string }> => {
    setIsLoading(true);

    try {
      const starknet = await connect({
        modalMode: 'neverAsk',
        modalTheme: 'dark',
      });

      if (starknet && starknet.selectedAddress) {
        const walletUser: User = {
          id: starknet.selectedAddress,
          address: starknet.selectedAddress,
          joinedDate: new Date().toISOString(),
          creditScore: 750,
          totalLoans: 3,
          successfulRepayments: 2,
          communityEndorsements: 5,
          trustScore: 8.2,
          communityRank: 'Top 15%',
          walletConnected: true
        };

        setUser(walletUser);
        localStorage.setItem('microlend-wallet-address', starknet.selectedAddress);

        setIsLoading(false);
        return { success: true, message: 'Wallet connected successfully!' };
      } else {
        throw new Error('Failed to get wallet address');
      }
    } catch (error) {
      console.error('Wallet connection failed:', error);

      // Try with modal if automatic connection fails
      try {
        const starknet = await connect({
          modalMode: 'alwaysAsk',
          modalTheme: 'dark',
        });

        if (starknet && starknet.selectedAddress) {
          const walletUser: User = {
            id: starknet.selectedAddress,
            address: starknet.selectedAddress,
            joinedDate: new Date().toISOString(),
            creditScore: 750,
            totalLoans: 3,
            successfulRepayments: 2,
            communityEndorsements: 5,
            trustScore: 8.2,
            communityRank: 'Top 15%',
            walletConnected: true
          };

          setUser(walletUser);
          localStorage.setItem('microlend-wallet-address', starknet.selectedAddress);

          setIsLoading(false);
          return { success: true, message: 'Wallet connected successfully!' };
        }
      } catch (modalError) {
        console.error('Modal connection also failed:', modalError);
      }

      setIsLoading(false);
      return { success: false, message: 'Failed to connect wallet. Please make sure you have a StarkNet wallet installed.' };
    }
  };

  const disconnectWallet = () => {
    disconnect();
    setUser(null);
    localStorage.removeItem('microlend-wallet-address');
  };

  const updateProfile = async (updates: Partial<User>): Promise<{ success: boolean; message: string }> => {
    if (!user) return { success: false, message: 'No wallet connected' };

    setIsLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('microlend-wallet-address', updatedUser.address);

    setIsLoading(false);
    return { success: true, message: 'Profile updated successfully!' };
  };

  const login = async (_email: string, _password: string): Promise<{ success: boolean; message: string }> => {
    setIsLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Demo login - accept any email/password for demo purposes
    const demoUser: User = {
      id: 'demo-' + Date.now(),
      address: '0x742d35Cc6635C0532925a3b8D0C0B0e3c0B5E0c',
      name: _email.split('@')[0],
      joinedDate: new Date().toISOString(),
      creditScore: 750,
      totalLoans: 3,
      successfulRepayments: 2,
      communityEndorsements: 5,
      trustScore: 8.2,
      communityRank: 'Top 15%',
      walletConnected: false
    };

    setUser(demoUser);
    localStorage.setItem('microlend-wallet-address', demoUser.address);

    setIsLoading(false);
    return { success: true, message: 'Login successful! Welcome back!' };
  };

  const signup = async (_email: string, _password: string, _name: string): Promise<{ success: boolean; message: string }> => {
    setIsLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Demo signup - create new user
    const newUser: User = {
      id: 'new-' + Date.now(),
      address: '0x742d35Cc6635C0532925a3b8D0C0B0e3c0B5E0c',
      name: _name,
      joinedDate: new Date().toISOString(),
      creditScore: 650,
      totalLoans: 0,
      successfulRepayments: 0,
      communityEndorsements: 1,
      trustScore: 6.5,
      communityRank: 'New Member',
      walletConnected: false
    };

    setUser(newUser);
    localStorage.setItem('microlend-wallet-address', newUser.address);

    setIsLoading(false);
    return { success: true, message: 'Account created successfully! Welcome to MicroLend!' };
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    connectWallet,
    disconnectWallet,
    updateProfile,
    login,
    signup,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};