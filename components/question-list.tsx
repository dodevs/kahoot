"use client";

import { useState } from "react";
import { Question } from "@/db/schema";
import { updateQuestion, deleteQuestion } from "@/app/actions/games";

interface QuestionListProps {
  questions: Question[];
  gameId: string;
}

interface EditQuestionFormProps {
  question: Question;
  gameId: string;
  onCancel: () => void;
  onSave: () => void;
}

const ANSWER_COLORS = [
  { bg: "#ff0040", border: "#ff3366", label: "A" },
  { bg: "#0088ff", border: "#33aaff", label: "B" },
  { bg: "#ffcc00", border: "#ffdd33", label: "C" },
  { bg: "#00ff88", border: "#33ffaa", label: "D" },
];

function EditQuestionForm({ question, onCancel, onSave }: EditQuestionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    await updateQuestion(question.id, formData);
    setIsSubmitting(false);
    onSave();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="arcade-title text-neon-cyan text-[10px] block">
          QUESTION TEXT
        </label>
        <textarea
          name="text"
          defaultValue={question.text}
          required
          rows={2}
          className="arcade-input w-full resize-none text-sm"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="arcade-title text-neon-cyan text-[10px] block">
            TIME LIMIT (SEC)
          </label>
          <input
            name="timeLimit"
            type="number"
            defaultValue={question.timeLimit ?? 20}
            min={5}
            max={300}
            required
            className="arcade-input w-full text-center text-sm"
          />
        </div>
        <div className="space-y-2">
          <label className="arcade-title text-neon-cyan text-[10px] block">
            POINTS
          </label>
          <input
            name="points"
            type="number"
            defaultValue={question.points ?? 100}
            min={10}
            max={1000}
            required
            className="arcade-input w-full text-center text-sm"
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="arcade-btn arcade-btn-green flex-1 text-[8px] py-2"
        >
          {isSubmitting ? "SAVING..." : "SAVE"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="arcade-btn flex-1 text-[8px] py-2"
        >
          CANCEL
        </button>
      </div>
    </form>
  );
}

export function QuestionList({ questions, gameId }: QuestionListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this question?")) {
      return;
    }
    await deleteQuestion(id);
    window.location.reload();
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="arcade-card p-8 inline-block">
          <div className="w-16 h-16 mx-auto border-4 border-muted flex items-center justify-center mb-4">
            <span className="arcade-title text-muted-foreground text-2xl">?</span>
          </div>
          <p className="font-terminal text-muted-foreground text-lg">
            NO QUESTIONS YET
          </p>
          <p className="font-terminal text-neon-cyan text-sm mt-2">
            ADD YOUR FIRST QUESTION ABOVE
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="arcade-title text-neon-cyan text-sm">
          QUESTION LIST
        </h3>
        <span className="font-terminal text-muted-foreground">
          {questions.length} TOTAL
        </span>
      </div>

      {questions.map((question, index) => (
        <div key={question.id} className="arcade-card p-4 group hover:border-neon-pink transition-colors">
          {editingId === question.id ? (
            <EditQuestionForm
              question={question}
              gameId={gameId}
              onCancel={() => setEditingId(null)}
              onSave={() => {
                setEditingId(null);
                window.location.reload();
              }}
            />
          ) : (
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="arcade-badge text-[8px] w-8 h-6 flex items-center justify-center p-0">
                    Q{index + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-terminal text-neon-cyan text-xs">
                      ⏱ {question.timeLimit}s
                    </span>
                    <span className="font-terminal text-neon-yellow text-xs">
                      ★ {question.points} PTS
                    </span>
                  </div>
                </div>
                <p className="font-terminal text-lg text-foreground leading-tight">
                  {question.text}
                </p>
              </div>
              <div className="flex-shrink-0 flex gap-2">
                <button
                  onClick={() => setEditingId(question.id)}
                  className="w-8 h-8 border-2 border-neon-cyan flex items-center justify-center hover:bg-neon-cyan/20 transition-colors"
                  title="Edit question"
                >
                  <span className="font-terminal text-neon-cyan text-xs">
                    ✎
                  </span>
                </button>
                <button
                  onClick={() => handleDelete(question.id)}
                  className="w-8 h-8 border-2 border-neon-red flex items-center justify-center hover:bg-neon-red/20 transition-colors"
                  title="Delete question"
                >
                  <span className="font-terminal text-neon-red text-xs">
                    ✕
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Summary Stats */}
      <div className="arcade-card p-4 mt-6">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <span className="arcade-title text-muted-foreground text-[8px] block mb-1">QUESTIONS</span>
            <span className="font-terminal text-neon-cyan text-xl">{questions.length}</span>
          </div>
          <div>
            <span className="arcade-title text-muted-foreground text-[8px] block mb-1">AVG TIME</span>
            <span className="font-terminal text-neon-yellow text-xl">
              {Math.round(questions.reduce((acc, q) => acc + (q.timeLimit || 30), 0) / questions.length)}s
            </span>
          </div>
          <div>
            <span className="arcade-title text-muted-foreground text-[8px] block mb-1">TOTAL PTS</span>
            <span className="font-terminal text-neon-green text-xl">
              {questions.reduce((acc, q) => acc + (q.points || 100), 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
