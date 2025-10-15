import React from 'react';
import type { Network } from '../types';

/**
 * Professional Footer component for MicroLend Protocol
 * Comprehensive footer with Web3 branding, navigation, and information
 */
interface FooterProps {
  network: Network;
  contractAddress: string;
}

export const Footer: React.FC<FooterProps> = ({ network, contractAddress }) => {
  const isMainnet = network === 'mainnet';
  const isDemoMode = contractAddress === '0x0';

  return (
    <footer className="relative mt-12 overflow-hidden">
      {/* Web3 Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950">
        {/* Animated grid pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)`,
            backgroundSize: '20px 20px'
          }} />
        </div>

        {/* Gradient overlays */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-blue-900/20 via-transparent to-purple-900/20" />
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black/50 to-transparent" />
      </div>

      {/* Floating Web3 Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-2 h-2 bg-blue-400 rounded-full animate-pulse opacity-60" />
        <div className="absolute top-20 right-20 w-1 h-1 bg-purple-400 rounded-full animate-pulse opacity-40" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-20 left-1/4 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse opacity-50" style={{ animationDelay: '2s' }} />
      </div>

      {/* Main Footer Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Brand Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-lg">M</span>
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-sm" />
              </div>
              <div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                  MicroLend Protocol
                </h3>
                <p className="text-sm text-gray-300">
                  🚀 Decentralized Micro-Lending on StarkNet
                </p>
              </div>
            </div>

            <p className="text-gray-300 mb-4 max-w-md text-sm leading-relaxed">
              🔗 Building the future of community finance on StarkNet. Transparent, secure, and accessible micro-lending for everyone in Web3.
            </p>

            {/* Web3 Stats */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
                <div className="text-lg font-bold text-blue-400">∞</div>
                <div className="text-xs text-gray-400">On-chain</div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
                <div className="text-lg font-bold text-purple-400">24/7</div>
                <div className="text-xs text-gray-400">Available</div>
              </div>
            </div>

            {/* Network Status Badge */}
            <div className="inline-flex items-center space-x-2 bg-black/20 backdrop-blur-sm rounded-full px-3 py-1 border border-white/10">
              <div className={`w-2 h-2 rounded-full ${
                isDemoMode
                  ? 'bg-yellow-400 animate-pulse'
                  : isMainnet
                    ? 'bg-green-400'
                    : 'bg-blue-400'
              }`} />
              <span className="text-xs font-medium text-gray-300">
                {isDemoMode
                  ? '⚡ Demo Mode'
                  : isMainnet
                    ? '🌐 StarkNet Mainnet'
                    : '🔬 Testnet'
                }
              </span>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-base font-semibold mb-3 text-white flex items-center">
              <span className="mr-2">🏛️</span>
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors flex items-center">
                  <span className="mr-2">📖</span>
                  How It Works
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors flex items-center">
                  <span className="mr-2">🛡️</span>
                  Risk Assessment
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors flex items-center">
                  <span className="mr-2">🧮</span>
                  Loan Calculator
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors flex items-center">
                  <span className="mr-2">❓</span>
                  FAQ
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors flex items-center">
                  <span className="mr-2">📊</span>
                  Analytics
                </a>
              </li>
            </ul>
          </div>

          {/* Web3 Ecosystem */}
          <div>
            <h4 className="text-base font-semibold mb-3 text-white flex items-center">
              <span className="mr-2">⛓️</span>
              Ecosystem
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://docs.starknet.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-blue-400 transition-colors flex items-center"
                >
                  <span className="mr-2">📚</span>
                  StarkNet Docs
                </a>
              </li>
              <li>
                <a
                  href={`https://starkscan.co/contract/${contractAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-blue-400 transition-colors flex items-center"
                >
                  <span className="mr-2">🔗</span>
                  View Contract
                </a>
              </li>
              <li>
                <a
                  href="https://starkgate.starknet.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-blue-400 transition-colors flex items-center"
                >
                  <span className="mr-2">🌉</span>
                  StarkGate Bridge
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors flex items-center">
                  <span className="mr-2">🐙</span>
                  GitHub
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors flex items-center">
                  <span className="mr-2">📖</span>
                  Whitepaper
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-white/10 mt-8 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">

            {/* Copyright & Web3 Badge */}
            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6">
              <p className="text-sm text-gray-300">
                © 2025 MicroLend Protocol. Built on <span className="text-blue-400 font-semibold">StarkNet</span>.
              </p>
              <div className="flex items-center space-x-2 bg-black/20 backdrop-blur-sm rounded-full px-3 py-1 border border-white/10">
                <span className="text-xs text-gray-400">Powered by</span>
                <span className="text-xs font-bold text-transparent bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text">
                  Cairo & Web3
                </span>
              </div>
            </div>

            {/* Web3 Community Hub */}
            <div className="flex items-center space-x-6">

              {/* Bridge & Explorer Links */}
              <div className="flex items-center space-x-3">
                <a
                  href="https://starkgate.starknet.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 text-sm text-gray-300 hover:text-blue-400 transition-colors bg-black/10 hover:bg-black/20 rounded-lg px-3 py-2"
                >
                  <span>🌉</span>
                  <span>Bridge</span>
                </a>

                {!isDemoMode && (
                  <a
                    href={`https://starkscan.co/contract/${contractAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 text-sm text-gray-300 hover:text-blue-400 transition-colors bg-black/10 hover:bg-black/20 rounded-lg px-3 py-2"
                  >
                    <span>🔍</span>
                    <span>Explorer</span>
                  </a>
                )}
              </div>

              {/* Enhanced Social Links */}
              <div className="flex items-center space-x-2">
                <a
                  href="#"
                  className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-blue-500/25"
                  title="Twitter / X"
                >
                  <span className="text-sm">𝕏</span>
                </a>
                <a
                  href="#"
                  className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-purple-500/25"
                  title="Discord Community"
                >
                  <span className="text-sm">💬</span>
                </a>
                <a
                  href="#"
                  className="w-8 h-8 bg-gradient-to-br from-gray-700 to-gray-800 rounded-full flex items-center justify-center text-white hover:from-gray-800 hover:to-gray-900 transition-all duration-200 shadow-lg hover:shadow-gray-500/25"
                  title="GitHub Repository"
                >
                  <span className="text-sm">🐙</span>
                </a>
                <a
                  href="#"
                  className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white hover:from-orange-600 hover:to-red-700 transition-all duration-200 shadow-lg hover:shadow-orange-500/25"
                  title="Telegram Channel"
                >
                  <span className="text-sm">✈️</span>
                </a>
              </div>
            </div>
          </div>

          {/* Enhanced Legal & Compliance */}
          <div className="flex flex-wrap justify-center md:justify-start items-center space-x-6 mt-4 pt-4 border-t border-white/10">
            <a href="#" className="text-sm text-gray-400 hover:text-gray-300 transition-colors flex items-center">
              <span className="mr-1">🔒</span>
              Privacy Policy
            </a>
            <a href="#" className="text-sm text-gray-400 hover:text-gray-300 transition-colors flex items-center">
              <span className="mr-1">📋</span>
              Terms of Service
            </a>
            <a href="#" className="text-sm text-gray-400 hover:text-gray-300 transition-colors flex items-center">
              <span className="mr-1">⚠️</span>
              Risk Disclosure
            </a>
            <a href="#" className="text-sm text-gray-400 hover:text-gray-300 transition-colors flex items-center">
              <span className="mr-1">🛡️</span>
              Security
            </a>
          </div>
        </div>
      </div>

      {/* Web3 Bottom Accent */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500" />

      {/* Subtle reflective shine */}
      <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-white/5 to-transparent pointer-events-none" />
    </footer>
  );
};