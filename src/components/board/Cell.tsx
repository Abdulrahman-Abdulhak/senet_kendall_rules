import type { KeyboardEvent, ReactNode } from "react";

type CellProps = {
  index: number;
  isSelected?: boolean | null;
  isLegalTarget?: boolean | null;
  isLastMove?: boolean | null;
  isSpecial?: boolean | null;
  children?: ReactNode;
  onClick?: (index: number) => void;
};

function Cell({
  index,
  isSelected,
  isLegalTarget,
  isLastMove,
  isSpecial,
  children,
  onClick,
}: CellProps) {
  const className = [
    "board-cell",
    isSelected ? "board-cell--selected" : "",
    isLegalTarget ? "board-cell--legal" : "",
    isLastMove ? "board-cell--last" : "",
    isSpecial ? "board-cell--special" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.(index);
    }
  };

  return (
    <div
      className={className}
      role="button"
      tabIndex={0}
      aria-label={`Cell ${index}`}
      onClick={() => onClick?.(index)}
      onKeyDown={handleKeyDown}
    >
      <span className="cell-index">{index}</span>
      <div className="cell-content">{children}</div>
    </div>
  );
}

export default Cell;
