// Mosslight Garden — plants.js
// How each crop looks at each stage of its life. Every crop has its own
// shape and its own fruit, drawn with plain canvas paths — no images, no
// borrowed art. Stage 0 is a sprout, 1 a young shoot, 2 a bushy plant,
// 3 full grown, 4 ripe with fruit. A wilted plant droops grey; a ripe one
// wears its fruit and a gold glow.

// stage: 0..4, size: the height the plant should fill, wilted: droop it.
export function drawPlant(ctx, crop, stage, cx, baseY, size, wilted) {
  const leaf = wilted ? '#8a8a7a' : crop.leaf;
  const fruit = wilted ? '#9a9a8a' : crop.color;
  const droop = wilted ? 0.45 : 1;
  const s = size / 100;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s * droop);
  ctx.lineCap = 'round';
  if (stage === 0) {
    drawSprout(ctx, leaf);
  } else if (stage === 1) {
    drawShoot(ctx, leaf, 34);
  } else {
    drawCropBody(ctx, crop, stage, leaf, fruit);
  }
  ctx.restore();
}

function drawSprout(ctx, leaf) {
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -16);
  ctx.stroke();
  ctx.fillStyle = leaf;
  leafPair(ctx, -8, -18, -1);
  leafPair(ctx, 8, -18, 1);
}

function drawShoot(ctx, leaf, h) {
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(4, -h / 2, 0, -h);
  ctx.stroke();
  ctx.fillStyle = leaf;
  leafPair(ctx, -7, -h * 0.55, -1);
  leafPair(ctx, 7, -h * 0.75, 1);
  ctx.beginPath();
  ctx.ellipse(0, -h - 4, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leafPair(ctx, x, y, dir) {
  ctx.beginPath();
  ctx.ellipse(x, y, 9, 5, dir * 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawCropBody(ctx, crop, stage, leaf, fruit) {
  switch (crop.id) {
    case 'radish': drawRadish(ctx, stage, leaf, fruit); break;
    case 'pea': drawPeaVine(ctx, stage, leaf, fruit); break;
    case 'bean': drawBean(ctx, stage, leaf, fruit); break;
    case 'carrot': drawCarrot(ctx, stage, leaf, fruit); break;
    case 'pepper': drawPepper(ctx, stage, leaf, fruit); break;
    case 'melon': drawMelon(ctx, stage, leaf, fruit); break;
    case 'berry': drawBerry(ctx, stage, leaf, fruit); break;
    case 'pumpkin': drawPumpkin(ctx, stage, leaf, fruit); break;
    default: drawShoot(ctx, leaf, 44);
  }
}

function stem(ctx, leaf, h, lean) {
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(lean, -h / 2, lean * 0.6, -h);
  ctx.stroke();
}

function bush(ctx, leaf, cx, cy, r) {
  ctx.fillStyle = leaf;
  for (const [dx, dy, rr] of [[-14, 0, 15], [12, -4, 16], [0, -14, 17], [-2, 6, 14]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, rr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRadish(ctx, stage, leaf, fruit) {
  stem(ctx, leaf, 30, 0);
  ctx.fillStyle = leaf;
  leafPair(ctx, -12, -26, -1);
  leafPair(ctx, 12, -26, 1);
  leafPair(ctx, 0, -34, 0);
  if (stage >= 3) {
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.arc(0, -4, stage === 4 ? 13 : 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-4, -8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPeaVine(ctx, stage, leaf, fruit) {
  stem(ctx, leaf, 52, 10);
  ctx.fillStyle = leaf;
  leafPair(ctx, -10, -26, -1);
  leafPair(ctx, 14, -40, 1);
  leafPair(ctx, -6, -50, -1);
  // curling tendril
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(16, -56, 6, 0, Math.PI * 1.5);
  ctx.stroke();
  if (stage >= 3) {
    ctx.fillStyle = fruit;
    for (const [x, y] of [[-12, -18], [10, -30], [2, -44]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 4, 10, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBean(ctx, stage, leaf, fruit) {
  stem(ctx, leaf, 40, -6);
  bush(ctx, leaf, 0, -34, 16);
  if (stage >= 3) {
    ctx.fillStyle = fruit;
    for (const [x, y] of [[-16, -30], [10, -44], [16, -22], [-4, -48]]) {
      ctx.beginPath();
      ctx.arc(x, y, stage === 4 ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 4) {
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(-16, -32, 2.5, 0, Math.PI * 2);
      ctx.arc(10, -46, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCarrot(ctx, stage, leaf, fruit) {
  stem(ctx, leaf, 26, 0);
  ctx.fillStyle = leaf;
  leafPair(ctx, -12, -22, -1);
  leafPair(ctx, 12, -22, 1);
  leafPair(ctx, -4, -30, -1);
  leafPair(ctx, 6, -30, 1);
  if (stage >= 3) {
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.moveTo(-9, -2);
    ctx.lineTo(9, -2);
    ctx.lineTo(0, stage === 4 ? 26 : 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 6);
    ctx.lineTo(5, 6);
    ctx.moveTo(-3, 12);
    ctx.lineTo(3, 12);
    ctx.stroke();
  }
}

function drawPepper(ctx, stage, leaf, fruit) {
  stem(ctx, leaf, 34, 4);
  bush(ctx, leaf, 0, -30, 15);
  if (stage >= 3) {
    ctx.fillStyle = fruit;
    for (const [x, y, a] of [[-14, -16, 0.5], [12, -20, -0.4], [0, -8, 0.1]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 6, 11, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawMelon(ctx, stage, leaf, fruit) {
  stem(ctx, leaf, 30, 0);
  ctx.fillStyle = leaf;
  leafPair(ctx, -14, -24, -1);
  leafPair(ctx, 14, -24, 1);
  if (stage >= 3) {
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.arc(0, -2, stage === 4 ? 17 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -2, stage === 4 ? 11 : 7, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBerry(ctx, stage, leaf, fruit) {
  stem(ctx, leaf, 44, 0);
  bush(ctx, leaf, 0, -36, 16);
  if (stage >= 3) {
    ctx.fillStyle = fruit;
    for (const [x, y] of [[-14, -32], [12, -40], [0, -50], [16, -28], [-6, -24]]) {
      ctx.beginPath();
      ctx.arc(x, y, stage === 4 ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(-15, -34, 2, 0, Math.PI * 2);
    ctx.arc(11, -42, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPumpkin(ctx, stage, leaf, fruit) {
  stem(ctx, leaf, 26, 0);
  ctx.fillStyle = leaf;
  leafPair(ctx, -16, -20, -1);
  leafPair(ctx, 16, -20, 1);
  if (stage >= 3) {
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.ellipse(0, 2, stage === 4 ? 20 : 14, stage === 4 ? 15 : 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,0,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -10);
    ctx.quadraticCurveTo(-10, 2, -8, 14);
    ctx.moveTo(8, -10);
    ctx.quadraticCurveTo(10, 2, 8, 14);
    ctx.stroke();
    if (stage === 4) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(-4, -12, 12, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
