import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getGamesByUser } from "@/app/actions/games";
import { DeleteGameButton } from "@/components/delete-game-button";

export default async function GamesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const userGames = await getGamesByUser(user.id);

  return (
    <div className="min-h-screen retro-grid px-4 py-8">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-neon-purple/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-neon-pink/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 container mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div className="text-center md:text-left">
            <div className="inline-block px-4 py-1 border-2 border-neon-cyan mb-2">
              <span className="arcade-title text-neon-cyan text-[10px]">PLAYER 1</span>
            </div>
            <h1 className="arcade-title text-neon-pink text-3xl glitch-text" data-text="MY GAMES">
              MY GAMES
            </h1>
          </div>
          <Link href="/games/new">
            <button className="arcade-btn arcade-btn-cyan">
              + NEW GAME
            </button>
          </Link>
        </div>

        {/* Games Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {userGames.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <div className="arcade-card p-8 inline-block">
                <div className="w-16 h-16 mx-auto border-4 border-muted flex items-center justify-center mb-4">
                  <span className="arcade-title text-muted-foreground text-2xl">?</span>
                </div>
                <p className="font-terminal text-muted-foreground text-xl mb-4">
                  NO GAMES FOUND
                </p>
                <p className="font-terminal text-neon-cyan text-lg">
                  INSERT GAME TO CONTINUE
                </p>
              </div>
            </div>
          ) : (
            userGames.map((game, index) => (
              <div 
                key={game.id}
                className="arcade-card p-6 group hover:border-neon-pink transition-all duration-300"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Card Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h2 className="arcade-title text-neon-cyan text-sm mb-1 group-hover:text-neon-pink transition-colors">
                      {game.title}
                    </h2>
                    <p className="font-terminal text-muted-foreground text-sm line-clamp-2">
                      {game.description || "NO DESCRIPTION"}
                    </p>
                  </div>
                  {game.isActive && (
                    <div className="arcade-badge bg-neon-green text-[8px] animate-pulse">
                      ACTIVE
                    </div>
                  )}
                </div>

                {/* Game Code */}
                <div className="mb-4">
                  <span className="arcade-title text-[8px] text-muted-foreground block mb-1">
                    GAME CODE
                  </span>
                  <div className="inline-block border-2 border-neon-yellow px-4 py-2">
                    <span className="arcade-title text-neon-yellow text-lg tracking-widest">
                      {game.code}
                    </span>
                  </div>
                </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                          <Link href={`/games/${game.id}/questions`} className="flex-1">
                            <button className="arcade-btn w-full text-[8px] py-3">
                              EDIT
                            </button>
                          </Link>
                          <Link href={`/games/${game.id}/play`} className="flex-1">
                            <button className="arcade-btn arcade-btn-green w-full text-[8px] py-3">
                              HOST
                            </button>
                          </Link>
                          <DeleteGameButton gameId={game.id} />
                        </div>
              </div>
            ))
          )}
        </div>

        {/* Quick Join Section */}
        <div className="arcade-card p-8 max-w-xl mx-auto">
          <div className="text-center mb-6">
            <div className="inline-block px-4 py-1 border-2 border-neon-green mb-2">
              <span className="arcade-title text-neon-green text-[10px]">QUICK PLAY</span>
            </div>
            <h2 className="arcade-title text-neon-yellow text-xl">
              JOIN EXISTING GAME
            </h2>
          </div>

          <form action="/play/join" className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              name="code"
              placeholder="ENTER GAME CODE"
              maxLength={6}
              autoComplete="off"
              className="arcade-input flex-1 text-center uppercase"
            />
            <button type="submit" className="arcade-btn arcade-btn-cyan whitespace-nowrap">
              JOIN
            </button>
          </form>
        </div>

        {/* Back Link */}
        <div className="mt-12 text-center">
          <Link href="/" className="font-terminal text-neon-pink hover:text-neon-cyan transition-colors">
            ← RETURN TO MAIN MENU
          </Link>
        </div>
      </div>
    </div>
  );
}
