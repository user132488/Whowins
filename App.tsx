
import React, { useState, useEffect } from 'react';
import { CameraIcon, TrophyIcon, RefreshIcon, CheckCircleIcon, XCircleIcon, SparklesIcon, BrainIcon, FaceSmileIcon } from './components/Icons';
import CameraComponent from './components/CameraComponent';
import { analyzeProductImage } from './geminiService';
import { GameState, AiLevel } from './types';
import { sounds } from './soundService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    score: { ai: 0, player: 0 },
    status: 'idle',
    aiLevel: 'smart',
  });

  const [shake, setShake] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const handleStartGame = () => {
    setHasStarted(true);
    sounds.startMusic(false);
    sounds.playClick();
  };

  const selectLevel = (level: AiLevel) => {
    sounds.playLevelSelect();
    sounds.startMusic(true); // Switch to gameplay music
    setGameState(prev => ({ ...prev, status: 'capturing', aiLevel: level }));
  };

  const handleCapture = async (image: string) => {
    sounds.playCapture();
    setGameState(prev => ({ 
      ...prev, 
      status: 'analyzing', 
      capturedImage: image 
    }));

    const result = await analyzeProductImage(image, gameState.aiLevel);

    if (result) {
      setGameState(prev => ({
        ...prev,
        status: 'guessing',
        lastGuess: result.productName,
        lastDescription: result.funnyDescription
      }));
    } else {
      sounds.playFailure();
      alert("אופס! לא הצלחתי לזהות את המוצר. נסה שוב!");
      setGameState(prev => ({ ...prev, status: 'idle' }));
    }
  };

  const handleValidation = (isCorrect: boolean) => {
    if (isCorrect) {
      sounds.playSuccess();
    } else {
      sounds.playFailure();
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }

    setGameState(prev => {
      const newScore = {
        ai: isCorrect ? prev.score.ai + 1 : prev.score.ai,
        player: isCorrect ? prev.score.player : prev.score.player + 1
      };

      if (newScore.ai >= 3) {
        sounds.playVictory();
        return { ...prev, score: newScore, status: 'match_over', winner: 'ai' };
      }
      if (newScore.player >= 3) {
        sounds.playVictory();
        return { ...prev, score: newScore, status: 'match_over', winner: 'player' };
      }

      return { ...prev, score: newScore, status: 'result' };
    });
  };

  const nextRound = () => {
    sounds.playClick();
    setGameState(prev => ({
      ...prev,
      status: 'capturing',
      capturedImage: undefined,
      lastGuess: undefined,
      lastDescription: undefined
    }));
  };

  const resetMatch = () => {
    sounds.playClick();
    sounds.startMusic(false); // Back to menu music
    setGameState({
      score: { ai: 0, player: 0 },
      status: 'idle',
      aiLevel: 'smart',
    });
  };

  const getLevelName = (level: AiLevel) => {
    switch(level) {
      case 'stupid': return 'מבולבל';
      case 'smart': return 'מאוזן';
      case 'omniscient': return 'כל-יודע';
    }
  };

  const [confetti, setConfetti] = useState<any[]>([]);
  useEffect(() => {
    if (gameState.status === 'match_over') {
      const newConfetti = Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100 + '%',
        delay: Math.random() * 2 + 's',
        color: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'][Math.floor(Math.random() * 4)]
      }));
      setConfetti(newConfetti);
    } else {
      setConfetti([]);
    }
  }, [gameState.status]);

  return (
    <div className={`min-h-screen flex flex-col items-center p-4 max-w-lg mx-auto bg-white shadow-2xl lg:my-8 lg:rounded-[2.5rem] overflow-hidden transition-all duration-300 relative border border-slate-200 ${shake ? 'animate-shake' : ''}`}>
      
      {confetti.map(c => (
        <div 
          key={c.id} 
          className="confetti" 
          style={{ left: c.left, animationDelay: c.delay, backgroundColor: c.color }}
        />
      ))}

      <header className="w-full pt-8 pb-4 text-center border-b border-slate-100 mb-4 z-10">
        <h1 className="text-4xl font-black text-indigo-600 tracking-tighter flex items-center justify-center gap-2 drop-shadow-sm">
           AI נגד אדם
        </h1>
        <div className="flex justify-center gap-2 items-center mt-2">
           <span className="text-slate-400 text-sm font-semibold tracking-wide uppercase">מצב אתגר</span>
           {gameState.status !== 'idle' && (
             <span className="bg-indigo-600 text-white px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">
               AI {getLevelName(gameState.aiLevel)}
             </span>
           )}
        </div>
      </header>

      <div className="flex justify-between w-full mb-6 bg-slate-50 p-6 rounded-[2rem] shadow-inner relative overflow-hidden border border-slate-100">
        <div className="flex flex-col items-center z-10">
          <span className="text-[10px] uppercase font-black text-indigo-400 tracking-widest mb-1">יחידת AI</span>
          <span className="text-4xl font-black text-indigo-700">{gameState.score.ai}</span>
        </div>
        <div className="flex items-center gap-1.5 z-10">
          <div className="flex gap-1 items-center px-4 py-2 bg-white rounded-full shadow-sm border border-slate-100">
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${gameState.score.ai >= 1 ? 'bg-indigo-500 scale-125 shadow-lg shadow-indigo-200' : 'bg-slate-200'}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${gameState.score.ai >= 2 ? 'bg-indigo-500 scale-125 shadow-lg shadow-indigo-200' : 'bg-slate-200'}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${gameState.score.ai >= 3 ? 'bg-indigo-500 scale-125 shadow-lg shadow-indigo-200' : 'bg-slate-200'}`}></div>
            <TrophyIcon className="w-8 h-8 text-amber-400 mx-2 animate-float" />
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${gameState.score.player >= 3 ? 'bg-indigo-500 scale-125 shadow-lg shadow-indigo-200' : 'bg-slate-200'}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${gameState.score.player >= 2 ? 'bg-indigo-500 scale-125 shadow-lg shadow-indigo-200' : 'bg-slate-200'}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${gameState.score.player >= 1 ? 'bg-indigo-500 scale-125 shadow-lg shadow-indigo-200' : 'bg-slate-200'}`}></div>
          </div>
        </div>
        <div className="flex flex-col items-center z-10">
          <span className="text-[10px] uppercase font-black text-indigo-400 tracking-widest mb-1">שחקן</span>
          <span className="text-4xl font-black text-indigo-700">{gameState.score.player}</span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-transparent to-transparent pointer-events-none opacity-50"></div>
      </div>

      <main className="w-full flex-1 flex flex-col items-center justify-center space-y-8 z-10 pb-8">
        
        {!hasStarted ? (
          <div className="flex flex-col items-center text-center space-y-8 fade-in-slide-up">
            <div className="relative">
               <div className="absolute inset-0 bg-indigo-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
               <div className="w-40 h-40 bg-white border border-slate-100 rounded-[2.5rem] flex items-center justify-center shadow-xl animate-float">
                  <BrainIcon className="w-20 h-20 text-indigo-500" />
               </div>
            </div>
            <div className="space-y-3 px-4">
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">אתה מוכן?</h2>
              <p className="text-slate-500 max-w-[280px] mx-auto text-sm leading-relaxed">
                צלם כל חפץ סביבך ונראה אם ה-AI יצליח לזהות אותו. הראשון שמגיע ל-3 נקודות מנצח!
              </p>
            </div>
            <button 
              onClick={handleStartGame}
              className="px-12 py-5 bg-indigo-600 text-white rounded-3xl font-black text-xl shadow-2xl shadow-indigo-200 hover:bg-indigo-700 active:scale-90 transition-all transform hover:-translate-y-1"
            >
              התחל בקרב
            </button>
          </div>
        ) : gameState.status === 'idle' && (
          <div className="flex flex-col items-center text-center space-y-6 fade-in-slide-up w-full">
            <h2 className="text-xl font-black text-slate-700 tracking-wide uppercase px-4">בחר את היריב שלך:</h2>
            <div className="grid grid-cols-1 gap-5 w-full px-4">
              <button 
                onClick={() => selectLevel('stupid')} 
                className="p-5 rounded-[1.5rem] border-2 border-slate-100 bg-white hover:border-green-400 hover:bg-green-50 transition-all text-right flex items-center justify-between group shadow-sm hover:shadow-lg active:scale-95"
              >
                <div className="flex flex-col">
                  <span className="font-black text-slate-800 text-lg">AI מבולבל</span>
                  <span className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mt-0.5 group-hover:text-green-600">רמה: קל</span>
                </div>
                <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FaceSmileIcon className="w-8 h-8 text-green-600" />
                </div>
              </button>
              
              <button 
                onClick={() => selectLevel('smart')} 
                className="p-5 rounded-[1.5rem] border-2 border-slate-100 bg-white hover:border-blue-400 hover:bg-blue-50 transition-all text-right flex items-center justify-between group shadow-sm hover:shadow-lg active:scale-95 glow-active"
              >
                <div className="flex flex-col">
                  <span className="font-black text-slate-800 text-lg">AI מאוזן</span>
                  <span className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mt-0.5 group-hover:text-blue-600">רמה: רגיל</span>
                </div>
                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <BrainIcon className="w-8 h-8 text-blue-600" />
                </div>
              </button>

              <button 
                onClick={() => selectLevel('omniscient')} 
                className="p-5 rounded-[1.5rem] border-2 border-slate-100 bg-white hover:border-purple-400 hover:bg-purple-50 transition-all text-right flex items-center justify-between group shadow-sm hover:shadow-lg active:scale-95"
              >
                <div className="flex flex-col">
                  <span className="font-black text-slate-800 text-lg">AI כל-יודע</span>
                  <span className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mt-0.5 group-hover:text-purple-600">רמה: אלוהי</span>
                </div>
                <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <SparklesIcon className="w-8 h-8 text-purple-600" />
                </div>
              </button>
            </div>
          </div>
        )}

        {gameState.status === 'capturing' && (
          <div className="w-full h-full animate-in zoom-in-95 duration-300">
            <CameraComponent 
              onCapture={handleCapture} 
              onCancel={() => {
                sounds.playClick();
                sounds.startMusic(false);
                setGameState(prev => ({ ...prev, status: 'idle' }));
              }} 
            />
          </div>
        )}

        {gameState.status === 'analyzing' && (
          <div className="flex flex-col items-center space-y-8 text-center fade-in-slide-up">
            <div className="relative w-72 h-72 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white">
              <img src={gameState.capturedImage} className="w-full h-full object-cover grayscale opacity-60 scale-110" alt="Captured" />
              <div className="absolute inset-0 bg-indigo-600/20 backdrop-blur-[2px]"></div>
              <div className="scanner-line"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-white/30 border-t-indigo-500 rounded-full animate-spin"></div>
              </div>
            </div>
            <div className="space-y-2">
               <p className="text-xl font-black text-indigo-600 animate-pulse tracking-tight">מנתח נתונים...</p>
               <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">מעבד את הגיאומטריה של החפץ</p>
            </div>
          </div>
        )}

        {gameState.status === 'guessing' && (
          <div className="flex flex-col items-center space-y-6 text-center fade-in-slide-up w-full px-2">
            <div className="w-64 h-64 overflow-hidden rounded-[2rem] shadow-2xl border-4 border-white relative group">
              <img src={gameState.capturedImage} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Captured" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            </div>
            <div className="bg-white p-8 rounded-[2rem] shadow-2xl border border-slate-100 w-full animate-celebrate relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-5">
                 <BrainIcon className="w-20 h-20" />
              </div>
              <h2 className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-2">תוצאת הזיהוי:</h2>
              <p className="text-4xl font-black text-indigo-700 mb-3 leading-tight uppercase tracking-tighter">{gameState.lastGuess}</p>
              <div className="h-px w-12 bg-indigo-100 mx-auto mb-4"></div>
              <p className="text-slate-600 italic font-medium leading-relaxed">"{gameState.lastDescription}"</p>
            </div>
            
            <div className="w-full space-y-5">
              <p className="font-black text-slate-400 text-[10px] uppercase tracking-widest">האם ה-AI ניצח בסיבוב הזה?</p>
              <div className="flex gap-4">
                <button
                  onClick={() => handleValidation(true)}
                  className="flex-1 py-5 bg-green-500 text-white rounded-[1.5rem] font-black shadow-xl shadow-green-100 hover:bg-green-600 flex items-center justify-center gap-2 active:scale-95 transition-all transform hover:-translate-y-1"
                >
                  <CheckCircleIcon className="w-6 h-6" />
                  כן, זה נכון
                </button>
                <button
                  onClick={() => handleValidation(false)}
                  className="flex-1 py-5 bg-rose-500 text-white rounded-[1.5rem] font-black shadow-xl shadow-rose-100 hover:bg-rose-600 flex items-center justify-center gap-2 active:scale-95 transition-all transform hover:-translate-y-1"
                >
                  <XCircleIcon className="w-6 h-6" />
                  לא, ה-AI נכשל
                </button>
              </div>
            </div>
          </div>
        )}

        {gameState.status === 'result' && (
          <div className="flex flex-col items-center space-y-8 text-center fade-in-slide-up">
            <div className="text-8xl mb-2 animate-float drop-shadow-2xl">
              {gameState.score.ai > gameState.score.player ? "🤖" : "👤"}
            </div>
            <div className="space-y-1">
               <h2 className="text-4xl font-black text-slate-800 tracking-tighter">
                  {gameState.score.ai} — {gameState.score.player}
               </h2>
               <p className="text-indigo-500 font-black text-[10px] uppercase tracking-[0.3em]">תוצאה נוכחית</p>
            </div>
            <button
              onClick={nextRound}
              className="flex items-center gap-3 px-12 py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black text-xl shadow-2xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all animate-celebrate"
            >
              <CameraIcon className="w-6 h-6" />
              הסיבוב הבא
            </button>
          </div>
        )}

        {gameState.status === 'match_over' && (
          <div className="flex flex-col items-center space-y-10 text-center fade-in-slide-up relative z-20 px-4">
            <div className="relative">
              <div className="absolute inset-0 bg-amber-400 rounded-full blur-3xl opacity-30 animate-pulse"></div>
              <TrophyIcon className="w-40 h-40 text-amber-400 drop-shadow-2xl relative animate-celebrate" />
              <div className="absolute -top-4 -right-4 text-6xl rotate-12 drop-shadow-md">👑</div>
            </div>
            <div className="space-y-3">
              <h2 className="text-6xl font-black text-indigo-700 tracking-tighter drop-shadow-sm uppercase">
                {gameState.winner === 'ai' ? "ה-AI ניצח" : "האדם ניצח"}
              </h2>
              <p className="text-lg text-slate-500 font-bold uppercase tracking-widest">
                {gameState.winner === 'ai' ? "המכונה הצליחה להערים עליך" : "הצלחת לנצח את האלגוריתם"}
              </p>
              <div className="bg-slate-50 px-6 py-2 rounded-full inline-block border border-slate-100">
                <span className="text-xl font-black text-slate-700">תוצאה סופית: {gameState.score.ai} - {gameState.score.player}</span>
              </div>
            </div>
            <button
              onClick={resetMatch}
              className="flex items-center gap-3 px-14 py-6 bg-slate-900 text-white rounded-[2rem] font-black text-xl shadow-2xl hover:bg-black active:scale-95 transition-all group"
            >
              <RefreshIcon className="w-6 h-6 group-hover:rotate-180 transition-transform duration-700" />
              משחק חדש
            </button>
          </div>
        )}
      </main>

      <footer className="w-full mt-auto py-6 text-center z-10">
        <div className="h-px w-full bg-slate-100 mb-4 opacity-50"></div>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em]">
           הראשון שמגיע ל-3 נקודות מנצח • מופעל על ידי Gemini AI
        </p>
      </footer>
    </div>
  );
};

export default App;
