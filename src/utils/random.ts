export function random() {
  const value = crypto.getRandomValues(new Uint32Array(1))[0];
  return value / 0xffffffff;
}

export function randomInt(min: number, max: number) {
  return Math.floor(random() * (max - min + 1)) + min;
}

export function randomBit() {
  return randomInt(0, 1) === 1;
}
