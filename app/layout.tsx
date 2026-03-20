import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARCADE QUIZ - Insert Coin",
  description: "The ultimate retro arcade quiz experience. Test your knowledge and compete for the high score!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col scanlines">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-none arcade-btn"
        >
          INSERT COIN TO CONTINUE
        </a>
        <main id="main-content" className="flex-1 relative">
          {/* Arcade Cabinet Frame Effect */}
          <div className="fixed inset-0 pointer-events-none z-50">
            {/* Top bezel */}
            <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 border-b border-gray-700" />
            {/* Bottom bezel */}
            <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-gray-900 via-gray-800 to-gray-900 border-t border-gray-700" />
            {/* Left bezel */}
            <div className="absolute top-4 bottom-4 left-0 w-4 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-r border-gray-700" />
            {/* Right bezel */}
            <div className="absolute top-4 bottom-4 right-0 w-4 bg-gradient-to-l from-gray-900 via-gray-800 to-gray-900 border-l border-gray-700" />
            {/* Corner highlights */}
            <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-gray-600 opacity-50" />
            <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-gray-600 opacity-50" />
            <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-gray-600 opacity-50" />
            <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-gray-600 opacity-50" />
          </div>
          {children}
        </main>
      </body>
    </html>
  );
}
