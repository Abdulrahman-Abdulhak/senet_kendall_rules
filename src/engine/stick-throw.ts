import { random } from "../utils";
import { STICKS_COUNT } from "./constants";
import type { StickThrow } from "./types";

const PROB_TABLE: Array<{ value: StickThrow; p: number }> = [
  { value: 1, p: 4 / 16 },
  { value: 2, p: 6 / 16 },
  { value: 3, p: 4 / 16 },
  { value: 4, p: 1 / 16 },
  { value: 5, p: 1 / 16 },
];

export function sampleStickThrow(rng: () => number = random): StickThrow {
  const results: boolean[] = [];

  for (let i = 0; i < STICKS_COUNT; i += 1) {
    results.push(rng() < 0.5);
  }

  const totalUp = results.filter(Boolean).length;
  return (totalUp || 5) as StickThrow;
}

export function getStickThrowProbabilities() {
  return PROB_TABLE.slice();
}
