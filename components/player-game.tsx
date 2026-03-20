"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  getGameById,
  getCurrentQuestion,
  submitAnswer,
  getLeaderboard,
} from "@/app/actions/games";
import { Game, Question } from "@/db/schema";

interface PlayerGameProps {
  gameId: string;
  playerId: string;
  nickname: string;
}

interface Answer {
  id: string;
  text: string;
  color: string;
  isCorrect: boolean;
}

const ANSWER_COLORS = [
  { bg: "#ff0040", border: "#ff3366", shadow: "#ff0040" },
  { bg: "#0088ff", border: "#33aaff", shadow: "#0088ff" },
  { bg: "#ffcc00", border: "#ffdd33", shadow: "#ffcc00" },
  { bg: "#00ff88", border: "#33ffaa", shadow: "#00ff88" },
];

export function PlayerGame({ gameId, playerId, nickname }: PlayerGameProps) {
  const [game, setGame] = useState<Game | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<
    (Question & { answers: Answer[] }) | null
  >(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [answerResult, setAnswerResult] = useState<{
    correct: boolean;
    pointsEarned: number;
  } | null>(null);
  const [leaderboard, setLeaderboard] = useState<
    { id: string; nickname: string; score: number }[]
  >([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const startTimeRef = useRef<number>(0);
  const [timeLeft, setTimeLeft] = useState(0);

  const loadGameState = useCallback(async () => {
    const gameData = await getGameById(gameId);
    if (!gameData) return;
    setGame(gameData);

    if (!gameData.isActive) {
      setIsGameOver(true);
      setHasAnswered(false);
      setAnswerResult(null);
      const lb = await getLeaderboard(gameId);
      setLeaderboard(lb.map((p) => ({ ...p, score: p.score ?? 0 })));
      return;
    }

    const question = await getCurrentQuestion(
      gameId,
      gameData.currentQuestionIndex ?? 0
    );
    if (question) {
      setCurrentQuestion(question as Question & { answers: Answer[] });
      setHasAnswered(false);
      setAnswerResult(null);
      const now = Date.now();
      setStartTime(now);
      startTimeRef.current = now;
      setTimeLeft(question.timeLimit ?? 30);
    }
  }, [gameId]);

  useEffect(() => {
    loadGameState();

    const supabase = createClient();
    const channel = supabase
      .channel(`player-game-${gameId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "games",
          filter: `id=eq.${gameId}`,
        },
        () => {
          loadGameState();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameId, loadGameState]);

  // Timer
  useEffect(() => {
    if (!currentQuestion || hasAnswered) return;
    
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const questionTimeLimit = currentQuestion.timeLimit ?? 30;
      const remaining = Math.max(0, questionTimeLimit - elapsed);
      setTimeLeft(remaining);
      
      if (remaining <= 0) {
        clearInterval(timer);
      }
    }, 100);

    return () => clearInterval(timer);
  }, [currentQuestion, hasAnswered, startTime]);

  const handleAnswer = async (answerId: string) => {
    if (hasAnswered || !currentQuestion) return;

    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    const result = await submitAnswer(
      playerId,
      currentQuestion.id,
      answerId,
      timeTaken
    );

    setHasAnswered(true);
    setAnswerResult(result);
  };

  if (isGameOver) {
    const playerRank = leaderboard.findIndex((p) => p.id === playerId) + 1;
    const playerScore = leaderboard.find((p) => p.id === playerId)?.score ?? 0;

    return (
      <div className="min-h-screen retro-grid px-4 py-8">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="mb-8">
            <div className="inline-block px-6 py-2 border-4 border-neon-yellow mb-4">
              <span className="arcade-title text-neon-yellow text-xl">GAME OVER</span>
            </div>
            <h2 className="arcade-title text-neon-pink text-3xl mb-4">
              THANKS FOR PLAYING!
            </h2>
            <p className="font-terminal text-neon-cyan text-xl mb-2">
              PLAYER: <span className="text-neon-pink">{nickname}</span>
            </p>
            <p className="font-terminal text-muted-foreground text-lg">
              FINAL SCORE: <span className="score-display">{playerScore.toString().padStart(6, "0")}</span>
            </p>
          </div>

          {playerRank > 0 && (
            <div className="arcade-card p-6 mb-8">
              <p className="arcade-title text-neon-cyan text-lg mb-2">
                YOU RANKED
              </p>
              <p className="arcade-title text-neon-yellow text-4xl">
                #{playerRank}
              </p>
              <p className="font-terminal text-muted-foreground mt-2">
                OUT OF {leaderboard.length} PLAYERS
              </p>
            </div>
          )}

          <div className="arcade-card p-6">
            <h3 className="arcade-title text-neon-cyan text-sm mb-4">FINAL STANDINGS</h3>
            <div className="space-y-2">
              {leaderboard.slice(0, 5).map((player, index) => (
                <div
                  key={player.id}
                  className={`high-score-row flex justify-between items-center p-3 border-2 ${
                    player.id === playerId ? "border-neon-pink bg-neon-pink/10" : "border-muted"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="arcade-title text-muted-foreground text-xs">
                      #{index + 1}
                    </span>
                    <span className={`arcade-title text-sm ${
                      player.id === playerId ? "text-neon-pink" : "text-neon-cyan"
                    }`}>
                      {player.nickname}
                    </span>
                  </div>
                  <span className="score-display">
                    {player.score.toString().padStart(6, "0")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!game || !currentQuestion) {
    return (
      <div className="min-h-screen retro-grid flex items-center justify-center px-4">
        <div className="text-center">
          <div className="inline-block px-6 py-2 border-4 border-neon-cyan mb-6">
            <span className="arcade-title text-neon-cyan text-lg">WAITING</span>
          </div>
          <h1 className="arcade-title text-neon-pink text-2xl mb-4">
            WAITING FOR HOST...
          </h1>
          <p className="font-terminal text-muted-foreground text-lg mb-8">
            THE GAME WILL START SOON
          </p>
          <div className="flex justify-center gap-3">
            <div className="w-4 h-4 bg-neon-pink animate-pulse" />
            <div className="w-4 h-4 bg-neon-cyan animate-pulse" style={{ animationDelay: "0.2s" }} />
            <div className="w-4 h-4 bg-neon-green animate-pulse" style={{ animationDelay: "0.4s" }} />
          </div>
          <p className="font-terminal text-neon-cyan mt-8">
            PLAYING AS: <span className="text-neon-pink">{nickname}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen retro-grid px-4 py-4">
      <div className="container mx-auto max-w-2xl">
        {/* Player Info Bar */}
        <div className="flex justify-between items-center mb-6 p-4 arcade-card">
          <div>
            <span className="arcade-title text-muted-foreground text-[8px] block mb-1">PLAYER</span>
            <span className="font-terminal text-neon-pink text-lg">{nickname}</span>
          </div>
          <div className="text-right">
            <span className="arcade-title text-muted-foreground text-[8px] block mb-1">TIME</span>
            <span className={`font-terminal text-2xl ${timeLeft <= 5 ? "text-neon-red animate-pulse" : "text-neon-cyan"}`}>
              {timeLeft}s
            </span>
          </div>
        </div>

        {!hasAnswered ? (
          <div className="arcade-card p-6">
            {/* Question */}
            <div className="text-center mb-8">
              <div className="inline-block px-4 py-1 border-2 border-neon-yellow mb-4">
                <span className="arcade-title text-neon-yellow text-[10px]">QUESTION</span>
              </div>
              <h2 className="arcade-title text-neon-cyan text-lg md:text-xl">
                {currentQuestion.text}
              </h2>
            </div>

            {/* Timer Bar */}
            <div className="mb-8">
              <div className="h-4 bg-muted border-2 border-muted-foreground relative overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-neon-cyan to-neon-green transition-all duration-100"
                  style={{ width: `${(timeLeft / (currentQuestion.timeLimit || 30)) * 100}%` }}
                />
              </div>
            </div>

            {/* Answer Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentQuestion.answers.map((answer, index) => (
                <button
                  key={answer.id}
                  onClick={() => handleAnswer(answer.id)}
                  disabled={timeLeft <= 0}
                  className="p-6 text-center border-4 text-white transition-all duration-100 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ 
                    backgroundColor: ANSWER_COLORS[index]?.bg || answer.color,
                    borderColor: ANSWER_COLORS[index]?.border || answer.color,
                    boxShadow: `0 0 20px ${ANSWER_COLORS[index]?.shadow || answer.color}`
                  }}
                >
                  <span className="arcade-title text-white text-sm">
                    {answer.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            {answerResult ? (
              <div>
                {answerResult.correct ? (
                  <div className="mb-6">
                    <div className="w-24 h-24 mx-auto border-4 border-neon-green rounded-full flex items-center justify-center mb-4" style={{ boxShadow: "0 0 30px #39ff14" }}>
                      <span className="arcade-title text-neon-green text-3xl">✓</span>
                    </div>
                    <h2 className="arcade-title text-neon-green text-3xl mb-2">
                      CORRECT!
                    </h2>
                    <p className="font-terminal text-neon-green text-xl">
                      +{answerResult.pointsEarned} POINTS!
                    </p>
                  </div>
                ) : (
                  <div className="mb-6">
                    <div className="w-24 h-24 mx-auto border-4 border-red-500 rounded-full flex items-center justify-center mb-4">
                      <span className="arcade-title text-red-500 text-3xl">✗</span>
                    </div>
                    <h2 className="arcade-title text-red-500 text-3xl mb-2">
                      WRONG!
                    </h2>
                    <p className="font-terminal text-muted-foreground">
                      BETTER LUCK NEXT TIME
                    </p>
                  </div>
                )}
                <p className="font-terminal text-muted-foreground mt-8">
                  WAITING FOR OTHER PLAYERS...
                </p>
                <div className="flex justify-center gap-2 mt-4">
                  <div className="w-3 h-3 bg-neon-pink animate-pulse" />
                  <div className="w-3 h-3 bg-neon-cyan animate-pulse" style={{ animationDelay: "0.2s" }} />
                  <div className="w-3 h-3 bg-neon-green animate-pulse" style={{ animationDelay: "0.4s" }} />
                </div>
              </div>
            ) : (
              <div>
                <h2 className="arcade-title text-neon-cyan text-xl mb-4">
                  ANSWER SUBMITTED!
                </h2>
                <p className="font-terminal text-muted-foreground">
                  WAITING FOR RESULTS...
                </p>
                <div className="flex justify-center gap-2 mt-4">
                  <div className="w-3 h-3 bg-neon-pink animate-pulse" />
                  <div className="w-3 h-3 bg-neon-cyan animate-pulse" style={{ animationDelay: "0.2s" }} />
                  <div className="w-3 h-3 bg-neon-green animate-pulse" style={{ animationDelay: "0.4s" }} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
