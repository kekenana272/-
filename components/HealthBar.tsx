import React from 'react';

interface HealthBarProps {
  current: number;
  max: number;
  label: string;
  color: 'blue' | 'red';
  isPlayer: boolean;
}

const HealthBar: React.FC<HealthBarProps> = ({ current, max, label, color, isPlayer }) => {
  const percentage = Math.max(0, Math.min(100, (current / max) * 100));
  
  // Dynamic color based on low health
  let barColorClass = color === 'blue' ? 'bg-blue-600' : 'bg-red-600';
  if (percentage < 30) barColorClass = 'bg-yellow-500 animate-pulse';

  return (
    <div className={`w-full max-w-md ${isPlayer ? 'self-start' : 'self-end'} mb-4`}>
      <div className={`flex justify-between text-amber-100 mb-1 font-bold ${isPlayer ? 'flex-row' : 'flex-row-reverse'}`}>
        <span>{label}</span>
        <span>{current}/{max}</span>
      </div>
      <div className={`h-6 w-full bg-gray-900 rounded-full border-2 border-amber-600 overflow-hidden relative shadow-lg`}>
         {/* Background pattern */}
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')]"></div>
        
        <div 
          className={`h-full ${barColorClass} transition-all duration-700 ease-out flex items-center justify-end px-2`}
          style={{ width: `${percentage}%`, float: isPlayer ? 'left' : 'right' }}
        >
          {/* Shine effect */}
          <div className="w-full h-[2px] bg-white opacity-30 absolute top-1 left-0"></div>
        </div>
      </div>
    </div>
  );
};

export default HealthBar;
