import React from 'react';

interface HUDProps {
  children?: React.ReactNode;
  className?: string;
}

export const HUDContainer: React.FC<HUDProps> = ({ children, className = '' }) => {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="scanline-overlay absolute inset-0 z-50 opacity-20" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,10,10,0.4)_100%)]" />
      {children}
    </div>
  );
};

export const CornerBrackets: React.FC = () => {
  return (
    <>
      {/* Top Left */}
      <div className="absolute top-8 left-8 h-16 w-16 border-t-2 border-l-2 border-gold-500/50 opacity-80" />
      <div className="absolute top-8 left-8 h-4 w-4 bg-gold-500/20" />
      
      {/* Top Right */}
      <div className="absolute top-8 right-8 h-16 w-16 border-t-2 border-r-2 border-gold-500/50 opacity-80" />
      <div className="absolute top-8 right-8 h-4 w-4 bg-gold-500/20" />
      
      {/* Bottom Left */}
      <div className="absolute bottom-8 left-8 h-16 w-16 border-b-2 border-l-2 border-gold-500/50 opacity-80" />
      <div className="absolute bottom-8 left-8 h-4 w-4 bg-gold-500/20" />
      
      {/* Bottom Right */}
      <div className="absolute bottom-8 right-8 h-16 w-16 border-b-2 border-r-2 border-gold-500/50 opacity-80" />
      <div className="absolute bottom-8 right-8 h-4 w-4 bg-gold-500/20" />
    </>
  );
};

export const TechCircle: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="absolute h-full w-full animate-spin-slow rounded-full border border-dashed border-gold-500/30" />
      <div className="absolute h-[80%] w-[80%] animate-[spin_12s_linear_infinite_reverse] rounded-full border border-dotted border-gold-500/40" />
      <div className="absolute h-[60%] w-[60%] rounded-full border border-gold-500/20" />
    </div>
  );
};

export const DataStream: React.FC<{ side?: 'left' | 'right' }> = ({ side = 'left' }) => {
  const alignClass = side === 'left' ? 'left-12 items-start' : 'right-12 items-end';
  const [streamData, setStreamData] = React.useState<Array<{width: number, hex: string, offset: number}>>([]);

  React.useEffect(() => {
    // Initialize data
    const initData = () => [...Array(6)].map(() => ({
      width: Math.floor(Math.random() * 12) + 4,
      hex: Math.random().toString(16).substring(2, 8).toUpperCase(),
      offset: Math.random() * 4 - 2 // Random offset between -2 and 2
    }));

    setStreamData(initData());

    // Update data stream dynamically
    const interval = setInterval(() => {
      setStreamData(prev => {
        const newData = [...prev];
        // Randomly update 1-2 items
        const updateCount = Math.random() > 0.5 ? 2 : 1;
        for (let i = 0; i < updateCount; i++) {
          const randomIndex = Math.floor(Math.random() * newData.length);
          newData[randomIndex] = {
            width: Math.floor(Math.random() * 12) + 4,
            hex: Math.random().toString(16).substring(2, 8).toUpperCase(),
            offset: Math.random() * 6 - 3 // Wider offset for interference effect
          };
        }
        return newData;
      });
    }, 800); // Update every 800ms for dynamic feel

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`absolute top-1/2 -translate-y-1/2 flex flex-col gap-2 opacity-50 ${alignClass}`}>
      {streamData.map((data, i) => (
        <div
          key={i}
          className="flex items-center gap-2 transition-transform duration-300"
          style={{
            transform: `translateX(${data.offset}px)`,
          }}
        >
          <div
            className="h-1 bg-gold-500/50 transition-all duration-500"
            style={{ width: `${data.width * 0.25}rem` }}
          />
          <span className="text-[10px] font-mono text-gold-300 transition-opacity duration-300">
            {data.hex}
          </span>
        </div>
      ))}
    </div>
  );
};

export const StatusLine: React.FC<{ label: string; value: string; active?: boolean }> = ({ label, value, active = true }) => (
  <div className="flex items-center justify-between gap-4 border-b border-gold-500/20 py-1 text-xs font-mono uppercase tracking-widest">
    <span className="text-gold-400/70">{label}</span>
    <span className={`${active ? 'text-gold-300 animate-pulse' : 'text-gold-700'}`}>{value}</span>
  </div>
);