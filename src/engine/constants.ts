export const STICKS_COUNT = 4;

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 3;
export const BOARD_SIZE = [BOARD_WIDTH, BOARD_HEIGHT] as const;

export const TOTAL_CELLS = BOARD_WIDTH * BOARD_HEIGHT;

export const PIECES_PER_PLAYER = 7;

export const SAFE_SQUARES = [15] as const;
export const REBIRTH_CELL = SAFE_SQUARES[0];

export const SPECIAL_SQUARES = [25, 26, 27, 28, 29] as const;
export const HAPPINESS_CELL = SPECIAL_SQUARES[0];
export const WATER_CELL = SPECIAL_SQUARES[1];
export const THREE_TRUTHS_CELL = SPECIAL_SQUARES[2];
export const RE_ATOUM_CELL = SPECIAL_SQUARES[3];
export const HORUS_CELL = SPECIAL_SQUARES[4];

const START_SEQUENCE = Array.from(
  { length: PIECES_PER_PLAYER },
  (_, index) => index,
);

export const START_POSITIONS = {
  A: START_SEQUENCE.map((value) => value * 2).filter(
    (position) => position < TOTAL_CELLS,
  ),
  B: START_SEQUENCE.map((value) => value * 2 + 1).filter(
    (position) => position < TOTAL_CELLS,
  ),
};
