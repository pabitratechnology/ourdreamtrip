import React, { useState, useEffect, useRef } from 'react';
import { Gamepad2, Trophy, RotateCcw, Play, Pause, Sparkles, Car, Shield, Award } from 'lucide-react';
import { toast } from 'sonner';

interface Obstacle {
  id: number;
  x: number;
  y: number;
  type: 'cart' | 'pothole' | 'cloud';
  symbol: string;
  speed: number;
}

interface Collectible {
  id: number;
  x: number;
  y: number;
  type: 'temple' | 'wheel' | 'dolphin' | 'gift';
  symbol: string;
  points: number;
  speed: number;
}

export const FreeTimeGame: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    return Number(localStorage.getItem('trj_game_highscore') || '0');
  });

  const [carX, setCarX] = useState(180); // 3 Lanes: 80, 180, 280
  const currentLaneRef = useRef(1); // 0, 1, 2
  const LANES = [80, 180, 280];

  const obstaclesRef = useRef<Obstacle[]>([]);
  const collectiblesRef = useRef<Collectible[]>([]);
  const [renderTrigger, setRenderTrigger] = useState(0);

  const requestRef = useRef<number | null>(null);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  const startGame = () => {
    setIsPlaying(true);
    setIsPaused(false);
    setGameOver(false);
    setScore(0);
    scoreRef.current = 0;
    currentLaneRef.current = 1;
    setCarX(LANES[1]);
    obstaclesRef.current = [];
    collectiblesRef.current = [];
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isPlaying || gameOver || isPaused) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      if (currentLaneRef.current > 0) {
        currentLaneRef.current -= 1;
        setCarX(LANES[currentLaneRef.current]);
      }
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      if (currentLaneRef.current < 2) {
        currentLaneRef.current += 1;
        setCarX(LANES[currentLaneRef.current]);
      }
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, gameOver, isPaused]);

  useEffect(() => {
    if (!isPlaying || isPaused || gameOver) return;

    let lastSpawn = Date.now();
    const gameLoop = () => {
      const now = Date.now();

      // Spawn items every 1.2s
      if (now - lastSpawn > 1100) {
        lastSpawn = now;
        const laneIdx = Math.floor(Math.random() * 3);
        const isObstacle = Math.random() > 0.45;

        if (isObstacle) {
          const obsTypes: ('cart' | 'pothole' | 'cloud')[] = ['cart', 'pothole', 'cloud'];
          const symbols = { cart: '🐂', pothole: '🕳️', cloud: '🌧️' };
          const type = obsTypes[Math.floor(Math.random() * obsTypes.length)];
          obstaclesRef.current.push({
            id: Math.random(),
            x: LANES[laneIdx],
            y: -40,
            type,
            symbol: symbols[type],
            speed: 4.5 + Math.min(6, scoreRef.current / 150)
          });
        } else {
          const itemTypes: ('temple' | 'wheel' | 'dolphin' | 'gift')[] = ['temple', 'wheel', 'dolphin', 'gift'];
          const symbols = { temple: '⛩️', wheel: '🎡', dolphin: '🐬', gift: '🎁' };
          const points = { temple: 50, wheel: 30, dolphin: 25, gift: 100 };
          const type = itemTypes[Math.floor(Math.random() * itemTypes.length)];
          collectiblesRef.current.push({
            id: Math.random(),
            x: LANES[laneIdx],
            y: -40,
            type,
            symbol: symbols[type],
            points: points[type],
            speed: 4.5 + Math.min(6, scoreRef.current / 150)
          });
        }
      }

      // Move obstacles
      const carY = 440;
      const cX = LANES[currentLaneRef.current];

      obstaclesRef.current = obstaclesRef.current.map(o => ({ ...o, y: o.y + o.speed }));
      collectiblesRef.current = collectiblesRef.current.map(c => ({ ...c, y: c.y + c.speed }));

      // Collision checks
      for (let o of obstaclesRef.current) {
        if (Math.abs(o.x - cX) < 30 && Math.abs(o.y - carY) < 35) {
          setGameOver(true);
          setIsPlaying(false);
          if (scoreRef.current > highScore) {
            setHighScore(scoreRef.current);
            localStorage.setItem('trj_game_highscore', String(scoreRef.current));
            toast.success(`🎉 NEW HIGH SCORE: ${scoreRef.current} pts!`);
          }
          return;
        }
      }

      // Collectible pickup checks
      collectiblesRef.current = collectiblesRef.current.filter(c => {
        if (Math.abs(c.x - cX) < 35 && Math.abs(c.y - carY) < 35) {
          const newScore = scoreRef.current + c.points;
          setScore(newScore);
          return false;
        }
        return c.y < 550;
      });

      // Filter out off-screen obstacles
      obstaclesRef.current = obstaclesRef.current.filter(o => o.y < 550);

      setRenderTrigger(prev => prev + 1);
      requestRef.current = requestAnimationFrame(gameLoop);
    };

    requestRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, isPaused, gameOver, highScore]);

  const ODISHA_TRIVIA = [
    "📍 Puri Jagannath Temple is world famous for its annual Ratha Yatra Mahotsav!",
    "🌊 Chilika Lake is Asia's largest brackish water lagoon & winter migratory bird haven!",
    "🎡 Konark Sun Temple represents a colossal chariot carved with 24 wheels!",
    "🐅 Similipal Biosphere Reserve is home to Bengal Tigers & lush waterfalls!",
    "🚗 The Royal Journey provides 100% personalized AC cabs with dedicated chauffeurs across Odisha!"
  ];

  const randomTrivia = ODISHA_TRIVIA[Math.floor(score / 50) % ODISHA_TRIVIA.length];

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex items-center justify-between border border-white/10 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-slate-950 shadow-lg font-black">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white flex items-center gap-2">
              <span>Odisha Safari &amp; Fleet Master Arcade</span>
            </h1>
            <p className="text-blue-200 text-xs font-semibold">Sub-Admin Free-Time Break &amp; Relaxation Lounge</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-white/10 px-4 py-2 rounded-2xl border border-white/10 text-right">
            <span className="text-[9px] font-bold text-amber-300 uppercase tracking-widest block">High Score</span>
            <span className="text-base font-black font-mono text-white">{highScore} pts</span>
          </div>
        </div>
      </div>

      {/* Main Arcade Cabinet Container */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        
        {/* Game Canvas Container */}
        <div className="md:col-span-2 flex flex-col items-center justify-center">
          <div className="relative w-[360px] h-[500px] bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800 select-none">
            
            {/* Scenic Animated Road Stripes */}
            <div className="absolute inset-0 flex justify-around pointer-events-none">
              <div className="w-1 h-full border-r-2 border-dashed border-amber-400/40" />
              <div className="w-1 h-full border-r-2 border-dashed border-amber-400/40" />
            </div>

            {/* Game Screen Overlay: Start / Game Over */}
            {!isPlaying && (
              <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-6 text-center text-white space-y-4">
                {gameOver ? (
                  <>
                    <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center text-3xl border border-rose-500/40 animate-bounce">
                      💥
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-rose-400">Game Over!</h2>
                      <p className="text-xs text-gray-300 font-semibold mt-1">Final Distance Score: <span className="text-amber-300 font-bold">{score} pts</span></p>
                    </div>
                    <button
                      onClick={startGame}
                      className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black rounded-2xl text-xs uppercase tracking-wider shadow-lg hover:scale-105 transition-all flex items-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" /> Play Again
                    </button>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-3xl bg-amber-400 text-slate-950 flex items-center justify-center text-3xl shadow-lg">
                      🚗
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-white">Odisha Safari Express</h2>
                      <p className="text-xs text-blue-200 mt-1">Use Left / Right arrow keys or D-Pad to drive, collect Odisha landmarks &amp; avoid traffic!</p>
                    </div>
                    <button
                      onClick={startGame}
                      className="px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-green-500 text-slate-950 font-black rounded-2xl text-xs uppercase tracking-wider shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                    >
                      <Play className="w-4 h-4" /> Start Safari Drive
                    </button>
                  </>
                )}
              </div>
            )}

            {/* In-Game HUD Header */}
            {isPlaying && (
              <div className="absolute top-3 left-3 right-3 z-20 flex justify-between items-center bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 text-white font-mono">
                <div className="text-xs font-black text-amber-300">SCORE: {score}</div>
                <button
                  onClick={() => setIsPaused(!isPaused)}
                  className="p-1 text-gray-300 hover:text-white"
                >
                  {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
              </div>
            )}

            {/* Falling Collectibles */}
            {collectiblesRef.current.map(c => (
              <div
                key={c.id}
                style={{ left: `${c.x}px`, top: `${c.y}px` }}
                className="absolute w-10 h-10 -ml-5 -mt-5 flex items-center justify-center text-2xl animate-pulse pointer-events-none"
              >
                {c.symbol}
              </div>
            ))}

            {/* Falling Obstacles */}
            {obstaclesRef.current.map(o => (
              <div
                key={o.id}
                style={{ left: `${o.x}px`, top: `${o.y}px` }}
                className="absolute w-10 h-10 -ml-5 -mt-5 flex items-center justify-center text-2xl pointer-events-none"
              >
                {o.symbol}
              </div>
            ))}

            {/* Player AC Tourist Vehicle */}
            <div
              style={{ left: `${carX}px`, top: '440px' }}
              className="absolute w-12 h-14 -ml-6 -mt-7 bg-gradient-to-b from-amber-400 to-orange-500 rounded-xl border-2 border-white flex flex-col items-center justify-center text-slate-950 font-black shadow-xl transition-all duration-75 z-10"
            >
              <Car className="w-6 h-6 text-slate-950" />
              <span className="text-[7px] font-black uppercase tracking-tighter">TRJ CAB</span>
            </div>

          </div>

          {/* D-Pad Touch Controls for Mobile / Mouse clickers */}
          <div className="flex items-center gap-4 mt-4">
            <button
              onClick={() => handleKeyDown({ key: 'ArrowLeft' } as any)}
              className="px-6 py-3 bg-slate-900 text-amber-300 rounded-2xl font-black text-sm active:scale-95 shadow-md border border-slate-800"
            >
              ◀ LEFT (A)
            </button>
            <button
              onClick={() => handleKeyDown({ key: 'ArrowRight' } as any)}
              className="px-6 py-3 bg-slate-900 text-amber-300 rounded-2xl font-black text-sm active:scale-95 shadow-md border border-slate-800"
            >
              RIGHT (D) ▶
            </button>
          </div>
        </div>

        {/* Right Info Box & Rules */}
        <div className="space-y-5">
          <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 space-y-3">
            <div className="flex items-center gap-2 text-blue-950 font-black text-sm">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Collect Points Legend</span>
            </div>
            <div className="space-y-2 text-xs font-semibold text-slate-700">
              <div className="flex items-center justify-between">
                <span>⛩️ Puri Jagannath Temple</span>
                <span className="font-bold text-emerald-600">+50 Pts</span>
              </div>
              <div className="flex items-center justify-between">
                <span>🎡 Konark Sun Temple Wheel</span>
                <span className="font-bold text-emerald-600">+30 Pts</span>
              </div>
              <div className="flex items-center justify-between">
                <span>🐬 Chilika Irrawaddy Dolphin</span>
                <span className="font-bold text-emerald-600">+25 Pts</span>
              </div>
              <div className="flex items-center justify-between">
                <span>🎁 On Arrival Welcome Kit</span>
                <span className="font-bold text-amber-600">+100 Pts</span>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 p-5 rounded-3xl border border-amber-100 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-black text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Odisha Travel Fact</span>
            </div>
            <p className="text-xs text-amber-950 font-bold leading-relaxed">
              {randomTrivia}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
