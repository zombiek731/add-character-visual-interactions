import assert from "node:assert/strict";
import test from "node:test";

import {
  clamp,
  damp,
  mapPointerToCharacter,
  neutralMotion,
  normalizeOffset,
  stepMotion,
} from "../src/motion.js";

test("clamp keeps values inside explicit bounds", () => {
  assert.equal(clamp(-4, -1, 1), -1);
  assert.equal(clamp(0.4, -1, 1), 0.4);
  assert.equal(clamp(8, -1, 1), 1);
});

test("normalizeOffset clamps distant pointers and handles invalid ranges", () => {
  assert.equal(normalizeOffset(200, 100, 100), 1);
  assert.equal(normalizeOffset(-100, 100, 100), -1);
  assert.equal(normalizeOffset(120, 100, 100), 0.2);
  assert.equal(normalizeOffset(120, 100, 0), 0);
});

test("mapped character motion stays bounded", () => {
  const motion = mapPointerToCharacter(
    { x: 5000, y: -5000, visible: true },
    { x: 200, y: 200 },
  );

  assert.deepEqual(motion, {
    headX: 4,
    headY: -3,
    headRotate: 4.5,
    pupilX: 7,
    pupilY: -5,
  });
});

test("an invisible pointer returns a fresh neutral target", () => {
  const target = mapPointerToCharacter({ x: 30, y: 40, visible: false }, { x: 0, y: 0 });
  assert.deepEqual(target, neutralMotion);
  assert.notEqual(target, neutralMotion);
});

test("damping moves toward the target without overshooting", () => {
  const next = damp(0, 10, 8, 16);
  assert.ok(next > 0);
  assert.ok(next < 10);
  assert.equal(damp(3, 10, 8, 0), 3);
});

test("pupils respond faster than the head", () => {
  const current = { ...neutralMotion };
  const target = {
    headX: 4,
    headY: 3,
    headRotate: 4.5,
    pupilX: 4,
    pupilY: 3,
  };
  const next = stepMotion(current, target, 16);

  assert.ok(next.pupilX > next.headX);
  assert.ok(next.pupilY > next.headY);
});
