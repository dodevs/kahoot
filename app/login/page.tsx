"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setIsLoading(false);
      return;
    }

    router.push("/games");
    router.refresh();
  };

  return (
    <div className="min-h-screen retro-grid flex items-center justify-center px-4">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-neon-pink/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-neon-cyan/10 rounded-full blur-[100px]" />
      </div>

      {/* Main Login Panel */}
      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block px-4 py-1 border-2 border-neon-yellow mb-4">
            <span className="arcade-title text-neon-yellow text-[10px]">PLAYER 1</span>
          </div>
          <h1 className="arcade-title text-neon-pink text-2xl mb-2 glitch-text" data-text="INSERT CREDIT">
            INSERT CREDIT
          </h1>
          <p className="font-terminal text-neon-cyan text-lg terminal-cursor">
            ENTER CREDENTIALS TO CONTINUE
          </p>
        </div>

        {/* Login Form Card */}
        <div className="arcade-card p-8 relative">
          {/* Decorative Corners */}
          <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-neon-pink" />
          <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-neon-pink" />
          <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-neon-pink" />
          <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-neon-pink" />

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="arcade-title text-neon-cyan text-[10px] block">
                EMAIL
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="PLAYER@ARCADE.COM"
                required
                className="arcade-input w-full"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="arcade-title text-neon-cyan text-[10px] block">
                PASSWORD
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="arcade-input w-full"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-900/50 border-2 border-red-500 text-red-400 font-terminal text-center">
                <span className="arcade-title text-[8px] block mb-1">GAME OVER</span>
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="arcade-btn w-full arcade-btn-cyan"
            >
              {isLoading ? "LOADING..." : "PRESS START"}
            </button>
          </form>

          {/* Links */}
          <div className="mt-8 text-center space-y-4">
            <div className="flex items-center justify-center gap-4">
              <div className="h-px flex-1 bg-muted" />
              <span className="arcade-title text-muted-foreground text-[8px]">OR</span>
              <div className="h-px flex-1 bg-muted" />
            </div>
            
            <div className="space-y-3">
              <p className="font-terminal text-muted-foreground">
                NEW PLAYER?{" "}
                <Link href="/signup" className="text-neon-green hover:text-neon-yellow transition-colors">
                  INSERT COIN
                </Link>
              </p>
              <p className="font-terminal text-muted-foreground">
                <Link href="/play/join" className="text-neon-pink hover:text-neon-cyan transition-colors">
                  JUST WANT TO PLAY?
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Decorative Element */}
        <div className="mt-8 flex justify-center items-center gap-2">
          <div className="w-3 h-3 bg-neon-pink animate-pulse" />
          <div className="w-3 h-3 bg-neon-cyan animate-pulse" style={{ animationDelay: "0.2s" }} />
          <div className="w-3 h-3 bg-neon-green animate-pulse" style={{ animationDelay: "0.4s" }} />
          <div className="w-3 h-3 bg-neon-yellow animate-pulse" style={{ animationDelay: "0.6s" }} />
          <div className="w-3 h-3 bg-neon-orange animate-pulse" style={{ animationDelay: "0.8s" }} />
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="font-terminal text-muted-foreground text-sm">
            © 1985-2024 ARCADE QUIZ SYSTEM
          </p>
          <p className="arcade-title text-[8px] text-muted-foreground mt-2">
            HIGH SCORE TABLE READY
          </p>
        </div>
      </div>
    </div>
  );
}
