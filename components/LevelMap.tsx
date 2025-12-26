import React from 'react';
import { RelativeType, PlayerProgress } from '../types';
import { RELATIVES, LEVEL_ORDER } from '../constants';
import { audioManager } from '../utils/audioManager';

interface LevelMapProps {
  progress: PlayerProgress;
  onSelectLevel: (id: RelativeType) => void;
  onOpenBackpack: () => void;
}

const LevelMap: React.FC<LevelMapProps> = ({ progress, onSelectLevel, onOpenBackpack }) => {
  return (
    <div className="min-h-screen bg-[url('https://www.transparenttextures.com/patterns/chinese-new-year.png')] bg-red-900 flex flex-col items-center py-10 px-4">
      <h1 className="text-4xl md:text-5xl font-bold text-amber-400 mb-8 font-serif drop-shadow-md tracking-wider">
        新春闯关之路
      </h1>

      <div className="flex flex-col gap-8 relative w-full max-w-2xl">
        {/* Connecting Line */}
        <div className="absolute left-1/2 top-10 bottom-10 w-2 bg-red-800 -translate-x-1/2 z-0 border-x border-amber-900/50"></div>

        {LEVEL_ORDER.map((relId, index) => {
          const relative = RELATIVES[relId];
          const isUnlocked = progress.unlockedLevels.includes(relId);
          const isCompleted = progress.completedLevels.includes(relId);
          const isNext = isUnlocked && !isCompleted;

          return (
            <div 
              key={relId} 
              className={`relative z-10 flex items-center gap-4 ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
            >
              {/* Level Node */}
              <button
                onClick={() => {
                  if (isUnlocked) {
                    audioManager.playSFX('click');
                    onSelectLevel(relId);
                  }
                }}
                disabled={!isUnlocked}
                className={`
                  w-24 h-24 md:w-32 md:h-32 rounded-full border-4 flex items-center justify-center shadow-2xl transition-all duration-300
                  ${isCompleted 
                    ? 'bg-amber-600 border-amber-300 scale-90 opacity-80' 
                    : isUnlocked 
                      ? 'bg-red-600 border-amber-400 hover:scale-110 animate-pulse' 
                      : 'bg-gray-800 border-gray-600 grayscale opacity-60 cursor-not-allowed'}
                `}
              >
                <img 
                  src={relative.avatar} 
                  alt={relative.name} 
                  className={`w-full h-full object-cover rounded-full ${!isUnlocked ? 'brightness-50' : ''}`}
                />
                {isCompleted && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full">
                    <span className="text-3xl">✅</span>
                  </div>
                )}
              </button>

              {/* Label */}
              <div className={`
                bg-red-950/90 p-4 rounded-xl border border-amber-700 w-48 shadow-xl text-center backdrop-blur-sm
                ${isUnlocked ? 'opacity-100' : 'opacity-50'}
              `}>
                <h3 className="text-amber-300 font-bold mb-1">{relative.name}</h3>
                <p className="text-xs text-red-200">{relative.difficulty}</p>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => {
          audioManager.playSFX('click');
          onOpenBackpack();
        }}
        className="fixed bottom-6 right-6 bg-amber-600 hover:bg-amber-500 text-red-950 font-bold p-4 rounded-full shadow-2xl border-2 border-white transition-transform hover:scale-105 z-50 flex items-center gap-2"
      >
        <span className="text-2xl">🎒</span>
        <span>我的奖状</span>
      </button>
    </div>
  );
};

export default LevelMap;
