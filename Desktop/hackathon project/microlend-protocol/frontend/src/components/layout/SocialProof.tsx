import React from 'react';

/**
 * Social Proof component for MicroLend Protocol
 * Displays testimonials, statistics, and trust indicators
 */
export const SocialProof: React.FC = () => {
  return (
    <section className="relative max-w-7xl mx-auto px-6 py-12 mb-8">
      <div className="glass-card p-8 text-center">
        <h2 className="text-2xl font-bold gradient-text mb-6">Trusted by Global Gig Workers</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="text-center">
            <div className="text-4xl mb-3">🌍</div>
            <p className="text-2xl font-bold text-blue-600 mb-1">50+ Countries</p>
            <p className="text-sm text-gray-600">Supporting gig workers worldwide</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">👥</div>
            <p className="text-2xl font-bold text-emerald-600 mb-1">10,000+ Users</p>
            <p className="text-sm text-gray-600">Active community members</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">💰</div>
            <p className="text-2xl font-bold text-purple-600 mb-1">$2.5M+ Funded</p>
            <p className="text-sm text-gray-600">Total loans disbursed</p>
          </div>
        </div>

        {/* Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-200/50">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                S
              </div>
              <div>
                <p className="font-semibold text-gray-900">Sarah, Freelance Designer</p>
                <p className="text-sm text-gray-600">🇺🇸 United States</p>
              </div>
            </div>
            <p className="text-sm text-gray-700 italic">
              "MicroLend helped me buy a new laptop when I needed it most. The community trust system is brilliant!"
            </p>
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 p-6 rounded-xl border border-emerald-200/50">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                M
              </div>
              <div>
                <p className="font-semibold text-gray-900">Miguel, Ride-share Driver</p>
                <p className="text-sm text-gray-600">🇲🇽 Mexico</p>
              </div>
            </div>
            <p className="text-sm text-gray-700 italic">
              "Got emergency funds for car repairs. The process was fast and fair. ¡Gracias MicroLend!"
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};