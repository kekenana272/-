import React, { useState } from 'react';
import { RelativeType, RelativeProfile, BattleState, ChatMessage, PlayerProgress, GameItem } from './types';
import { RELATIVES, PLAYER_MAX_HP, LEVEL_ORDER, AWARDS_DATA, INITIAL_INVENTORY } from './constants';
import { generateTurn } from './services/geminiService';
import HealthBar from './components/HealthBar';
import BattleLog from './components/BattleLog';
import LevelMap from './components/LevelMap';
import TrophyRoom from './components/TrophyRoom';
import { audioManager } from './utils/audioManager';

const uuid = () => Math.random().toString(36).substring(2, 9);

function App() {
  // Screens: 'map', 'battle', 'trophy'
  const [screen, setScreen] = useState<'map' | 'battle'>('map');
  const [showTrophy, setShowTrophy] = useState(false);
  
  // Game Progress State
  const [progress, setProgress] = useState<PlayerProgress>({
    unlockedLevels: [LEVEL_ORDER[0]], // Start with first level
    completedLevels: [],
    awards: [],
    inventory: INITIAL_INVENTORY
  });

  // Battle State
  const [selectedRelativeId, setSelectedRelativeId] = useState<RelativeType | null>(null);
  const [gameState, setGameState] = useState<BattleState | null>(null);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [damageShield, setDamageShield] = useState(1); // 1 = normal, 0.5 = shield
  const [showInventory, setShowInventory] = useState(false);
  const [showDamageFlash, setShowDamageFlash] = useState<'player' | 'relative' | null>(null);

  const currentRelative = selectedRelativeId ? RELATIVES[selectedRelativeId] : null;

  // --- Logic ---

  const startBattle = (relativeId: RelativeType) => {
    setSelectedRelativeId(relativeId);
    const relative = RELATIVES[relativeId];
    
    setGameState({
      playerHp: PLAYER_MAX_HP,
      relativeHp: relative.maxHp,
      maxPlayerHp: PLAYER_MAX_HP,
      maxRelativeHp: relative.maxHp,
      turnCount: 0,
      messages: [
        {
          id: uuid(),
          sender: 'relative',
          text: relative.openingLine
        }
      ],
      status: 'active'
    });
    setDamageShield(1);
    setScreen('battle');
  };

  const handleUseItem = (item: GameItem) => {
    if (item.quantity <= 0 || !gameState) return;
    
    // Apply Effect
    let sysMsg = '';
    audioManager.playSFX('heal');

    if (item.effectType === 'heal') {
      setGameState(prev => prev ? ({ ...prev, playerHp: Math.min(prev.maxPlayerHp, prev.playerHp + item.value) }) : null);
      sysMsg = `你使用了【${item.name}】，回复了 ${item.value} 点SAN值！`;
    } else if (item.effectType === 'shield') {
      setDamageShield(item.value);
      sysMsg = `你使用了【${item.name}】，下回合受到的精神伤害减半！`;
    }

    // Update Inventory
    const newInventory = progress.inventory.map(i => 
      i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i
    );
    setProgress(p => ({ ...p, inventory: newInventory }));

    // Add System Message
    setGameState(prev => prev ? ({
      ...prev,
      messages: [...prev.messages, { id: uuid(), sender: 'system', text: sysMsg }]
    }) : null);
    
    setShowInventory(false);
  };

  const handleSend = async () => {
    if (!inputText.trim() || !gameState || !currentRelative || isProcessing) return;

    const userText = inputText;
    setInputText('');
    setIsProcessing(true);
    audioManager.playSFX('click');

    // 1. Add User Message
    const userMsg: ChatMessage = {
      id: uuid(),
      sender: 'player',
      text: userText
    };

    setGameState(prev => {
      if (!prev) return null;
      return { ...prev, messages: [...prev.messages, userMsg] };
    });

    // 2. Call Gemini
    const result = await generateTurn(
      currentRelative,
      [...gameState.messages, userMsg],
      userText
    );

    // 3. Process Result
    audioManager.playSFX('attack'); // Placeholder for turn processing finish
    
    setGameState(prev => {
      if (!prev) return null;

      // Apply Shield logic
      const actualPlayerDamage = Math.floor(result.damageToPlayer * damageShield);
      
      const newPlayerHp = Math.max(0, prev.playerHp - actualPlayerDamage);
      const newRelativeHp = Math.max(0, prev.relativeHp - result.damageToRelative);
      
      // Determine status
      let status = prev.status;
      if (newPlayerHp === 0) {
        status = 'defeat';
        audioManager.playSFX('lose');
      } else if (newRelativeHp === 0) {
        status = 'victory';
        audioManager.playSFX('win');
        handleVictory(currentRelative.id);
      } else if (result.isBattleOver) {
        status = result.damageToRelative > result.damageToPlayer ? 'victory' : 'defeat';
        audioManager.playSFX(status === 'victory' ? 'win' : 'lose');
        if (status === 'victory') handleVictory(currentRelative.id);
      }

      // Visuals
      if (actualPlayerDamage > 0) {
         setShowDamageFlash('player');
         audioManager.playSFX('damage');
      }
      if (result.damageToRelative > 0) {
         setShowDamageFlash('relative');
         audioManager.playSFX('attack');
      }

      // Reset shield after turn
      setDamageShield(1);

      const relativeMsg: ChatMessage = {
        id: uuid(),
        sender: 'relative',
        text: result.reply,
        damageDealt: actualPlayerDamage,
        isCrit: actualPlayerDamage > 25
      };

      // Back-fill user damage for display
      const msgs = [...prev.messages, userMsg];
      msgs[msgs.length - 1] = {
        ...userMsg,
        damageDealt: result.damageToRelative,
        isCrit: result.damageToRelative > 25
      };

      return {
        ...prev,
        playerHp: newPlayerHp,
        relativeHp: newRelativeHp,
        turnCount: prev.turnCount + 1,
        messages: [...msgs, relativeMsg],
        status
      };
    });

    setIsProcessing(false);
    setTimeout(() => setShowDamageFlash(null), 500);
  };

  const handleVictory = (relId: RelativeType) => {
    // Update Progress
    setProgress(prev => {
      const isNewClear = !prev.completedLevels.includes(relId);
      const newCompleted = isNewClear ? [...prev.completedLevels, relId] : prev.completedLevels;
      
      // Unlock next level
      const currentIdx = LEVEL_ORDER.indexOf(relId);
      const nextLevel = LEVEL_ORDER[currentIdx + 1];
      const newUnlocked = (nextLevel && !prev.unlockedLevels.includes(nextLevel)) 
        ? [...prev.unlockedLevels, nextLevel] 
        : prev.unlockedLevels;

      // Give Award
      const award = AWARDS_DATA[relId];
      const hasAward = prev.awards.find(a => a.id === award.id);
      const newAwards = !hasAward ? [...prev.awards, { ...award, dateEarned: new Date().toLocaleDateString() }] : prev.awards;

      return {
        ...prev,
        completedLevels: newCompleted,
        unlockedLevels: newUnlocked,
        awards: newAwards
      };
    });
  };

  // --- Render ---

  if (showTrophy) {
    return <TrophyRoom progress={progress} onClose={() => setShowTrophy(false)} />;
  }

  if (screen === 'map') {
    return <LevelMap 
      progress={progress} 
      onSelectLevel={startBattle} 
      onOpenBackpack={() => setShowTrophy(true)} 
    />;
  }

  if (!gameState || !currentRelative) return null; // Should not happen

  if (gameState.status === 'victory' || gameState.status === 'defeat') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-black/90">
         <div className="relative z-20 text-center animate-bounce-in max-w-lg w-full">
            <h1 className={`text-6xl font-black mb-4 drop-shadow-[0_5px_5px_rgba(0,0,0,1)] 
              ${gameState.status === 'victory' ? 'text-amber-400' : 'text-gray-500'}`}>
              {gameState.status === 'victory' ? '完 胜' : '崩 溃'}
            </h1>
            
            {gameState.status === 'victory' && (
               <div className="bg-red-800 p-4 rounded-lg border-2 border-amber-400 mb-6 animate-pulse">
                  <p className="text-amber-200 font-bold mb-2">获得新奖状!</p>
                  <div className="text-4xl mb-2">{AWARDS_DATA[currentRelative.id].icon}</div>
                  <p className="text-white">{AWARDS_DATA[currentRelative.id].title}</p>
               </div>
            )}

            <div className="flex justify-center gap-4">
               <button 
                onClick={() => setScreen('map')}
                className="px-8 py-3 bg-amber-600 hover:bg-amber-500 text-red-950 font-bold rounded-full text-xl shadow-lg transition-transform active:scale-95"
               >
                 返回地图
               </button>
               {gameState.status === 'defeat' && (
                 <button 
                  onClick={() => startBattle(currentRelative.id)}
                  className="px-8 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-full text-xl shadow-lg"
                 >
                   不服再战
                 </button>
               )}
            </div>
         </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col max-w-3xl mx-auto md:border-x-2 md:border-red-800 bg-red-900 relative transition-colors duration-200
      ${showDamageFlash === 'player' ? 'bg-red-950' : ''}
      ${showDamageFlash === 'relative' ? 'bg-amber-900' : ''}
    `}>
      {/* --- Battle UI --- */}
      
      {/* Header */}
      <header className="bg-red-950 p-2 md:p-4 border-b-4 border-amber-600 shadow-md sticky top-0 z-20">
        <div className="flex justify-between items-center text-xs md:text-sm text-amber-400 mb-2">
           <button onClick={() => setScreen('map')} className="hover:text-white">❮ 返回</button>
           <span>关卡 {LEVEL_ORDER.indexOf(currentRelative.id) + 1}: {currentRelative.name.split('：')[1]}</span>
           <button onClick={() => audioManager.toggleMute()}>🔊 音效</button>
        </div>
        <div className="flex justify-between items-center mb-1">
           <div className="w-1/2 pr-2">
             <HealthBar current={gameState.playerHp} max={gameState.maxPlayerHp} label="SAN值" color="blue" isPlayer={true} />
           </div>
           <div className="w-1/2 pl-2 flex justify-end">
             <HealthBar current={gameState.relativeHp} max={gameState.maxRelativeHp} label="面子" color="red" isPlayer={false} />
           </div>
        </div>
      </header>

      {/* Main Area */}
      <main className="flex-1 flex flex-col p-4 bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')] relative overflow-hidden">
        
        {/* Relative */}
        <div className="flex flex-col items-center mb-4 relative z-10">
          <div className={`relative transition-transform duration-300 ${isProcessing ? 'scale-105' : 'scale-100'}`}>
            <img 
              src={currentRelative.avatar} 
              alt="Enemy" 
              className={`w-28 h-28 md:w-36 md:h-36 rounded-full border-4 border-amber-500 shadow-2xl bg-gray-800 object-cover
                ${showDamageFlash === 'relative' ? 'animate-shake filter sepia saturate-200' : ''}
              `}
            />
          </div>
          {/* Weakness Hint */}
          <div className="mt-2 bg-black/40 px-3 py-1 rounded-full text-xs text-amber-200/80">
            弱点提示: {currentRelative.weaknessHint}
          </div>
        </div>

        <BattleLog messages={gameState.messages} relative={currentRelative} />

      </main>

      {/* Action Area */}
      <footer className="p-3 bg-red-950 border-t-2 border-amber-700 z-30">
        <div className="flex gap-2 items-center">
          {/* Backpack Toggle */}
          <button 
            onClick={() => setShowInventory(!showInventory)}
            className="p-3 bg-amber-800 rounded-lg text-2xl hover:bg-amber-700 relative"
            title="道具"
          >
            🎒
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 rounded-full text-[10px] flex items-center justify-center text-white">
              {progress.inventory.reduce((acc, i) => acc + i.quantity, 0)}
            </span>
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isProcessing}
            placeholder={isProcessing ? "对方正在思考..." : "输入回击..."}
            className="flex-1 bg-red-900 text-amber-50 placeholder-red-400/50 border border-amber-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={isProcessing || !inputText.trim()}
            className="bg-amber-600 text-red-950 font-bold px-4 md:px-6 py-3 rounded-lg hover:bg-amber-500 disabled:bg-gray-600 disabled:text-gray-400 transition-colors shadow-lg border-b-4 border-amber-800 active:border-b-0 active:translate-y-1 whitespace-nowrap"
          >
            反击
          </button>
        </div>

        {/* Inventory Popover */}
        {showInventory && (
          <div className="absolute bottom-full left-0 m-4 bg-red-900 border-2 border-amber-500 rounded-xl shadow-2xl p-4 w-64 animate-bounce-in">
             <h3 className="text-amber-300 font-bold mb-2 border-b border-amber-700 pb-1">我的道具</h3>
             <div className="space-y-2">
               {progress.inventory.filter(i => i.quantity > 0).length === 0 && <p className="text-xs text-gray-400">背包空了...</p>}
               {progress.inventory.map(item => (
                 item.quantity > 0 && (
                   <button 
                     key={item.id}
                     onClick={() => handleUseItem(item)}
                     className="w-full flex items-center justify-between bg-red-950/50 hover:bg-red-800 p-2 rounded border border-red-700/50"
                   >
                     <div className="flex items-center gap-2 text-left">
                       <span className="text-xl">{item.icon}</span>
                       <div>
                         <div className="text-amber-100 text-sm font-bold">{item.name}</div>
                         <div className="text-[10px] text-amber-400/70">{item.description}</div>
                       </div>
                     </div>
                     <span className="text-amber-500 font-mono text-lg">x{item.quantity}</span>
                   </button>
                 )
               ))}
             </div>
          </div>
        )}
      </footer>
      
      {/* Global CSS for animations */}
      <style>{`
        @keyframes shake {
          0% { transform: translate(1px, 1px) rotate(0deg); }
          10% { transform: translate(-1px, -2px) rotate(-1deg); }
          20% { transform: translate(-3px, 0px) rotate(1deg); }
          30% { transform: translate(3px, 2px) rotate(0deg); }
          40% { transform: translate(1px, -1px) rotate(1deg); }
          50% { transform: translate(-1px, 2px) rotate(-1deg); }
          60% { transform: translate(-3px, 1px) rotate(0deg); }
          70% { transform: translate(3px, 1px) rotate(-1deg); }
          80% { transform: translate(-1px, -1px) rotate(1deg); }
          90% { transform: translate(1px, 2px) rotate(0deg); }
          100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
        .animate-shake {
          animation: shake 0.5s;
          animation-iteration-count: 1;
        }
        @keyframes bounce-in {
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounce-in 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </div>
  );
}

export default App;
