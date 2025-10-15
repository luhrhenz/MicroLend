import React, { useState, useEffect } from 'react';

interface FloatingElementsProps {
  count?: number;
  className?: string;
}

const FloatingElements: React.FC<FloatingElementsProps> = ({
  count = 8,
  className = ''
}) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };

    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  const elements = Array.from({ length: count }, (_, i) => ({
    id: i,
    size: Math.random() * 60 + 20, // 20-80px
    delay: Math.random() * 6, // 0-6s delay
    duration: Math.random() * 4 + 8, // 8-12s duration
    x: Math.random() * 100, // 0-100% horizontal position
    shape: Math.floor(Math.random() * 3), // 0-2 for different shapes
  }));

  const shapes = ['circle', 'square', 'triangle'];

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {elements.map((element) => (
        <div
          key={element.id}
          className="floating-element absolute opacity-10 dark:opacity-15"
          style={{
            left: `${element.x}%`,
            width: `${element.size}px`,
            height: `${element.size}px`,
            animationDelay: `${element.delay}s`,
            animationDuration: `${element.duration}s`,
          }}
        >
          {element.shape === 0 && (
            <div className={`w-full h-full rounded-full backdrop-blur-sm ${
              isDark
                ? 'bg-gradient-to-br from-gray-600/20 to-gray-500/20'
                : 'bg-gradient-to-br from-gray-400/20 to-gray-300/20'
            }`} />
          )}
          {element.shape === 1 && (
            <div className={`w-full h-full backdrop-blur-sm rotate-45 ${
              isDark
                ? 'bg-gradient-to-br from-gray-700/20 to-gray-600/20'
                : 'bg-gradient-to-br from-gray-500/20 to-gray-400/20'
            }`} />
          )}
          {element.shape === 2 && (
            <div className={`w-full h-full backdrop-blur-sm ${
              isDark
                ? 'bg-gradient-to-br from-gray-800/20 to-gray-700/20'
                : 'bg-gradient-to-br from-gray-600/20 to-gray-500/20'
            }`}>
              <div className={`w-0 h-0 border-l-[30px] border-r-[30px] border-b-[30px] border-l-transparent border-r-transparent border-b-current opacity-30 ${
                isDark ? 'border-b-gray-600' : 'border-b-gray-400'
              }`} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default FloatingElements;