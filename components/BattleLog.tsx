import React, { useEffect, useRef } from 'react';
import { ChatMessage, RelativeProfile } from '../types';

interface BattleLogProps {
  messages: ChatMessage[];
  relative: RelativeProfile;
}

const BattleLog: React.FC<BattleLogProps> = ({ messages, relative }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20 rounded-lg backdrop-blur-sm border border-amber-900/30 scrollbar-hide h-[400px]">
      {messages.map((msg) => {
        const isPlayer = msg.sender === 'player';
        
        return (
          <div key={msg.id} className={`flex ${isPlayer ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[80%] ${isPlayer ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
              {/* Avatar */}
              <div className="flex-shrink-0">
                 <img 
                   src={isPlayer ? "https://picsum.photos/seed/player/100/100" : relative.avatar} 
                   alt={isPlayer ? "You" : relative.name}
                   className={`w-10 h-10 rounded-full border-2 ${isPlayer ? 'border-blue-400' : 'border-red-500'}`}
                 />
              </div>

              {/* Bubble */}
              <div className={`relative px-4 py-3 text-sm md:text-base rounded-2xl shadow-lg
                ${isPlayer 
                  ? 'bg-blue-800 text-blue-50 rounded-br-none border border-blue-600' 
                  : 'bg-red-800 text-red-50 rounded-bl-none border border-red-600'
                }
              `}>
                <p>{msg.text}</p>
                {msg.damageDealt !== undefined && msg.damageDealt > 0 && (
                   <div className={`absolute -top-6 ${isPlayer ? 'left-0' : 'right-0'} text-yellow-400 font-bold text-lg animate-bounce drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]`}>
                     -{msg.damageDealt} HP
                     {msg.isCrit && <span className="text-red-500 ml-1 text-xl">💥暴击!</span>}
                   </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
};

export default BattleLog;
