import type { ThrowResult } from "./types";

export function spacesPerMove(throwRes: ThrowResult) {
  const totalUp = throwRes.filter((bit) => bit).length;
  return totalUp || 5;
}
