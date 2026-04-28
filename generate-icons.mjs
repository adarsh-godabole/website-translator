// Run with: node generate-icons.mjs
// Generates simple PNG icons for the Chrome extension
import { createCanvas } from 'canvas';
import { writeFileSync, mkdirSync } from 'fs';

const sizes = [16, 48, 128];
mkdirSync('public/icons', { recursive: true });

for (const size of sizes) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background circle
  ctx.fillStyle = '#4F46E5';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();

  // Letter "T"
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.floor(size * 0.55)}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('T', size / 2, size / 2 + size * 0.03);

  writeFileSync(`public/icons/icon${size}.png`, canvas.toBuffer('image/png'));
  console.log(`Created icon${size}.png`);
}
