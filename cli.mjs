#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const COMPRESSION_NAMES = {
  0: 'BI_RGB (uncompressed)',
  1: 'BI_RLE8',
  2: 'BI_RLE4',
  3: 'BI_BITFIELDS'
};

export function inspectBmp(buf, fileName = 'image.bmp') {
  if (!Buffer.isBuffer(buf) || buf.length < 54) {
    return { ok: false, fileName, error: 'Buffer smaller than 54-byte BMP header.' };
  }
  if (buf[0] !== 0x42 || buf[1] !== 0x4d) {
    return { ok: false, fileName, error: 'Missing BM magic header signature.' };
  }
  const declaredFileSize = buf.readUInt32LE(2);
  const pixelOffset = buf.readUInt32LE(10);
  const dibHeaderSize = buf.readUInt32LE(14);
  if (dibHeaderSize < 40) {
    return { ok: false, fileName, error: `Unsupported DIB header size (${dibHeaderSize} B).` };
  }
  const width = buf.readInt32LE(18);
  const rawHeight = buf.readInt32LE(22);
  const height = Math.abs(rawHeight);
  const topDown = rawHeight < 0;
  const planes = buf.readUInt16LE(26);
  const bitsPerPixel = buf.readUInt16LE(28);
  const compression = buf.readUInt32LE(30);
  const xPpm = buf.readInt32LE(38);
  const yPpm = buf.readInt32LE(42);
  const dpiX = xPpm > 0 ? Math.round(xPpm / 39.3701) : 96;
  const dpiY = yPpm > 0 ? Math.round(yPpm / 39.3701) : 96;
  const megapixels = Number(((width * height) / 1_000_000).toFixed(3));
  const warnings = [];
  if (width <= 0 || height <= 0) warnings.push('Invalid non-positive bitmap dimensions.');
  if (planes !== 1) warnings.push(`Unexpected color plane count (${planes}).`);
  if (declaredFileSize > buf.length) warnings.push(`File truncated: header declares ${declaredFileSize} B, got ${buf.length} B.`);
  if (width * height > 25_000_000) warnings.push('Large bitmap (>25 MP); downsample before embedding in PDF.');
  return {
    ok: width > 0 && height > 0,
    fileName: path.basename(fileName),
    bytes: buf.length,
    width,
    height,
    topDown,
    bitsPerPixel,
    compression: COMPRESSION_NAMES[compression] || `code_${compression}`,
    dpiX,
    dpiY,
    pixelOffset,
    megapixels,
    warnings
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) {
    console.error('Usage: node cli.mjs <image.bmp> [--json]');
    process.exit(1);
  }
  const report = inspectBmp(fs.readFileSync(target), target);
  if (asJson) console.log(JSON.stringify(report, null, 2));
  else if (!report.ok) {
    console.error(`FAIL ${report.fileName}: ${report.error || report.warnings.join('; ')}`);
    process.exit(2);
  } else {
    console.log(`BMP Audit: ${report.fileName} (${report.width}x${report.height}px, ${report.bitsPerPixel}-bit, ${report.dpiX}x${report.dpiY} DPI)`);
    console.log(`  Compression: ${report.compression} | Size: ${report.bytes} B | Top-Down: ${report.topDown}`);
    for (const w of report.warnings) console.log(`  Warning: ${w}`);
  }
}
