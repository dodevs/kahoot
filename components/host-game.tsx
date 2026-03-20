"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Question } from "@/db/schema";
import { nextQuestion, getLeaderboard, getQuestionWithAnswers } from "@/app/actions/games";

interface HostGameProps {
  gameId: string;
  questions: Question[];
  currentQuestionIndex: number;
}

interface Player {
  id: string;
  nickname: string;
  score: number;
}

interface Answer {
  id: string;
  text: string;
  isCorrect: boolean;
  color?: string;
}

interface QuestionWithAnswers extends Question {
  answers: Answer[];
}

const ANSWER_COLORS = [
  { bg: "#ff0040", border: "#ff3366" },
  { bg: "#0088ff", border: "#33aaff" },
  { bg: "#ffcc00", border: "#ffdd33" },
  { bg: "#00ff88", border: "#33ffaa" },
];

export function HostGame({
  gameId,
  questions,
  currentQuestionIndex,
}: HostGameProps) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [isShowingResults, setIsShowingResults] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionWithAnswers | null>(null);
  const router = useRouter();

  const isFinished = currentQuestionIndex >= questions.length;

  const refreshLeaderboard = useCallback(async () => {
    const leaderboard = await getLeaderboard(gameId);
    setPlayers(leaderboard.map(p => ({ ...p, score: p.score ?? 0 })));
  }, [gameId]);

  const loadCurrentQuestion = useCallback(async () => {
    if (currentQuestionIndex < questions.length) {
      const question = await getQuestionWithAnswers(questions[currentQuestionIndex].id);
      setCurrentQuestion(question as QuestionWithAnswers);
    }
  }, [currentQuestionIndex, questions]);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`game-${gameId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "players",
          filter: `game_id=eq.${gameId}`,
        },
        () => {
          void refreshLeaderboard();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "games",
          filter: `id=eq.${gameId}`,
        },
        () => {
          router.refresh();
        }
      )
      .subscribe();

    void refreshLeaderboard();
    void loadCurrentQuestion();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [gameId, currentQuestionIndex, router, refreshLeaderboard, loadCurrentQuestion]);

  const handleNext = async () => {
    setIsShowingResults(false);
    await nextQuestion(gameId);
  };

  if (isFinished) {
    return (
      <div className="min-h-screen retro-grid px-4 py-8">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="mb-8">
            <div className="inline-block px-6 py-2 border-4 border-neon-yellow mb-4">
              <span className="arcade-title text-neon-yellow text-xl">GAME OVER</span>
            </div>
            <h2 className="arcade-title text-neon-pink text-4xl mb-2 glitch-text" data-text="FINAL SCORE">
              FINAL SCORE
            </h2>
          </div>
          
          <div className="arcade-card p-8 mb-8">
            <h3 className="arcade-title text-neon-cyan text-lg mb-6">HIGH SCORE TABLE</h3>
            <div className="space-y-3">
              {players.slice(0, 5).map((player, index) => (
                <div
                  key={player.id}
                  className={`high-score-row flex justify-between items-center p-4 border-2 ${
                    index === 0 ? "border-neon-yellow bg-neon-yellow/10" : "border-muted"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="arcade-title text-muted-foreground text-sm">
                      {index + 1}.
                    </span>
                    <span className="arcade-title text-neon-cyan text-sm">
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
          
          <button 
            onClick={() => router.push("/games")}
            className="arcade-btn arcade-btn-cyan"
          >
            BACK TO GAMES
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen retro-grid px-4 py-8">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="text-center md:text-left">
            <span className="arcade-title text-muted-foreground text-xs block mb-1">
              QUESTION {currentQuestionIndex + 1} OF {questions.length}
            </span>
            <div className="flex items-center gap-2">
              <div className="h-2 w-32 bg-muted border border-muted-foreground">
                <div 
                  className="h-full bg-neon-cyan transition-all duration-500"
                  style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
          <div className="text-center md:text-right">
            <span className="arcade-title text-neon-green text-sm">
              {players.length} PLAYER{players.length !== 1 ? "S" : ""} CONNECTED
            </span>
          </div>
        </div>

        {/* Question Display */}
        {currentQuestion && !isShowingResults ? (
          <div className="arcade-card p-8 mb-8">
            <div className="text-center mb-8">
              <h2 className="arcade-title text-neon-pink text-xl md:text-2xl mb-6">
                {currentQuestion.text}
              </h2>
              <div className="inline-block px-4 py-2 border-2 border-neon-cyan">
                <span className="font-terminal text-neon-cyan text-lg">
                  {currentQuestion.timeLimit} SECONDS
                </span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              {currentQuestion.answers.map((answer: Answer, index: number) => (
                <div
                  key={answer.id}
                  className="p-6 text-center border-4 text-white"
                  style={{ 
                    backgroundColor: ANSWER_COLORS[index]?.bg || answer.color,
                    borderColor: ANSWER_COLORS[index]?.border || answer.color,
                    boxShadow: `0 0 20px ${ANSWER_COLORS[index]?.bg || answer.color}`
                  }}
                >
                  <span className="arcade-title text-white text-sm md:text-base">
                    {answer.text}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="text-center">
              <button 
                onClick={() => setIsShowingResults(true)}
                className="arcade-btn arcade-btn-yellow"
              >
                SHOW RESULTS
              </button>
            </div>
          </div>
        ) : currentQuestion && isShowingResults ? (
          <div className="arcade-card p-8 mb-8">
            <h2 className="arcade-title text-neon-yellow text-xl mb-6 text-center">
              ANSWER REVEAL
            </h2>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              {currentQuestion.answers.map((answer: Answer, index: number) => (
                <div
                  key={answer.id}
                  className={`p-6 text-center border-4 ${
                    answer.isCorrect 
                      ? "border-neon-green bg-neon-green/20" 
                      : "border-muted opacity-50"
                  }`}
                  style={{ 
                    backgroundColor: answer.isCorrect ? "#39ff14" : ANSWER_COLORS[index]?.bg || answer.color,
                    borderColor: answer.isCorrect ? "#39ff14" : (ANSWER_COLORS[index]?.border || answer.color),
                    boxShadow: answer.isCorrect ? "0 0 30px #39ff14" : "none"
                  }}
                >
                  <span className="arcade-title text-white text-sm md:text-base block">
                    {answer.text}
                  </span>
                  {answer.isCorrect && (
                    <span className="arcade-badge text-[8px] mt-2 inline-block">
                      CORRECT!
                    </span>
                  )}
                </div>
              ))}
            </div>
            
            <div className="text-center">
              <button 
                onClick={handleNext}
                className="arcade-btn arcade-btn-cyan"
              >
                {currentQuestionIndex + 1 >= questions.length ? "FINISH GAME" : "NEXT QUESTION"}
              </button>
            </div>
          </div>
        ) : null}

        {/* Leaderboard */}
        <div className="arcade-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="arcade-title text-neon-cyan text-sm">LIVE LEADERBOARD</h3>
            <div className="flex gap-2">
              <div className="w-2 h-2 bg-neon-green animate-pulse" />
              <span className="font-terminal text-neon-green text-xs">LIVE</span>
            </div>
          </div>
          
          <div className="space-y-2">
            {players.slice(0, 10).map((player, index) => (
              <div
                key={player.id}
                className="high-score-row flex justify-between items-center p-3 border border-muted"
              >
                <div className="flex items-center gap-3">
                  <span className="arcade-title text-muted-foreground text-xs">
                    {index + 1}.
                  </span>
                  <span className="font-terminal text-neon-cyan text-lg">
                    {player.nickname}
                  </span>
                </div>
                <span className="score-display">
                  {player.score.toString().padStart(6, "0")}
                </span>
              </div>
            ))}
            {players.length === 0 && (
              <div className="text-center py-8">
                <p className="font-terminal text-muted-foreground text-lg">
                  WAITING FOR PLAYERS...
                </p>
                <div className="flex justify-center gap-2 mt-4">
                  <div className="w-3 h-3 bg-neon-pink animate-pulse" />
                  <div className="w-3 h-3 bg-neon-cyan animate-pulse" style={{ animationDelay: "0.2s" }} />
                  <div className="w-3 h-3 bg-neon-green animate-pulse" style={{ animationDelay: "0.4s" }} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
