import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createGame } from "@/app/actions/games";

export default async function NewGamePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen retro-grid px-4 py-8">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-green/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-neon-cyan/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 container mx-auto max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block px-4 py-1 border-2 border-neon-green mb-4">
            <span className="arcade-title text-neon-green text-[10px]">NEW GAME</span>
          </div>
          <h1 className="arcade-title text-neon-pink text-2xl mb-2 glitch-text" data-text="CREATE GAME">
            CREATE GAME
          </h1>
          <p className="font-terminal text-neon-cyan text-lg terminal-cursor">
            CONFIGURE YOUR QUIZ SETTINGS
          </p>
        </div>

        {/* Form Card */}
        <div className="arcade-card p-8 relative">
          {/* Decorative Corners */}
          <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-neon-green" />
          <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-neon-green" />
          <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-neon-green" />
          <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-neon-green" />

          <form action={createGame} className="space-y-8">
            <input type="hidden" name="createdBy" value={user.id} />

            {/* Title Field */}
            <div className="space-y-2">
              <label className="arcade-title text-neon-cyan text-[10px] block">
                GAME TITLE *
              </label>
              <input
                id="title"
                name="title"
                required
                placeholder="ENTER QUIZ NAME"
                className="arcade-input w-full"
              />
              <p className="font-terminal text-muted-foreground text-sm">
                MAX 100 CHARACTERS
              </p>
            </div>

            {/* Description Field */}
            <div className="space-y-2">
              <label className="arcade-title text-neon-cyan text-[10px] block">
                DESCRIPTION (OPTIONAL)
              </label>
              <textarea
                id="description"
                name="description"
                placeholder="DESCRIBE YOUR QUIZ..."
                rows={4}
                className="arcade-input w-full resize-none"
              />
              <p className="font-terminal text-muted-foreground text-sm">
                HELPS PLAYERS UNDERSTAND THE GAME
              </p>
            </div>

            {/* Preview Box */}
            <div className="border-2 border-dashed border-muted p-4">
              <p className="arcade-title text-[8px] text-muted-foreground mb-3">PREVIEW</p>
              <div className="arcade-card p-4 bg-black/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 border-2 border-neon-pink flex items-center justify-center">
                    <span className="arcade-title text-neon-pink text-lg">Q</span>
                  </div>
                  <div>
                    <p className="arcade-title text-neon-cyan text-xs">YOUR QUIZ TITLE</p>
                    <p className="font-terminal text-muted-foreground text-sm">QUIZ DESCRIPTION</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                type="submit" 
                className="arcade-btn arcade-btn-green flex-1"
              >
                CREATE GAME
              </button>
              <Link href="/games" className="flex-1">
                <button 
                  type="button" 
                  className="arcade-btn w-full"
                >
                  CANCEL
                </button>
              </Link>
            </div>
          </form>
        </div>

        {/* Tips */}
        <div className="mt-8 arcade-card p-6">
          <h3 className="arcade-title text-neon-yellow text-xs mb-4">GAME TIPS</h3>
          <ul className="space-y-2 font-terminal text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-neon-green">►</span>
              <span>CHOOSE A CLEAR, DESCRIPTIVE TITLE</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-neon-green">►</span>
              <span>ADD QUESTIONS AFTER CREATING THE GAME</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-neon-green">►</span>
              <span>USE THE GAME CODE TO INVITE PLAYERS</span>
            </li>
          </ul>
        </div>

        {/* Back Link */}
        <div className="mt-8 text-center">
          <Link href="/games" className="font-terminal text-neon-pink hover:text-neon-cyan transition-colors">
            ← BACK TO MY GAMES
          </Link>
        </div>
      </div>
    </div>
  );
}
