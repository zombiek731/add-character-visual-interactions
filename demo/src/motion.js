export const neutralMotion = Object.freeze({
  headX: 0,
  headY: 0,
  headRotate: 0,
  pupilX: 0,
  pupilY: 0,
});

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function normalizeOffset(target, origin, range) {
  if (!Number.isFinite(range) || range <= 0) return 0;
  return clamp((target - origin) / range, -1, 1);
}

export function damp(current, target, response, deltaMs) {
  const safeDelta = clamp(deltaMs, 0, 64) / 1000;
  const alpha = 1 - Math.exp(-Math.max(0, response) * safeDelta);
  return current + (target - current) * alpha;
}

export function mapPointerToCharacter(pointer, center) {
  if (!pointer?.visible) return { ...neutralMotion };

  const x = normalizeOffset(pointer.x, center.x, 260);
  const y = normalizeOffset(pointer.y, center.y, 220);

  return {
    headX: x * 4,
    headY: y * 3,
    headRotate: x * 4.5,
    pupilX: x * 7,
    pupilY: y * 5,
  };
}

export function stepMotion(current, target, deltaMs) {
  return {
    headX: damp(current.headX, target.headX, 7, deltaMs),
    headY: damp(current.headY, target.headY, 7, deltaMs),
    headRotate: damp(current.headRotate, target.headRotate, 7, deltaMs),
    pupilX: damp(current.pupilX, target.pupilX, 13, deltaMs),
    pupilY: damp(current.pupilY, target.pupilY, 13, deltaMs),
  };
}
