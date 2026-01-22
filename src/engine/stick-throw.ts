import { STICKS_COUNT } from "./constants";
import type { ThrowResult } from "./types";

import { randomBit } from "../utils";

export function stickThrow() {
  const results: boolean[] = [];

  for (let i = 0; i < STICKS_COUNT; i++) {
    results.push(randomBit());
  }

  return results as ThrowResult;
}
