import { redirect } from "next/navigation";
import { getGameByCode } from "@/app/actions/games";
import { JoinGameForm } from "@/components/join-game-form";
import Link from "next/link";

interface PageProps {
  searchParams: Promise<{ code?: string }>;
}

export default async function JoinPage({ searchParams }: PageProps) {
  const { code } = await searchParams;

  return (
    <div className="min-h-screen retro-grid flex items-center justify-center px-4">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-cyan/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-neon-pink/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block px-4 py-1 border-2 border-neon-cyan mb-4">
            <span className="arcade-title text-neon-cyan text-[10px]">MULTIPLAYER</span>
          </div>
          <h1 className="arcade-title text-neon-pink text-2xl mb-2 glitch-text" data-text="JOIN GAME">
            JOIN GAME
          </h1>
          <p className="font-terminal text-neon-cyan text-lg terminal-cursor">
            ENTER CREDENTIALS TO PLAY
          </p>
        </div>

        {/* Join Form Card */}
        <div className="arcade-card p-8 relative">
          {/* Decorative Corners */}
          <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-neon-cyan" />
          <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-neon-cyan" />
          <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-neon-cyan" />
          <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-neon-cyan" />

          <JoinGameForm initialCode={code} />
        </div>

        {/* Instructions */}
        <div className="mt-8 arcade-card p-6">
          <h3 className="arcade-title text-neon-yellow text-xs mb-4">HOW TO JOIN</h3>
          <ol className="space-y-3 font-terminal text-muted-foreground">
            <li className="flex items-start gap-3">
              <span className="arcade-badge text-[8px] w-6 h-6 flex items-center justify-center p-0">1</span>
              <span>ENTER THE GAME CODE FROM THE HOST</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="arcade-badge text-[8px] w-6 h-6 flex items-center justify-center p-0" style={{ background: "#00ffff", color: "#0a0a0f" }}>2</span>
              <span>CHOOSE YOUR PLAYER NICKNAME</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="arcade-badge text-[8px] w-6 h-6 flex items-center justify-center p-0" style={{ background: "#39ff14", color: "#0a0a0f" }}>3</span>
              <span>WAIT FOR THE GAME TO START</span>
            </li>
          </ol>
        </div>

        {/* Back Link */}
        <div className="mt-8 text-center">
          <a href="/" className="font-terminal text-neon-pink hover:text-neon-cyan transition-colors">
            ← RETURN TO MAIN MENU
          </a>
        </div>
      </div>
    </div>
  );
}
