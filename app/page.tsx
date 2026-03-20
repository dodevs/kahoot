"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen retro-grid relative">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating neon orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-neon-pink/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-neon-cyan/15 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-neon-purple/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "2s" }} />
        
        {/* Vertical scan line */}
        <div 
          className="absolute top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-neon-pink/30 to-transparent"
          style={{
            animation: "scan-vertical 8s linear infinite",
            left: "0%"
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-8 py-12">
        {/* High Score Header */}
        <div className="text-center mb-8">
          <div className="inline-block px-6 py-2 border-2 border-neon-yellow mb-4 bg-black/50">
            <span className="arcade-title text-neon-yellow text-xs tracking-widest">
              HIGH SCORE
            </span>
          </div>
          <div className="score-display text-2xl text-flicker">
            999999
          </div>
        </div>

        {/* Main Title */}
        <div className={`text-center mb-12 transition-all duration-1000 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
          <h1 className="arcade-title text-neon-pink text-4xl md:text-6xl lg:text-7xl mb-4 glitch-text" data-text="ARCADE QUIZ">
            ARCADE QUIZ
          </h1>
          <div className="flex items-center justify-center gap-4 mt-6">
            <div className="h-px flex-1 max-w-32 bg-gradient-to-r from-transparent to-neon-cyan" />
            <p className="font-terminal text-neon-cyan text-xl md:text-2xl tracking-wider">
              INSERT KNOWLEDGE TO PLAY
            </p>
            <div className="h-px flex-1 max-w-32 bg-gradient-to-l from-transparent to-neon-cyan" />
          </div>
        </div>

        {/* Player Select Screen */}
        <div className="max-w-4xl mx-auto">
          {/* Main Menu Options */}
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 mb-16 transition-all duration-1000 delay-300 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            {/* Start Game */}
            <Link href="/login" className="group">
              <div className="arcade-card p-8 text-center hover:border-neon-pink transition-all duration-300 hover:scale-105">
                <div className="mb-4">
                  <div className="w-16 h-16 mx-auto border-4 border-neon-pink rounded-none flex items-center justify-center group-hover:shadow-[0_0_30px_#ff00ff] transition-shadow">
                    <span className="arcade-title text-neon-pink text-2xl">1P</span>
                  </div>
                </div>
                <h2 className="arcade-title text-neon-pink text-lg mb-2 group-hover:scale-110 transition-transform inline-block">
                  START GAME
                </h2>
                <p className="font-terminal text-muted-foreground text-lg">
                  PRESS START BUTTON
                </p>
                <div className="mt-4 flex justify-center">
                  <div className="w-3 h-3 bg-neon-pink animate-pulse" />
                </div>
              </div>
            </Link>

            {/* Join Game */}
            <Link href="/play/join" className="group">
              <div className="arcade-card p-8 text-center hover:border-neon-cyan transition-all duration-300 hover:scale-105">
                <div className="mb-4">
                  <div className="w-16 h-16 mx-auto border-4 border-neon-cyan rounded-none flex items-center justify-center group-hover:shadow-[0_0_30px_#00ffff] transition-shadow">
                    <span className="arcade-title text-neon-cyan text-2xl">2P</span>
                  </div>
                </div>
                <h2 className="arcade-title text-neon-cyan text-lg mb-2 group-hover:scale-110 transition-transform inline-block">
                  JOIN GAME
                </h2>
                <p className="font-terminal text-muted-foreground text-lg">
                  ENTER GAME CODE
                </p>
                <div className="mt-4 flex justify-center">
                  <div className="w-3 h-3 bg-neon-cyan animate-pulse" style={{ animationDelay: "0.5s" }} />
                </div>
              </div>
            </Link>
          </div>

          {/* Features Grid */}
          <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 mb-16 transition-all duration-1000 delay-500 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            {[
              { icon: "Q", title: "QUESTIONS", color: "neon-pink", desc: "UNLIMITED" },
              { icon: "M", title: "MULTIPLAYER", color: "neon-cyan", desc: "REAL-TIME" },
              { icon: "S", title: "SCORE", color: "neon-green", desc: "LIVE" },
              { icon: "L", title: "LEADERBOARD", color: "neon-yellow", desc: "GLOBAL" },
            ].map((feature, index) => (
              <div 
                key={feature.title}
                className="arcade-card p-4 text-center"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-10 h-10 mx-auto border-2 border-${feature.color} flex items-center justify-center mb-2`}>
                  <span className={`arcade-title text-${feature.color} text-sm`}>{feature.icon}</span>
                </div>
                <h3 className={`arcade-title text-${feature.color} text-[10px] mb-1`}>{feature.title}</h3>
                <p className="font-terminal text-muted-foreground text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>

          {/* Marquee */}
          <div className="relative overflow-hidden border-y-2 border-neon-purple bg-black/70 py-3">
            <div className="marquee arcade-title text-neon-purple text-xs">
              ★ INSERT COIN TO CONTINUE ★ TEST YOUR KNOWLEDGE ★ COMPETE FOR HIGH SCORE ★ JOIN THE ARCADE REVOLUTION ★ CREATE CUSTOM QUIZZES ★ PLAY WITH FRIENDS ★ LEVEL UP YOUR BRAIN ★
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 text-center">
          <p className="font-terminal text-muted-foreground text-sm">
            © 2024 ARCADE QUIZ • CREDITS 00 • BONUS 0000
          </p>
          <div className="flex justify-center gap-8 mt-4">
            <span className="arcade-badge">HTML5</span>
            <span className="arcade-badge" style={{ background: "#00ffff", color: "#0a0a0f" }}>NEXT</span>
            <span className="arcade-badge" style={{ background: "#39ff14", color: "#0a0a0f" }}>SUPA</span>
          </div>
        </div>
      </div>

      {/* Corner Decorations */}
      <div className="fixed top-8 left-8 w-16 h-16 border-l-4 border-t-4 border-neon-pink/30 pointer-events-none" />
      <div className="fixed top-8 right-8 w-16 h-16 border-r-4 border-t-4 border-neon-cyan/30 pointer-events-none" />
      <div className="fixed bottom-8 left-8 w-16 h-16 border-l-4 border-b-4 border-neon-green/30 pointer-events-none" />
      <div className="fixed bottom-8 right-8 w-16 h-16 border-r-4 border-b-4 border-neon-yellow/30 pointer-events-none" />

      <style jsx>{`
        @keyframes scan-vertical {
          0% { left: -5%; }
          100% { left: 105%; }
        }
      `}</style>
    </div>
  );
}
