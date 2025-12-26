import React from 'react';
import { PlayerProgress } from '../types';
import { audioManager } from '../utils/audioManager';

interface TrophyRoomProps {
  progress: PlayerProgress;
  onClose: () => void;
}

const TrophyRoom: React.FC<TrophyRoomProps> = ({ progress, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 backdrop-blur-md">
      <div className="w-full max-w-4xl bg-red-900 border-4 border-amber-500 rounded-2xl p-6 md:p-8 max-h-[90vh] overflow-y-auto relative shadow-2xl">
        <button 
          onClick={() => {
            audioManager.playSFX('click');
            onClose();
          }}
          className="absolute top-4 right-4 text-amber-400 hover:text-white text-3xl font-bold"
        >
          ✕
        </button>
        
        <h2 className="text-3xl text-center text-amber-300 font-bold mb-8 border-b-2 border-amber-700 pb-4">
          荣誉背包 (My Awards)
        </h2>

        {progress.awards.length === 0 ? (
          <div className="text-center text-amber-200/50 py-20">
            <p className="text-xl">空空如也...</p>
            <p className="mt-2 text-sm">快去舌战群儒赢取奖状吧！</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {progress.awards.map((award) => (
              <div 
                key={award.id} 
                className="bg-amber-100 text-red-900 p-6 rounded-lg border-8 border-double border-red-800 shadow-lg relative transform transition-hover hover:scale-105"
              >
                <div className="absolute -top-6 -right-6 w-16 h-16 bg-red-600 rounded-full flex items-center justify-center text-3xl shadow-md border-2 border-amber-400">
                  {award.icon}
                </div>
                <div className="text-center border-b-2 border-red-900/20 pb-2 mb-2">
                  <span className="text-xs text-red-500 tracking-widest uppercase">Certificate of Merit</span>
                  <h3 className="text-xl font-black mt-1">{award.title}</h3>
                </div>
                <p className="text-sm leading-relaxed font-serif text-justify mb-4">
                  {award.description}
                </p>
                <div className="text-right">
                  <div className="inline-block border-2 border-red-700 rounded-full w-16 h-16 relative opacity-80 rotate-12">
                     <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-red-700">
                       通关<br/>认证
                     </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrophyRoom;
