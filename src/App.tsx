/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, Stage } from './types';
import { STAGES } from './data/stages';
import { RetroCRT } from './components/RetroCRT';
import { GameCanvas } from './components/GameCanvas';
import { HighScores } from './components/HighScores';
import { audio } from './utils/audio';
import { Gamepad2, Award, RefreshCw, ChevronRight, Volume2, ShieldAlert, Heart, Star, Sparkles, BookOpen, X, Home } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [showSpecialBricks, setShowSpecialBricks] = useState(false);
  const [showSpecialItems, setShowSpecialItems] = useState(false);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [highScore, setHighScore] = useState(0);

  // Sync highest score from local storage
  useEffect(() => {
    const rawData = localStorage.getItem('retro_breaker_high_scores');
    if (rawData) {
      try {
        const parsed = JSON.parse(rawData);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const max = Math.max(...parsed.map(p => p.score));
          setHighScore(max);
        }
      } catch (e) {
        console.error('Error parsing high scores', e);
      }
    } else {
      setHighScore(10000); // Default leaderboard high score
    }
  }, [gameState]);

  const currentStage: Stage = STAGES[currentStageIndex] || STAGES[0];

  const handleStartGame = (stageIdx: number = 0) => {
    // Sound initialize upon interaction
    audio.playPaddleHit();
    
    setCurrentStageIndex(stageIdx);
    setScore(0);
    setLives(3);
    setGameState(GameState.PLAYING);
  };

  const handleStageClear = () => {
    // Stage clear logic
    // Add bonus score for remaining lives
    setScore((prev) => prev + lives * 500);
  };

  const handleNextStage = () => {
    audio.playPaddleHit();
    if (currentStageIndex + 1 < STAGES.length) {
      setCurrentStageIndex((prev) => prev + 1);
      setGameState(GameState.PLAYING);
    } else {
      // Victory / Finished all Stages! Automatically return to home screen
      setGameState(GameState.START);
      setCurrentStageIndex(0);
    }
  };

  const handleBackToMenu = () => {
    audio.playPaddleHit();
    setGameState(GameState.START);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col justify-between p-4 md:p-8 selection:bg-purple-500/30 selection:text-white relative overflow-hidden font-sans">
      
      {/* Decorative ambient color spots floating behind everything for the Frosted look */}
      <div className="absolute inset-0 opacity-30 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600 rounded-full blur-[140px]" />
      </div>

      {/* Modern High-End Frosted Glass header */}
      <header className="max-w-4xl mx-auto w-full flex justify-between items-end pb-6 border-b border-white/10 mb-6 z-10 relative">
        <div className="flex items-center gap-3">
          <Gamepad2 className="text-blue-400 animate-pulse" size={28} />
          <div>
            <h1 className="text-lg md:text-xl font-bold tracking-normal text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 font-arcade">
              RETRO BREAKER
            </h1>
            <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mt-1">
              Arcade Protocol v2.4.0
            </p>
          </div>
        </div>
        
        {/* Dynamic Glass Top Indicators HUD */}
        <div className="flex gap-6 items-center bg-white/5 backdrop-blur-xl border border-white/10 px-5 py-2 rounded-2xl">
          <div className="text-center font-mono">
            <p className="text-[9px] text-zinc-400 uppercase font-bold tracking-widest">Stage</p>
            <p className="text-lg font-bold leading-none text-blue-400 mt-0.5">0{currentStage.stageNumber}</p>
          </div>
          <div className="h-6 w-px bg-white/10" />
          <div className="text-center font-mono">
            <p className="text-[9px] text-zinc-400 uppercase font-bold tracking-widest">High Score</p>
            <p className="text-xs font-semibold text-purple-300 mt-0.5">{highScore.toLocaleString()}</p>
          </div>
        </div>
      </header>

      {/* Main Arcade Frame and CRT Glass Screen Wrapper */}
      <main className="flex-1 flex items-center justify-center w-full my-auto z-10 relative">
        <RetroCRT>
          <AnimatePresence mode="wait">
            
            {/* 1. START STATE OVERLAY COVERS */}
            {gameState === GameState.START && (
              <motion.div
                key="start-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col flex-1 font-sans"
                id="start-screen-panel"
              >
                {/* Neon title banner */}
                <div className="text-center my-6">
                  <motion.h2 
                    className="text-4xl md:text-5.5xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-500 font-dot"
                    animate={{ scale: [1, 1.01, 1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    レトロ・ブロック崩し
                  </motion.h2>
                  <p className="text-[10px] text-zinc-400 tracking-[0.15em] font-arcade mt-3.5 uppercase">
                    STYLISH GLASSMORPHIC BREAKER
                  </p>
                </div>

                {/* Grid setup for Stage Select is on the left & Leaderboard is on the right */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch mt-4 flex-1">
                  
                  {/* Left Column: Stages Selector Selection */}
                  <div className="flex flex-col justify-between bg-white/[0.04] backdrop-blur-md p-5 rounded-3xl border border-white/10 shadow-lg">
                    <div>
                      <h3 className="text-xs text-blue-400 font-bold tracking-wider mb-3 flex items-center gap-1.5 uppercase font-sans">
                        <Star size={14} className="animate-spin-slow text-blue-400" />
                        ステージ選択 (SELECT STAGE)
                      </h3>
                      <p className="text-[11px] text-zinc-400 leading-relaxed mb-4">
                        全6種類の美しいレイアウト。後半に進むほどベーススピードと衝突角度が変化し、難易度がアップします。
                      </p>
                    </div>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {STAGES.map((stg, idx) => (
                        <button
                          key={stg.stageNumber}
                          onClick={() => handleStartGame(idx)}
                          id={`stage-select-btn-${stg.stageNumber}`}
                          className="w-full text-left p-2.5 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.08] hover:border-blue-500/30 flex items-center justify-between group transition duration-300"
                        >
                          <div>
                            <div className="text-xs font-bold text-white group-hover:text-blue-400 transition flex items-center gap-2">
                              <span className="text-[9px] bg-white/10 text-zinc-300 px-1.5 py-0.5 rounded font-mono font-normal">
                                STG {stg.stageNumber}
                              </span>
                              {stg.name}
                            </div>
                            <div className="text-[9px] text-zinc-500 truncate mt-1">
                              {stg.description}
                            </div>
                          </div>
                          <ChevronRight size={14} className="text-zinc-600 group-hover:text-blue-400 transform group-hover:translate-x-0.5 transition" />
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => handleStartGame(0)}
                      id="quick-start-btn"
                      className="w-full mt-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-black tracking-wider text-xs rounded-2xl shadow-[0_8px_20px_rgba(59,130,246,0.3)] transition duration-300 transform active:scale-98 cursor-pointer text-center font-bold"
                    >
                      GAME START (ステージ1から開始)
                    </button>

                    <div className="grid grid-cols-2 gap-2 mt-2.5">
                      <button
                        onClick={() => {
                          audio.playPaddleHit();
                          setShowSpecialBricks(true);
                        }}
                        id="view-special-bricks-btn"
                        className="py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 font-bold tracking-wide text-[10px] sm:text-xs rounded-2xl transition duration-300 transform active:scale-98 cursor-pointer text-center flex items-center justify-center gap-1.5"
                      >
                        <BookOpen size={13} className="text-purple-400" />
                        <span>特殊ブロック一覧</span>
                      </button>

                      <button
                        onClick={() => {
                          audio.playPaddleHit();
                          setShowSpecialItems(true);
                        }}
                        id="view-special-items-btn"
                        className="py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 font-bold tracking-wide text-[10px] sm:text-xs rounded-2xl transition duration-300 transform active:scale-98 cursor-pointer text-center flex items-center justify-center gap-1.5"
                      >
                        <Sparkles size={13} className="text-cyan-400" />
                        <span>特殊アイテム一覧</span>
                      </button>
                    </div>
                  </div>

                  {/* Right Column: High scores rankings panel */}
                  <div className="flex flex-col justify-between">
                    <HighScores currentScore={0} stageReached={1} />
                  </div>
                </div>
              </motion.div>
            )}

            {/* 2. ACTIVE PLAYING OR PAUSED HUD/CANVAS BLOCK */}
            {(gameState === GameState.PLAYING || gameState === GameState.PAUSED) && (
              <motion.div
                key="playing-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col flex-1"
                id="playing-arena-panel"
              >
                {/* HUD Board with Glassmorphism Theme */}
                <div className="flex items-center justify-between mb-4 bg-white/[0.04] backdrop-blur-md p-3 rounded-2xl border border-white/10 font-sans shadow-md">
                  {/* Left stats: Lives */}
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest">LIVES // 残機</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        {Array.from({ length: Math.max(0, lives) }).map((_, index) => (
                          <Heart 
                            key={`heart-${index}`} 
                            size={14} 
                            className="fill-pink-500 text-pink-500 animate-pulse" 
                            style={{ animationDelay: `${index * 150}ms` }}
                          />
                        ))}
                        {lives <= 0 && <span className="text-[10px] text-rose-500 font-bold tracking-widest uppercase">CRITICAL DEFICIT</span>}
                      </div>
                    </div>
                  </div>

                  {/* Center stats: Stage Info */}
                  <div className="text-center px-4 py-1.5 bg-white/5 rounded-xl border border-white/5 hidden sm:block">
                    <div className="text-[10px] text-blue-400 font-bold tracking-wider">
                      STG 0{currentStage.stageNumber} : {currentStage.name}
                    </div>
                    <div className="text-[8px] text-zinc-500 truncate max-w-[200px] mt-0.5">
                      {currentStage.description}
                    </div>
                  </div>

                  {/* Right stats: Scores */}
                  <div className="text-right font-mono">
                    <div className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest font-sans">SCORE // 得点</div>
                    <div className="text-sm font-bold text-purple-300 px-3 py-0.5 rounded-lg bg-white/5 border border-white/5 inline-block min-w-[80px] mt-1 text-center">
                      {score.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Canvas module */}
                <GameCanvas
                  stage={currentStage}
                  lives={lives}
                  score={score}
                  highScore={highScore}
                  gameState={gameState}
                  setScore={setScore}
                  setLives={setLives}
                  setGameState={setGameState}
                  onStageClear={handleStageClear}
                  onGameOver={() => {}}
                />
              </motion.div>
            )}

            {/* 3. STAGE CLEAR SCREEN */}
            {gameState === GameState.STAGE_CLEAR && (
              <motion.div
                key="stage-clear-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center flex-1 text-center py-10 font-sans"
                id="stage-clear-panel"
              >
                <div className="relative mb-6">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.2, 1] }}
                    transition={{ duration: 0.5 }}
                    className="p-4 bg-gradient-to-tr from-blue-500/10 to-teal-400/10 border border-teal-500/20 rounded-full inline-block text-teal-400 mb-2 shadow-[0_0_20px_rgba(45,212,191,0.15)]"
                  >
                    <Sparkles className="animate-spin-slow" size={48} />
                  </motion.div>
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-400 tracking-normal mb-3.5 font-arcade">
                  STAGE {currentStage.stageNumber} CLEAR!
                </h2>
                <p className="text-xs text-zinc-400 font-dot tracking-wide mb-6">
                  ミッション成功、ガラスポータルを展開中
                </p>

                <div className="max-w-sm w-full bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-3xl mb-8 space-y-3 font-sans text-left">
                  <div className="flex justify-between text-xs text-zinc-400 border-b border-white/5 pb-2">
                    <span>ステージスコア:</span>
                    <span className="text-white font-bold">{score.toLocaleString()} pts</span>
                  </div>
                  <div className="flex justify-between text-xs text-zinc-400 border-b border-white/5 pb-2">
                    <span>残機ライフボーナス (x500):</span>
                    <span className="text-teal-300 font-bold">+{(lives * 500).toLocaleString()} pts</span>
                  </div>
                  <div className="flex justify-between text-sm text-white pt-1">
                    <span className="font-semibold">総合合計スコア:</span>
                    <span className="text-purple-300 font-black">{(score + lives * 500).toLocaleString()} pts</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
                  <button
                    onClick={handleNextStage}
                    id="next-stage-btn"
                    className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-400 hover:to-teal-400 text-white font-black text-xs rounded-2xl tracking-wider shadow-[0_4px_15px_rgba(20,184,166,0.25)] transition duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {currentStageIndex + 1 < STAGES.length ? (
                      <>
                        <span>NEXT STAGE (次へ)</span>
                        <ChevronRight size={14} />
                      </>
                    ) : (
                      <>
                        <span>ALL STAGES CLEAR (ホームへ)</span>
                        <Home size={14} />
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleBackToMenu}
                    id="menu-from-clear-btn"
                    className="px-6 py-3 border border-white/10 hover:bg-white/10 text-zinc-200 font-semibold text-xs rounded-2xl transition cursor-pointer"
                  >
                    メインメニュー
                  </button>
                </div>
              </motion.div>
            )}

            {/* 4. GAME OVER SCREEN */}
            {gameState === GameState.GAME_OVER && (
              <motion.div
                key="game-over-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col flex-1 font-sans"
                id="game-over-panel"
              >
                <div className="text-center my-4">
                  <span className="text-[10px] bg-rose-500/10 border border-rose-500/20 text-rose-400 px-3 py-1 rounded-full uppercase font-dot font-bold animate-pulse inline-block">
                    MISSION FAILURE // 残機ゼロ
                  </span>
                  <h2 className="text-3.5xl md:text-4.5xl font-bold text-rose-500 tracking-normal mt-3 mb-2 font-arcade">
                    GAME OVER
                  </h2>
                  <p className="text-xs text-zinc-400 font-dot">
                    得点記録を保存し、より高い高みへ再挑戦しよう
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch flex-1 mt-4">
                  {/* Left panel shows user achievements */}
                  <div className="flex flex-col justify-between bg-white/[0.04] backdrop-blur-md border border-white/10 p-5 rounded-3xl text-left font-sans shadow-lg">
                    <div>
                      <h3 className="text-xs text-zinc-400 font-bold mb-4 uppercase tracking-wider pb-1.5 border-b border-white/5">
                        リザルト概要 (RESULTS)
                      </h3>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">FINAL SCORE / 最終スコア</div>
                          <div className="text-3xl font-black text-purple-300 tracking-wider mt-1">
                            {score.toLocaleString()}<span className="text-xs text-zinc-400 font-semibold ml-1">pts</span>
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold font-sans">STAGE REACHED / 到達ステージ</div>
                          <div className="text-sm font-bold text-white mt-1 flex items-center gap-2">
                            <span className="bg-white/10 text-zinc-300 px-2 py-0.5 rounded text-xs">
                              STAGE {currentStage.stageNumber}
                            </span>
                            <span className="text-zinc-400 text-xs truncate font-normal">
                              {currentStage.name}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mt-8">
                      <button
                        onClick={() => handleStartGame(currentStageIndex)}
                        id="retry-stage-btn"
                        className="w-full py-3 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white font-black text-xs rounded-2xl tracking-wider shadow-[0_6px_18px_rgba(244,63,94,0.3)] transition duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw size={14} className="animate-spin-slow" />
                        <span>RETRY STAGE {currentStage.stageNumber}</span>
                      </button>
                      
                      <button
                        onClick={handleBackToMenu}
                        id="return-menu-btn"
                        className="w-full py-2.5 border border-white/10 hover:bg-white/10 text-zinc-200 font-semibold text-xs rounded-2xl transition cursor-pointer"
                      >
                        メインメニューへ戻る
                      </button>
                    </div>
                  </div>

                  {/* Right panel submits / views scoreboard lists */}
                  <div className="flex flex-col justify-between">
                    <HighScores currentScore={score} stageReached={currentStage.stageNumber} />
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </RetroCRT>
      </main>

      {/* Retro bottom footnoting */}
      <footer className="max-w-4xl mx-auto w-full text-center py-6 border-t border-white/10 text-[10px] text-zinc-500 font-sans tracking-wide mt-6">
        <p>© 2026 RETRO BREAKER. POWERED BY WEB AUDIO SYNTH & HIGH RESOLUTION CANVAS ENGINE.</p>
        <p className="mt-1 text-zinc-600">左右キー / マウス移動 ＝ パドル移動 ｜ スペースバー / クリック ＝ ボール発射 ｜ [P] ＝ 一時停止</p>
      </footer>

      {/* Special Bricks Info Modal */}
      <AnimatePresence>
        {showSpecialBricks && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setShowSpecialBricks(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="w-full max-w-lg bg-zinc-950/95 border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden text-left"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-white/10 mb-4 font-sans">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-yellow-400" size={18} />
                  <h3 className="text-sm font-bold tracking-wider font-sans text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 uppercase">
                    SPECIAL BRICKS // 特殊ブロック一覧
                  </h3>
                </div>
                <button
                  onClick={() => setShowSpecialBricks(false)}
                  className="p-1 px-2 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition duration-200 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Grid content for brick descriptors */}
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {/* 1. NORMAL */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-16 h-8 rounded flex-shrink-0 border border-emerald-500 bg-emerald-600/60 shadow-[0_0_8px_rgba(16,185,129,0.3)] flex items-center justify-center text-[10px] font-mono font-bold">
                    1 HIT
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      ノーマル・クラス <span className="text-[10px] text-zinc-500 font-mono font-normal">NORMAL</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      1回ボールを当てるだけで崩れる標準的なブロック。壊すとランダムで様々なパワーアップアイテムをドロップします。
                    </p>
                  </div>
                </div>

                {/* 2. MEDIUM */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-16 h-8 rounded flex-shrink-0 border border-blue-500 bg-blue-600/60 shadow-[0_0_8px_rgba(59,130,246,0.3)] flex items-center justify-center text-[10px] font-mono font-bold">
                    2 HITS
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      重装アーマー・クラス <span className="text-[10px] text-zinc-500 font-mono font-normal">MEDIUM</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      2回ヒットさせることで崩壊する高耐久ブロック。1発当てると表面にリアルなクラック（ヒビ割れ）が入ります。
                    </p>
                  </div>
                </div>

                {/* 3. HARD */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-16 h-8 rounded flex-shrink-0 border border-purple-500 bg-purple-600/60 shadow-[0_0_8px_rgba(168,85,247,0.3)] flex items-center justify-center text-[10px] font-mono font-bold">
                    3 HITS
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      フォートレス・クラス <span className="text-[10px] text-zinc-500 font-mono font-normal">HARD</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      3回当てて崩壊する要塞級ブロック。得られる得点が通常の3倍ですが、高い耐久力を誇ります。
                    </p>
                  </div>
                </div>

                {/* 4. GOLD */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-16 h-8 rounded flex-shrink-0 border border-yellow-500 bg-[#d9ba40]/50 shadow-[0_0_8px_rgba(217,186,64,0.3)] flex items-center justify-center text-[10px] font-mono font-bold text-yellow-100">
                    UNBREAK
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-yellow-300 flex items-center gap-2">
                      メタル・ブロック <span className="text-[10px] text-zinc-500 font-mono font-normal">GOLDEN</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      破壊不可能な特殊合金ブロック。ボールは跳ね返るだけで壊せません。メタル以外のすべてのブロックを崩せばステージクリアになります。
                    </p>
                  </div>
                </div>

                {/* 5. EXPLOSIVE */}
                <div className="flex gap-4 p-3 bg-rose-500/5 border border-rose-500/10 rounded-2xl items-center font-sans">
                  <div className="w-16 h-8 rounded flex-shrink-0 border border-rose-500 bg-rose-600/70 shadow-[0_0_12px_rgba(244,63,94,0.4)] flex items-center justify-center text-[10px] font-mono font-black animate-pulse text-white">
                    BOOM!!
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-rose-400 flex items-center gap-2">
                      爆破・ブロック <span className="text-[10px] text-zinc-500 font-mono font-normal">EXPLOSIVE</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      衝撃で大爆破を起こすニトロ・ブロック。ヒットすると美麗な粒子アニメーションとともに周囲一帯のブロックを連鎖的に一斉吹き飛ばし破壊します！
                    </p>
                  </div>
                </div>
              </div>

              {/* Close CTA */}
              <div className="mt-5 pt-3 border-t border-white/5 text-right font-sans">
                <button
                  onClick={() => setShowSpecialBricks(false)}
                  className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 font-bold text-xs text-white rounded-xl transition duration-200 cursor-pointer"
                >
                  確認完了 (CLOSE)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Special Items Info Modal */}
      <AnimatePresence>
        {showSpecialItems && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setShowSpecialItems(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="w-full max-w-lg bg-zinc-950/95 border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden text-left"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-white/10 mb-4 font-sans">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-cyan-400" size={18} />
                  <h3 className="text-sm font-bold tracking-wider font-sans text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 uppercase">
                    SPECIAL ITEMS // 特殊アイテム一覧
                  </h3>
                </div>
                <button
                  onClick={() => setShowSpecialItems(false)}
                  className="p-1 px-2 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition duration-200 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Scrollable list of items */}
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {/* 1. Multi-Ball */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 border border-blue-500 bg-blue-600/20 flex items-center justify-center text-xs font-mono font-bold text-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.2)]">
                    3B
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      マルチボール <span className="text-[10px] text-zinc-500 font-mono font-normal">MULTI-BALL</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      ボールが一気に3つに分裂します。フィールド上に複数のボールをキープすることで、ブロックを効率よく崩壊させられます。
                    </p>
                    <p className="text-[10px] text-blue-400 font-bold mt-1">
                      ⌛ 効果：即時発動・永続（ボールを落とすまで）
                    </p>
                  </div>
                </div>

                {/* 2. Expand */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 border border-emerald-500 bg-emerald-600/20 flex items-center justify-center text-xs font-mono font-bold text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                    ↔
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      パドル拡大 <span className="text-[10px] text-zinc-500 font-mono font-normal">EXPAND PADDLE</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      自機パドルの横幅が広がります。ボールの跳ね返し作業が格段にイージーになり、防御能力が大きく向上します。
                    </p>
                    <p className="text-[10px] text-emerald-400 font-bold mt-1">
                      ⌛ 効果時間：約 7.5 秒 (450フレーム)
                    </p>
                  </div>
                </div>

                {/* 3. Laser */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 border border-yellow-500 bg-yellow-600/20 flex items-center justify-center text-xs font-mono font-bold text-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.2)]">
                    L
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      レーザー連射 <span className="text-[10px] text-zinc-500 font-mono font-normal">LASER WEAPONS</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      パドル両端に強力なレーザー火器を搭載します。<strong>[Space]キー</strong>または任意の場所を<strong>クリック/長押し</strong>で、弾幕を連射して邪魔なブロックを一網打尽にします。
                    </p>
                    <p className="text-[10px] text-yellow-400 font-bold mt-1">
                      ⌛ 効果時間：約 7.5 秒 (450フレーム)
                    </p>
                  </div>
                </div>

                {/* 4. Springy */}
                <div className="flex gap-4 p-3 bg-pink-500/5 border border-pink-500/10 rounded-2xl items-center font-sans">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 border border-pink-500 bg-pink-600/20 flex items-center justify-center text-xs font-mono font-bold text-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.2)] animate-pulse">
                    M
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-pink-300 flex items-center gap-2">
                      スプリングパドル <span className="text-[10px] text-zinc-500 font-mono font-normal">SPRINGY PADDLE</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      自機に極彩色のスプリング装置を搭載。ボールを反射するとき、華やかなピンクの粒子エフェクトが周囲に弾け、反射ボーナス得点を獲得。
                    </p>
                    <p className="text-[10px] text-pink-400 font-bold mt-1">
                      ⌛ 効果時間：永続（ステージクリアまたはミスするまで）
                    </p>
                  </div>
                </div>

                {/* 5. Shield */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 border border-purple-500 bg-purple-600/20 flex items-center justify-center text-xs font-mono font-bold text-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.2)]">
                    ⛨
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      ボトムシールド <span className="text-[10px] text-zinc-500 font-mono font-normal">SAFETY BARRIER</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      最下部ラインに一度だけ有効なセーフティネット（保護光幕）を設置します。ボールが落下したピンチの際に、緊急救済しボールを上方に打ち返します。
                    </p>
                    <p className="text-[10px] text-purple-400 font-bold mt-1">
                      ⌛ 効果：1回使い切り（ボールを1回救助するまで永続保護）
                    </p>
                  </div>
                </div>

                {/* 6. Slow */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 border border-cyan-400 bg-cyan-600/20 flex items-center justify-center text-xs font-mono font-bold text-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.2)]">
                    S
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      スローボール <span className="text-[10px] text-zinc-500 font-mono font-normal">SLOW DOWN</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      すべての有効なボールの移動スピードが一定時間大幅に減少します。スピードパニックから脱出し、狙いすましたコントロールショットが可能になります。
                    </p>
                    <p className="text-[10px] text-cyan-400 font-bold mt-1">
                      ⌛ 効果：永続（反対スピードアイテム獲得またはミスするまで）
                    </p>
                  </div>
                </div>

                {/* 7. Extra Life */}
                <div className="flex gap-4 p-3 bg-rose-500/5 border border-rose-500/10 rounded-2xl items-center font-sans">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 border border-rose-500 bg-rose-600/20 flex items-center justify-center text-xs font-mono font-bold text-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.2)]">
                    ❤
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-rose-400 flex items-center gap-2">
                      残機アップ <span className="text-[10px] text-zinc-500 font-mono font-normal">EXTRA LIFE</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      プレイヤーのライフ（残機）が 1 回復（最大 5 回まで増殖可能）します。長期戦での安心感を担保する最重要アドバンテージ。
                    </p>
                    <p className="text-[10px] text-rose-400 font-bold mt-1">
                      ⌛ 効果：即時発動・永続
                    </p>
                  </div>
                </div>

                {/* 8. Shrink */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 border border-orange-500 bg-orange-600/20 flex items-center justify-center text-xs font-mono font-bold text-orange-400 shadow-[0_0_8px_rgba(249,115,22,0.2)]">
                    →←
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      パドル縮小 (デバフ) <span className="text-[10px] text-zinc-500 font-mono font-normal">SHRINK PADDLE</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      パドルの横幅が一時的に狭まるバッドステータス。ボールの落下リスクが増えるため、集中した超精密な操作が必要となります。
                    </p>
                    <p className="text-[10px] text-orange-400 font-bold mt-1">
                      ⌛ 効果：永続（『パドル拡大』アイテムを獲得するまで）
                    </p>
                  </div>
                </div>

                {/* 9. Fast */}
                <div className="flex gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-2xl items-center font-sans">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 border border-red-500 bg-red-600/20 flex items-center justify-center text-xs font-mono font-bold text-red-500 shadow-[0_0_8px_rgba(239,68,68,0.2)]">
                    F
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      ボール加速 (デバフ) <span className="text-[10px] text-zinc-500 font-mono font-normal">FAST BALL</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      すべての有効なボール的の移動スピードが高速化します。パドル移動が追いつきにくくなり、極限の状態を強いられるサバイバル・デバフアイテムです。
                    </p>
                    <p className="text-[10px] text-red-400 font-bold mt-1">
                      ⌛ 効果：永続（次の速度変更アイテム獲得またはボール消失まで）
                    </p>
                  </div>
                </div>
              </div>

              {/* Close CTA */}
              <div className="mt-5 pt-3 border-t border-white/5 text-right font-sans">
                <button
                  onClick={() => setShowSpecialItems(false)}
                  className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 font-bold text-xs text-white rounded-xl transition duration-200 cursor-pointer"
                >
                  確認完了 (CLOSE)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
