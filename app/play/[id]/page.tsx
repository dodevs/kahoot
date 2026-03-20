"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { PlayerGame } from "@/components/player-game";

interface PageProps {
  params: Promise<{ id: string }>;
}

interface PlayerSession {
  playerId: string;
  gameId: string;
  nickname: string;
}

export default function PlayPage({ params }: PageProps) {
  const [session, setSession] = useState<PlayerSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("playerSession");
    if (stored) {
      const parsed = JSON.parse(stored);
      setSession(parsed);
    }
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <p>Loading…</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Session Expired</h1>
          <p className="text-muted-foreground mb-4">
            Please join the game again.
          </p>
          <Button onClick={() => router.push("/play/join")}>
            Join Game
          </Button>
        </div>

        {/* Back Link */}
        <div className="mt-8 text-center">
          <button
            onClick={() => router.push("/")}
            className="font-terminal text-neon-pink hover:text-neon-cyan transition-colors"
          >
            ← RETURN TO MAIN MENU
          </button>
        </div>
      </div>
    );
  }

  return (
    <PlayerGame
      gameId={session.gameId}
      playerId={session.playerId}
      nickname={session.nickname}
    />
  );
}
