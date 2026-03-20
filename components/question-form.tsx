"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createQuestion } from "@/app/actions/games";

interface QuestionFormProps {
  gameId: string;
}

const ANSWER_COLORS = [
  { bg: "#ff0040", border: "#ff3366", label: "A" },
  { bg: "#0088ff", border: "#33aaff", label: "B" },
  { bg: "#ffcc00", border: "#ffdd33", label: "C" },
  { bg: "#00ff88", border: "#33ffaa", label: "D" },
];

export function QuestionForm({ gameId }: QuestionFormProps) {
  const [answers, setAnswers] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    answers.forEach((answer) => {
      formData.append("answers", answer);
    });
    formData.append("correctAnswer", correctAnswer.toString());

    await createQuestion(gameId, formData);
    setIsSubmitting(false);
    formRef.current?.reset();
    setAnswers(["", "", "", ""]);
    setCorrectAnswer(0);
    router.refresh();
  };

  const updateAnswer = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="arcade-card p-6">
      {/* Question Text */}
      <div className="space-y-2 mb-6">
        <label className="arcade-title text-neon-cyan text-[10px] block">
          QUESTION TEXT *
        </label>
        <textarea
          id="text"
          name="text"
          required
          placeholder="ENTER YOUR QUESTION..."
          rows={3}
          className="arcade-input w-full resize-none"
        />
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="space-y-2">
          <label className="arcade-title text-neon-cyan text-[10px] block">
            TIME LIMIT (SEC)
          </label>
          <input
            id="timeLimit"
            name="timeLimit"
            type="number"
            min={5}
            max={300}
            defaultValue={20}
            required
            className="arcade-input w-full text-center"
          />
        </div>
        <div className="space-y-2">
          <label className="arcade-title text-neon-cyan text-[10px] block">
            POINTS
          </label>
          <input
            id="points"
            name="points"
            type="number"
            min={10}
            max={1000}
            defaultValue={100}
            required
            className="arcade-input w-full text-center"
          />
        </div>
      </div>

      {/* Answers */}
      <div className="space-y-3 mb-6">
        <label className="arcade-title text-neon-cyan text-[10px] block">
          ANSWER OPTIONS (SELECT CORRECT)
        </label>
        {answers.map((answer, index) => (
          <label 
            key={index} 
            className={`flex gap-3 items-center p-3 border-2 cursor-pointer transition-all ${
              correctAnswer === index 
                ? "border-neon-green bg-neon-green/10" 
                : "border-muted hover:border-muted-foreground"
            }`}
          >
            <input
              type="radio"
              name="correct"
              checked={correctAnswer === index}
              onChange={() => setCorrectAnswer(index)}
              className="sr-only"
              aria-label={`Mark answer ${ANSWER_COLORS[index].label} as correct`}
            />
            <div 
              className="w-8 h-8 flex items-center justify-center flex-shrink-0 border-2 text-white arcade-title text-xs"
              style={{ 
                backgroundColor: ANSWER_COLORS[index].bg,
                borderColor: ANSWER_COLORS[index].border,
                boxShadow: correctAnswer === index ? `0 0 10px ${ANSWER_COLORS[index].bg}` : "none"
              }}
            >
              {ANSWER_COLORS[index].label}
            </div>
            <input
              value={answer}
              onChange={(e) => updateAnswer(index, e.target.value)}
              placeholder={`ANSWER ${ANSWER_COLORS[index].label}`}
              required
              spellCheck={false}
              className="flex-1 arcade-input"
            />
            {correctAnswer === index && (
              <span className="arcade-badge text-[8px] px-2">CORRECT</span>
            )}
          </label>
        ))}
      </div>

      {/* Submit Button */}
      <button 
        type="submit" 
        disabled={isSubmitting}
        className="arcade-btn arcade-btn-green w-full"
      >
        {isSubmitting ? "SAVING..." : "ADD QUESTION"}
      </button>

      {/* Tips */}
      <div className="mt-6 p-4 border border-dashed border-muted">
        <p className="arcade-title text-[8px] text-muted-foreground mb-2">TIPS:</p>
        <ul className="font-terminal text-muted-foreground text-sm space-y-1">
          <li>► CLICK THE RADIO BUTTON TO MARK CORRECT ANSWER</li>
          <li>► TIME LIMIT AFFECTS SCORING (FASTER = MORE POINTS)</li>
          <li>► QUESTIONS APPEAR IN THE ORDER YOU ADD THEM</li>
        </ul>
      </div>
    </form>
  );
}
