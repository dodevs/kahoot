import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getGameById,
  getQuestionsByGame,
  startGame,
} from "@/app/actions/games";
import { HostGame } from "@/components/host-game";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PlayGamePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const game = await getGameById(id);
  if (!game) {
    redirect("/games");
  }

  const questions = await getQuestionsByGame(id);

  const isHost = game.createdBy === user.id;

  if (!isHost) {
    redirect(`/play/join?game=${id}`);
  }

  return (
    <div className="min-h-screen retro-grid">
      {!game.isActive ? (
        <div className="min-h-screen flex items-center justify-center px-4">
          {/* Background Effects */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-green/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-neon-cyan/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "1s" }} />
          </div>

          <div className="relative z-10 text-center max-w-2xl">
            {/* Game Info Header */}
            <div className="mb-8">
              <div className="inline-block px-6 py-2 border-4 border-neon-green mb-4">
                <span className="arcade-title text-neon-green text-lg">LOBBY</span>
              </div>
              <h1 className="arcade-title text-neon-pink text-3xl mb-2">
                {game.title}
              </h1>
              <p className="font-terminal text-muted-foreground">
                READY TO START?
              </p>
            </div>

            {/* Game Code Display */}
            <div className="arcade-card p-8 mb-8 relative">
              <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-neon-yellow" />
              <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-neon-yellow" />
              <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-neon-yellow" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-neon-yellow" />

              <p className="arcade-title text-muted-foreground text-[10px] mb-4">
                SHARE THIS CODE WITH PLAYERS
              </p>
              <div className="inline-block border-4 border-neon-yellow px-8 py-4 mb-4">
                <span className="arcade-title text-neon-yellow text-4xl md:text-5xl tracking-[0.3em]">
                  {game.code}
                </span>
              </div>
              <p className="font-terminal text-muted-foreground">
                PLAYERS WILL ENTER THIS AT /PLAY/JOIN
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="arcade-card p-4">
                <span className="arcade-title text-muted-foreground text-[10px] block mb-1">QUESTIONS</span>
                <span className="arcade-title text-neon-cyan text-2xl">{questions.length}</span>
              </div>
              <div className="arcade-card p-4">
                <span className="arcade-title text-muted-foreground text-[10px] block mb-1">STATUS</span>
                <span className="arcade-title text-neon-green text-2xl animate-pulse">READY</span>
              </div>
            </div>

            {/* Start Button */}
            <form
              action={async () => {
                "use server";
                await startGame(id);
              }}
            >
          <button
            type="submit"
            className="arcade-btn arcade-btn-green text-lg px-12 py-6"
            disabled={questions.length === 0}
          >
            {questions.length === 0 ? "ADD QUESTIONS FIRST" : "START GAME"}
          </button>
        </form>

        {questions.length === 0 && (
          <p className="font-terminal text-red-500 mt-4">
            YOU NEED AT LEAST 1 QUESTION TO START
          </p>
        )}

        {/* Back Link */}
        <div className="mt-8 text-center">
          <Link href="/games" className="font-terminal text-neon-pink hover:text-neon-cyan transition-colors">
            ← BACK TO MY GAMES
          </Link>
        </div>
      </div>
    </div>
  ) : (
    <HostGame
      gameId={id}
      questions={questions}
      currentQuestionIndex={game.currentQuestionIndex ?? 0}
    />
  )}
    </div>
  );
}
