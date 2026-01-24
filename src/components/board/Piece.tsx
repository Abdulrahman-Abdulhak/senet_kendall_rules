import type { MouseEvent } from "react";

type PieceProps = {
  label: string;
  player: "A" | "B";
  isSelected?: boolean;
  onClick?: () => void;
};

function Piece({ label, player, isSelected, onClick }: PieceProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onClick?.();
  };

  const className = [
    "piece",
    `piece--${player.toLowerCase()}`,
    isSelected ? "piece--selected" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      aria-label={`Piece ${label}`}
    >
      {label}
    </button>
  );
}

export default Piece;
