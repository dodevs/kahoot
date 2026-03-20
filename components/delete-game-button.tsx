"use client";

import { deleteGame } from "@/app/actions/games";

interface DeleteGameButtonProps {
  gameId: string;
}

export function DeleteGameButton({ gameId }: DeleteGameButtonProps) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!confirm("Are you sure you want to delete this game?")) {
      e.preventDefault();
    }
  };

  return (
    <form action={() => deleteGame(gameId)} className="flex-1">
      <button
        type="submit"
        className="arcade-btn arcade-btn-red w-full text-[8px] py-3"
        onClick={handleClick}
      >
        DELETE
      </button>
    </form>
  );
}
