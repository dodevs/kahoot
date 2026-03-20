import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getGameById, getQuestionsByGame } from "@/app/actions/games";
import { QuestionForm } from "@/components/question-form";
import { QuestionList } from "@/components/question-list";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function QuestionsPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const game = await getGameById(id);
  if (!game || game.createdBy !== user.id) {
    redirect("/games");
  }

  const questions = await getQuestionsByGame(id);

  return (
    <div className="min-h-screen retro-grid px-4 py-8">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-neon-purple/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-neon-cyan/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 container mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div>
            <div className="inline-block px-4 py-1 border-2 border-neon-cyan mb-2">
              <span className="arcade-title text-neon-cyan text-[10px]">GAME EDITOR</span>
            </div>
            <h1 className="arcade-title text-neon-pink text-2xl mb-1">
              {game.title}
            </h1>
            <div className="flex items-center gap-4">
              <span className="font-terminal text-muted-foreground">
                CODE: <span className="text-neon-yellow">{game.code}</span>
              </span>
              <span className="font-terminal text-muted-foreground">
                QUESTIONS: <span className="text-neon-green">{questions.length}</span>
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href="/games">
              <button className="arcade-btn text-[8px]">
                BACK
              </button>
            </Link>
            <Link href={`/games/${id}/play`}>
              <button className="arcade-btn arcade-btn-green text-[8px]">
                HOST GAME
              </button>
            </Link>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Add Question */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 border-2 border-neon-pink flex items-center justify-center">
                <span className="arcade-title text-neon-pink text-xs">+</span>
              </div>
              <h2 className="arcade-title text-neon-cyan text-sm">ADD QUESTION</h2>
            </div>
            <QuestionForm gameId={id} />
          </div>

          {/* Right Column - Question List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border-2 border-neon-cyan flex items-center justify-center">
                  <span className="arcade-title text-neon-cyan text-xs">?</span>
                </div>
                <h2 className="arcade-title text-neon-cyan text-sm">QUESTION LIST</h2>
              </div>
              <span className="arcade-badge text-[8px]">{questions.length}</span>
            </div>
            <QuestionList questions={questions} gameId={id} />
          </div>
        </div>

        {/* Instructions Footer */}
        <div className="mt-12 arcade-card p-6">
          <h3 className="arcade-title text-neon-yellow text-xs mb-4">QUICK START GUIDE</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3">
              <span className="arcade-badge text-[8px] w-6 h-6 flex items-center justify-center p-0 flex-shrink-0">1</span>
              <div>
                <p className="arcade-title text-neon-cyan text-[10px] mb-1">ADD QUESTIONS</p>
                <p className="font-terminal text-muted-foreground text-sm">
                  Create questions with 4 possible answers
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="arcade-badge text-[8px] w-6 h-6 flex items-center justify-center p-0 flex-shrink-0" style={{ background: "#00ffff", color: "#0a0a0f" }}>2</span>
              <div>
                <p className="arcade-title text-neon-cyan text-[10px] mb-1">SHARE CODE</p>
                <p className="font-terminal text-muted-foreground text-sm">
                  Give players the game code to join
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="arcade-badge text-[8px] w-6 h-6 flex items-center justify-center p-0 flex-shrink-0" style={{ background: "#39ff14", color: "#0a0a0f" }}>3</span>
              <div>
                <p className="arcade-title text-neon-cyan text-[10px] mb-1">START GAME</p>
                <p className="font-terminal text-muted-foreground text-sm">
                  Click HOST GAME to begin
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
