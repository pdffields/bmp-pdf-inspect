import assert from 'node:assert/strict';
import test from 'node:test';
import { inspectBmp } from './cli.mjs';

function makeBmp(width, height, bpp = 24, ppm = 11811) {
  const buf = Buffer.alloc(66);
  buf[0] = 0x42; buf[1] = 0x4d;
  buf.writeUInt32LE(66, 2);
  buf.writeUInt32LE(54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(width, 18);
  buf.writeInt32LE(height, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(bpp, 28);
  buf.writeUInt32LE(0, 30);
  buf.writeInt32LE(ppm, 38);
  buf.writeInt32LE(ppm, 42);
  return buf;
}

test('Test 1: parses 300 DPI 24-bit BMP header accurately', () => {
  const r = inspectBmp(makeBmp(1200, 1800, 24, 11811), 'receipt.bmp');
  assert.equal(r.ok, true);
  assert.equal(r.width, 1200);
  assert.equal(r.height, 1800);
  assert.equal(r.bitsPerPixel, 24);
  assert.equal(r.dpiX, 300);
  assert.equal(r.topDown, false);
});

test('Test 2: detects negative top-down height', () => {
  const r = inspectBmp(makeBmp(640, -480, 32, 3780), 'topdown.bmp');
  assert.equal(r.ok, true);
  assert.equal(r.height, 480);
  assert.equal(r.topDown, true);
  assert.equal(r.dpiX, 96);
});

test('Test 3: rejects non-BMP header cleanly', () => {
  assert.equal(inspectBmp(Buffer.alloc(64, 0x89), 'png.bmp').ok, false);
});
