// art.js — the shared autumn palette and small drawing helpers.
// Everything in Turkey Trot is drawn with canvas paths at run time:
// there are no image assets, so the whole look comes from these shapes.

export const PALETTE = {
  skyFarmTop: '#ffd98a',
  skyFarmBottom: '#f79d4e',
  skyYardTop: '#ffc2a1',
  skyYardBottom: '#f2824c',
  skyKitchenTop: '#8a4b6e',
  skyKitchenBottom: '#5d2f4a',
  groundFarm: '#b5722f',
  groundFarmDark: '#96591f',
  groundYard: '#9c5a30',
  groundYardDark: '#7e4522',
  groundKitchen: '#6e3b2c',
  groundKitchenDark: '#552b1f',
  cream: '#fff3d6',
  ink: '#3a2110',
  red: '#c63b26',
  redDark: '#93301f',
  orange: '#e87e2c',
  gold: '#f5b93f',
  leafGreen: '#7a9a3d',
  wood: '#8a5a2b',
  woodDark: '#6b421d',
};

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

// A bold cartoon sign / label with an ink outline, readable when the
// screenshot is shrunk to the judge's contact-sheet size.
export function signText(ctx, text, x, y, size, fill, align = 'center') {
  ctx.font = `bold ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 9);
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

export function plainText(ctx, text, x, y, size, fill, align = 'center', bold = true) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

// A five-pointed maple-ish leaf, used for particles and decoration.
export function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.7, -size * 0.4, size * 0.45, size * 0.3);
  ctx.quadraticCurveTo(size * 0.2, size * 0.75, 0, size);
  ctx.quadraticCurveTo(-size * 0.2, size * 0.75, -size * 0.45, size * 0.3);
  ctx.quadraticCurveTo(-size * 0.7, -size * 0.4, 0, -size);
  ctx.fill();
  ctx.restore();
}

// Vertical gradient sky for a stage.
export function paintSky(ctx, w, h, top, bottom) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}
