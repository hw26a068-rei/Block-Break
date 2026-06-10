/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ScoreEntry } from '../types';
import { Award, Trash2 } from 'lucide-react';

interface HighScoresProps {
  currentScore: number;
  stageReached: number;
  onClose?: () => void;
}

export const HighScores: React.FC<HighScoresProps> = ({ currentScore, stageReached, onClose }) => {
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [nameInput, setNameInput] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    const rawData = localStorage.getItem('retro_breaker_high_scores');
    if (rawData) {
      try {
        const parsed = JSON.parse(rawData) as ScoreEntry[];
        // Sort highest scores descending
        parsed.sort((a, b) => b.score - a.score);
        setScores(parsed.slice(0, 5));
      } catch (e) {
        console.error('Error loading scores:', e);
      }
    } else {
      // Default initial retro high scores lists and placeholders
      const defaults: ScoreEntry[] = [
        { name: 'KAI', score: 10000, stageReached: 6, date: '2026/06/01' },
        { name: 'ARC', score: 7500, stageReached: 4, date: '2026/06/02' },
        { name: 'NEO', score: 5000, stageReached: 3, date: '2026/06/03' },
        { name: 'CPU', score: 2500, stageReached: 1, date: '2026/06/04' },
      ];
      localStorage.setItem('retro_breaker_high_scores', JSON.stringify(defaults));
      setScores(defaults);
    }
  }, []);

  const handleRegisterScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;

    const newEntry: ScoreEntry = {
      name: nameInput.trim().toUpperCase().substring(0, 10),
      score: currentScore,
      stageReached: stageReached,
      date: new Date().toLocaleDateString('ja-JP'),
    };

    const updated = [...scores, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    localStorage.setItem('retro_breaker_high_scores', JSON.stringify(updated));
    setScores(updated);
    setHasSubmitted(true);
  };

  const handleClearScores = () => {
    if (confirm('すべての大ハイスコア記録をリセットしますか？')) {
      localStorage.removeItem('retro_breaker_high_scores');
      setScores([]);
    }
  };

  // Check if current score deserves a placement in top 5 list
  const isEligible = currentScore > 0 && !hasSubmitted && (
    scores.length < 5 || currentScore > scores[scores.length - 1]?.score
  );

  return (
    <div className="w-full bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-3xl p-6 font-sans shadow-lg">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
        <h3 className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 tracking-wider uppercase flex items-center gap-2">
          <Award size={16} className="text-blue-400" />
          ハイスコア・ランキング (LEADERBOARD)
        </h3>
        {scores.length > 0 && (
          <button
            onClick={handleClearScores}
            id="clear-scores-btn"
            className="text-zinc-500 hover:text-rose-400 transition"
            title="ランキング消去"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {isEligible && (
        <form onSubmit={handleRegisterScore} id="score-submit-form" className="mb-6 p-4 bg-white/5 border border-white/10 rounded-2xl shadow-inner">
          <p className="text-[11px] text-purple-300 mb-2.5 font-bold animate-pulse">
            🎉 ランキング圏内です！お名前を入力してください（英数字10文字まで）:
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="あなたのニックネーム"
              maxLength={10}
              id="ranking-name-input"
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 uppercase font-sans"
            />
            <button
              type="submit"
              id="ranking-submit-btn"
              className="px-4 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-md"
            >
              登録する
            </button>
          </div>
        </form>
      )}

      {scores.length === 0 ? (
        <p className="text-xs text-zinc-500 text-center py-4">スコア記録がありません。</p>
      ) : (
        <div className="space-y-1.5">
          <div className="grid grid-cols-[30px_1fr_60px_60px] text-zinc-500 text-[10px] uppercase font-bold tracking-wider pb-1.5 border-b border-white/5">
            <span>順位</span>
            <span>名前</span>
            <span className="text-right">到達STG</span>
            <span className="text-right">スコア</span>
          </div>
          {scores.map((entry, index) => {
            const colors = [
              'text-blue-400 font-extrabold', // rank #1
              'text-indigo-300 font-bold',    // rank #2
              'text-purple-300 font-bold',    // rank #3
              'text-zinc-300 font-semibold'   // others
            ];
            const rColor = colors[index] || 'text-zinc-400';
            return (
              <div 
                key={`${entry.name}-${entry.score}-${index}`} 
                className={`grid grid-cols-[30px_1fr_60px_60px] text-xs py-1.5 hover:bg-white/[0.03] rounded-xl px-2 transition duration-150 items-center ${rColor}`}
              >
                <span className="font-mono text-zinc-500 text-[11px]">#{index + 1}</span>
                <span className="truncate uppercase tracking-wide">{entry.name}</span>
                <span className="text-right text-[10px] text-zinc-500 font-mono">STG {entry.stageReached}</span>
                <span className="text-right font-mono">{entry.score.toLocaleString()}</span>
              </div>
            );
          })}
        </div>
      )}

      {onClose && (
        <button
          onClick={onClose}
          id="close-high-scores-btn"
          className="mt-6 w-full text-center py-2.5 border border-white/10 rounded-2xl text-xs text-zinc-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
        >
          メニューへ戻る
        </button>
      )}
    </div>
  );
};
