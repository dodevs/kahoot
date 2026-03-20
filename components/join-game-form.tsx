"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { joinGame } from "@/app/actions/games";

interface JoinGameFormProps {
  initialCode?: string;
}

export function JoinGameForm({ initialCode = "" }: JoinGameFormProps) {
  const [code, setCode] = useState(initialCode.toUpperCase());
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsJoining(true);

    const result = await joinGame(code.toUpperCase(), nickname);

    if (result.error || !result.player || !result.game) {
      setError(result.error || "FAILED TO JOIN GAME");
      setIsJoining(false);
      return;
    }

    // Store player info in localStorage for the session
    localStorage.setItem(
      "playerSession",
      JSON.stringify({
        playerId: result.player.id,
        gameId: result.game.id,
        nickname: result.player.nickname,
      })
    );

    router.push(`/play/${result.game.id}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Game Code Field */}
      <div className="space-y-2">
        <label className="arcade-title text-neon-cyan text-[10px] block">
          GAME CODE
        </label>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="ABC123"
          maxLength={6}
          required
          className="arcade-input w-full text-center text-2xl tracking-[0.5em] uppercase"
          autoComplete="off"
          spellCheck={false}
        />
        <p className="font-terminal text-muted-foreground text-sm text-center">
          6 CHARACTER CODE FROM HOST
        </p>
      </div>

      {/* Nickname Field */}
      <div className="space-y-2">
        <label className="arcade-title text-neon-cyan text-[10px] block">
          PLAYER NAME
        </label>
        <input
          type="text"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="PLAYER 1"
          maxLength={20}
          required
          className="arcade-input w-full text-center"
          autoComplete="username"
          spellCheck={false}
        />
        <p className="font-terminal text-muted-foreground text-sm text-center">
          MAX 20 CHARACTERS
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-900/50 border-2 border-red-500 text-red-400 font-terminal text-center">
          <span className="arcade-title text-[8px] block mb-1">ERROR</span>
          {error}
        </div>
      )}

      {/* Join Button */}
      <button
        type="submit"
        disabled={isJoining}
        className="arcade-btn arcade-btn-cyan w-full"
      >
        {isJoining ? "CONNECTING..." : "JOIN GAME"}
      </button>

      {/* Decorative Element */}
      <div className="flex justify-center items-center gap-2 pt-2">
        <div className="w-2 h-2 bg-neon-pink animate-pulse" />
        <div className="w-2 h-2 bg-neon-cyan animate-pulse" style={{ animationDelay: "0.2s" }} />
        <div className="w-2 h-2 bg-neon-green animate-pulse" style={{ animationDelay: "0.4s" }} />
        <div className="w-2 h-2 bg-neon-yellow animate-pulse" style={{ animationDelay: "0.6s" }} />
      </div>
    </form>
  );
}
