/* Desenho de uma arte no canvas. render() devolve as caixas clicáveis. */

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
function isLight(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114 > 150;
}
// aleatório repetível: a mesma arte sai igual na tela e na exportação
function seeded(seed) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
function roundRect(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// losango dos cards: quadrado girado 45° com cantos arredondados (lado = size)
function softDiamond(ctx, x, y, size, angle = Math.PI / 4) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  roundRect(ctx, -size / 2, -size / 2, size, size, size * .16);
  ctx.fill();
  ctx.restore();
}
function softTriangle(ctx, x, y, r, angle = 0) {
  const pts = [0, 1, 2].map(i => {
    const a = angle - Math.PI / 2 + i * Math.PI * 2 / 3;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  ctx.beginPath();
  ctx.moveTo(...mid(pts[2], pts[0]));
  for (let i = 0; i < 3; i++) ctx.arcTo(...pts[i], ...pts[(i + 1) % 3], r * .2);
  ctx.closePath();
  ctx.fill();
}
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

function gradient(ctx, W, H, a, b) {
  const g = ctx.createLinearGradient(0, 0, W * .35, H);
  g.addColorStop(0, a); g.addColorStop(1, b);
  return g;
}

function drawBackground(ctx, W, H, st, index) {
  const [c1, c2, accent] = st.colors;
  const u = Math.min(W, H);
  const rnd = seeded(index + 1 + (st.seed || 0));
  const fill = (s) => { ctx.fillStyle = s; ctx.fillRect(0, 0, W, H); };
  const soft = isLight(c1) ? c2 : '#ffffff';

  switch (st.bg) {
    case 'bolhas': {
      fill(gradient(ctx, W, H, c1, c2));
      ctx.fillStyle = rgba(soft, .12);
      const flip = index % 2;
      [[.92, .06, .42], [.06, .35, .25], [1.0, .62, .35], [.08, .93, .3]].forEach(([x, y, r]) =>
        circle(ctx, (flip ? 1 - x : x) * W, y * H, r * u));
      break;
    }
    case 'losangos': {
      fill(c1);
      const band = () => {
        ctx.beginPath();
        const y = H * (.19 + rnd() * .03), tilt = H * .03 * (index % 2 ? 1 : -1);
        ctx.moveTo(0, y - tilt);
        ctx.bezierCurveTo(W * .33, y + u * .09, W * .66, y - u * .04, W, y + tilt);
        ctx.lineTo(W, H * .54 + tilt);
        ctx.bezierCurveTo(W * .66, H * .56, W * .33, H * .62, 0, H * .5 - tilt);
        ctx.closePath();
      };
      band();
      ctx.fillStyle = gradient(ctx, W, H, c2, c2); ctx.fill();
      const step = u * .14, d = step * .27;
      ctx.fillStyle = rgba(isLight(c1) ? c2 : '#ffffff', .07);
      for (let row = 0, y = 0; y < H + step; row++, y += step * .75) {
        for (let x = (row % 2) * step / 2; x < W + step; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, y - d); ctx.lineTo(x + d, y); ctx.lineTo(x, y + d); ctx.lineTo(x - d, y);
          ctx.fill();
        }
      }
      break;
    }
    case 'curva': {
      fill(c2);
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(W, 0);
      ctx.lineTo(W, H * (index % 2 ? .66 : .4));
      ctx.quadraticCurveTo(W * .5, H * .53, 0, H * (index % 2 ? .4 : .66));
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'ondas': {
      fill(c1);
      for (let i = 0; i < 4; i++) {
        const y = H * (.45 + i * .14), amp = u * (.06 + rnd() * .05);
        ctx.fillStyle = rgba(c2, .35 + i * .18);
        ctx.beginPath(); ctx.moveTo(0, y);
        ctx.bezierCurveTo(W * .25, y - amp, W * .45, y + amp, W * .65, y);
        ctx.bezierCurveTo(W * .82, y - amp, W * .92, y, W, y + amp * .4);
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      }
      break;
    }
    case 'aneis': {
      fill(gradient(ctx, W, H, c1, c2));
      ctx.lineWidth = u * .012;
      [[.9, .08], [.05, .75]].forEach(([x, y]) => {
        for (let i = 1; i <= 7; i++) {
          ctx.strokeStyle = rgba(accent, .3 - i * .033);
          ctx.beginPath(); ctx.arc(x * W, y * H, i * u * .09, 0, Math.PI * 2); ctx.stroke();
        }
      });
      break;
    }
    case 'pontos': {
      fill(gradient(ctx, W, H, c1, c1));
      ctx.fillStyle = rgba(c2, .18); circle(ctx, W * .5, H * .72, u * .62);
      ctx.fillStyle = rgba(accent, .25);
      const s = u * .05;
      for (let y = s; y < H; y += s) for (let x = s / 2; x < W; x += s) circle(ctx, x, y, u * .0045);
      break;
    }
    case 'grade': {
      fill(gradient(ctx, W, H, c1, c2));
      ctx.strokeStyle = rgba(accent, .14); ctx.lineWidth = u * .002;
      ctx.beginPath();
      for (let x = 0; x < W; x += u * .08) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let y = 0; y < H; y += u * .08) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
      break;
    }
    case 'diagonal': {
      fill(c1);
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.moveTo(0, H * .68); ctx.lineTo(W, H * .36); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.fillStyle = rgba(accent, .25);
      ctx.beginPath(); ctx.moveTo(0, H * .71); ctx.lineTo(W, H * .39); ctx.lineTo(W, H * .42); ctx.lineTo(0, H * .74); ctx.fill();
      break;
    }
    case 'listras': {
      fill(gradient(ctx, W, H, c1, c2));
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-Math.PI / 7);
      const R = Math.hypot(W, H) / 2, s = u * .16;
      ctx.fillStyle = rgba(soft, .07);
      for (let x = -R; x < R; x += s * 2) ctx.fillRect(x, -R, s, R * 2);
      ctx.restore();
      break;
    }
    case 'manchas': {
      fill(c1);
      const cols = [c2, accent, c2, c2];
      cols.forEach((c, i) => {
        const x = rnd() * W, y = (i + rnd()) / cols.length * H, r = u * (.55 + rnd() * .35);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(c, i === 1 ? .55 : .95)); g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      });
      break;
    }
    case 'confete': {
      fill(gradient(ctx, W, H, c1, c2));
      for (let i = 0; i < 70; i++) {
        ctx.save();
        ctx.translate(rnd() * W, rnd() * H); ctx.rotate(rnd() * Math.PI);
        ctx.fillStyle = rgba([accent, '#ffffff', c2][i % 3], .55);
        if (i % 2) circle(ctx, 0, 0, u * .008); else ctx.fillRect(-u * .016, -u * .005, u * .032, u * .01);
        ctx.restore();
      }
      break;
    }
    case 'panorama': {
      // a fita usa a posição absoluta (tela + x), então emenda de uma imagem para a outra
      fill(gradient(ctx, W, H, c1, c1));
      const ribbon = (mid, amp, thick, phase, color) => {
        const yAt = (x) => H * mid + Math.sin((index + x / W) * 2.3 + phase) * H * amp;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) ctx.lineTo(W * i / 80, yAt(W * i / 80));
        for (let i = 80; i >= 0; i--) ctx.lineTo(W * i / 80, yAt(W * i / 80) + H * thick);
        ctx.closePath(); ctx.fillStyle = color; ctx.fill();
      };
      ribbon(.34, .09, .26, 0, c2);
      ribbon(.52, .12, .07, 1.6, rgba(accent, .28));
      ribbon(.72, .07, .03, 3.1, rgba(c2, .7));
      break;
    }
    case 'esferas': {
      fill(gradient(ctx, W, H, c1, c2));
      [[.9, .1, .22], [.04, .3, .13], [.96, .55, .1], [.08, .82, .26], [.82, .94, .15], [.22, .05, .06]].forEach(([x, y, r], i) => {
        const cx = (index % 2 ? 1 - x : x) * W, cy = y * H, R = r * u;
        const g = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .05, cx, cy, R);
        g.addColorStop(0, rgba(soft, .9));
        g.addColorStop(.45, i % 2 ? c1 : c2);
        g.addColorStop(1, i % 2 ? c2 : c1);
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = R * .4; ctx.shadowOffsetY = R * .2;
        ctx.fillStyle = g; circle(ctx, cx, cy, R);
        ctx.restore();
      });
      break;
    }
    case 'aurora': {
      fill(c1);
      [c2, accent, c2, accent].forEach((col, i) => {
        ctx.save();
        ctx.translate(W * (.1 + rnd() * .8), H * (.15 + i * .24));
        ctx.rotate(-.5 + rnd() * .4);
        ctx.scale(2.6, .7 + rnd() * .3);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, u * .5);
        g.addColorStop(0, rgba(col, i % 2 ? .35 : .85)); g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g; circle(ctx, 0, 0, u * .5);
        ctx.restore();
      });
      break;
    }
    case 'raios': {
      fill(gradient(ctx, W, H, c1, c2));
      const x = W / 2, y = H * .62, R = Math.hypot(W, H);
      ctx.fillStyle = rgba('#ffffff', isLight(c1) ? .22 : .08);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + index * .12;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, a, a + Math.PI / 18); ctx.fill();
      }
      break;
    }
    case 'hexagonos': {
      fill(gradient(ctx, W, H, c1, c2));
      const r = u * .075, stepX = r * Math.sqrt(3), stepY = r * 1.5;
      ctx.lineWidth = u * .004;
      for (let row = 0; row * stepY < H + r; row++) {
        for (let col = 0; col * stepX < W + stepX; col++) {
          const x = col * stepX + (row % 2) * stepX / 2, y = row * stepY;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3 + Math.PI / 6;
            ctx.lineTo(x + Math.cos(a) * r * .93, y + Math.sin(a) * r * .93);
          }
          ctx.closePath();
          ctx.strokeStyle = rgba(accent, .14); ctx.stroke();
          if (rnd() < .1) { ctx.fillStyle = rgba(accent, .22); ctx.fill(); }
        }
      }
      break;
    }
    case 'triangulos': {
      fill(gradient(ctx, W, H, c1, c2));
      const s = u * .2, hh = s * .87;
      for (let row = 0; row * hh < H; row++) {
        for (let col = -1; col * s / 2 < W; col++) {
          const x = col * s / 2, y = row * hh, up = (col + row) % 2 === 0;
          ctx.beginPath();
          ctx.moveTo(x, up ? y + hh : y); ctx.lineTo(x + s / 2, up ? y : y + hh); ctx.lineTo(x + s, up ? y + hh : y);
          ctx.closePath();
          const v = rnd();
          ctx.fillStyle = v < .5 ? rgba('#000000', v * .28) : rgba('#ffffff', (v - .5) * .22);
          ctx.fill();
        }
      }
      break;
    }
    case 'montanhas': {
      fill(gradient(ctx, W, H, c1, c1));
      ctx.fillStyle = rgba(accent, .22); circle(ctx, W * (index % 2 ? .22 : .78), H * .3, u * .14);
      [[.56, .3], [.67, .55], [.78, .8], [.88, 1]].forEach(([top, a]) => {
        ctx.fillStyle = rgba(c2, a);
        ctx.beginPath(); ctx.moveTo(0, H);
        const n = 5;
        for (let i = 0; i <= n; i++) ctx.lineTo(W * i / n, H * (top + (i % 2 ? -.07 : .03) * (.5 + rnd())));
        ctx.lineTo(W, H); ctx.fill();
      });
      break;
    }
    case 'topografia': {
      fill(gradient(ctx, W, H, c1, c2));
      ctx.lineWidth = u * .0035; ctx.strokeStyle = rgba(accent, .22);
      [[.85, .15], [.1, .72]].forEach(([px, py]) => {
        const p1 = rnd() * 6, p2 = rnd() * 6;
        for (let k = 1; k <= 11; k++) {
          ctx.beginPath();
          for (let i = 0; i <= 90; i++) {
            const a = i / 90 * Math.PI * 2;
            const r = k * u * .072 * (1 + .16 * Math.sin(a * 3 + p1 + k * .2) + .09 * Math.sin(a * 5 + p2));
            ctx.lineTo(px * W + Math.cos(a) * r, py * H + Math.sin(a) * r);
          }
          ctx.closePath(); ctx.stroke();
        }
      });
      break;
    }
    case 'zigzag': {
      fill(c1);
      const step = u * .125, amp = u * .055;
      const zig = (y) => { for (let i = 0; i * step <= W + step; i++) ctx.lineTo(i * step, y + (i % 2 ? amp : 0)); };
      ctx.fillStyle = c2;
      ctx.beginPath(); zig(H * .46); ctx.lineTo(W + step, H); ctx.lineTo(0, H); ctx.fill();
      ctx.strokeStyle = rgba(accent, .3); ctx.lineWidth = u * .018;
      [.39, .425].forEach(f => { ctx.beginPath(); zig(H * f); ctx.stroke(); });
      break;
    }
    case 'arcos': {
      fill(c1);
      const s = u * .25;
      for (let row = Math.floor(H * .6 / s); row * s < H; row++) {
        for (let col = 0; col * s < W; col++) {
          const x = col * s, y = row * s, turn = Math.floor(rnd() * 4);
          ctx.save();
          ctx.translate(x + s / 2, y + s / 2); ctx.rotate(turn * Math.PI / 2);
          ctx.fillStyle = [c2, accent, rgba(c2, .5)][Math.floor(rnd() * 3)];
          ctx.beginPath(); ctx.moveTo(-s / 2, -s / 2); ctx.arc(-s / 2, -s / 2, s, 0, Math.PI / 2); ctx.fill();
          ctx.restore();
        }
      }
      break;
    }
    case 'estrelas': {
      fill(gradient(ctx, W, H, c1, c2));
      const ink = isLight(c1) ? c2 : '#ffffff';
      for (let i = 0; i < 160; i++) {
        const x = rnd() * W, y = rnd() * H, r = u * (.0015 + rnd() * .004);
        ctx.fillStyle = rgba(ink, .25 + rnd() * .65);
        circle(ctx, x, y, r);
        if (i % 23 === 0) {
          const s = r * 7;
          ctx.beginPath();
          ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
          ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
        }
      }
      break;
    }
    case 'retro': {
      fill(gradient(ctx, W, H, c1, c1));
      const hz = H * .66;
      const sun = ctx.createLinearGradient(0, hz - u * .4, 0, hz);
      sun.addColorStop(0, accent); sun.addColorStop(1, c2);
      ctx.fillStyle = sun;
      ctx.beginPath(); ctx.arc(W / 2, hz, u * .4, Math.PI, 0); ctx.fill();
      ctx.fillStyle = c1;
      for (let i = 0; i < 6; i++) ctx.fillRect(0, hz - u * (.17 - i * .03), W, u * (.004 + i * .0022));
      ctx.fillRect(0, hz, W, H - hz);
      ctx.strokeStyle = rgba(c2, .85); ctx.lineWidth = u * .004;
      ctx.beginPath();
      for (let i = -8; i <= 8; i++) { ctx.moveTo(W / 2 + i * u * .04, hz); ctx.lineTo(W / 2 + i * u * .32, H); }
      for (let i = 0; i <= 9; i++) { const y = hz + (H - hz) * (i / 9) ** 2; ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
      break;
    }
    case 'papel': {
      fill(c1);
      [.34, .48, .62, .76].forEach((top, i) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = u * .04; ctx.shadowOffsetY = -u * .008;
        const a = rnd() * .08 - .04, b = rnd() * .08 - .04;
        ctx.beginPath(); ctx.moveTo(0, H * (top + a));
        ctx.bezierCurveTo(W * .3, H * (top - .08 + b), W * .65, H * (top + .09 + a), W, H * (top + b));
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        // mistura opaca das duas cores, para a sombra ficar limpa
        ctx.fillStyle = c1; ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = rgba(c2, .3 + i * .23); ctx.fill();
        ctx.restore();
      });
      break;
    }
    case 'vidro': {
      fill(gradient(ctx, W, H, c1, c2));
      [[.82, .14, .5, .3], [.12, .42, .42, -.25], [.88, .66, .46, -.35], [.2, .9, .56, .25]].forEach(([x, y, s, a]) => {
        const size = s * u;
        ctx.save();
        ctx.translate((index % 2 ? 1 - x : x) * W, y * H); ctx.rotate(a);
        roundRect(ctx, -size / 2, -size / 2, size, size, size * .22);
        const g = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
        g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,.04)');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = u * .003; ctx.stroke();
        ctx.restore();
      });
      break;
    }
    case 'circuito': {
      fill(gradient(ctx, W, H, c1, c2));
      const s = u * .05;
      ctx.lineWidth = u * .0035; ctx.lineJoin = 'round';
      for (let i = 0; i < 46; i++) {
        let x = Math.round(rnd() * W / s) * s, y = Math.round(rnd() * H / s) * s;
        ctx.strokeStyle = ctx.fillStyle = rgba(accent, .13 + rnd() * .2);
        circle(ctx, x, y, u * .007);
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 3; k++) {
          const len = s * (1 + Math.floor(rnd() * 4)), dir = rnd() < .5 ? -1 : 1;
          if (k % 2) y += len * dir; else x += len * dir;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
        circle(ctx, x, y, u * .007);
      }
      break;
    }
    case 'cantos':
    case 'tricantos': {
      fill(gradient(ctx, W, H, c1, c2));
      const ink = isLight(c1) ? accent : '#ffffff';
      const tri = st.bg === 'tricantos';
      // [x, y, tamanho, opacidade]: grande em cima à direita, menor embaixo à esquerda
      [[.93, .045, .56, .13], [.04, .93, .42, .1], [1.02, .6, .26, .07], [-.02, .3, .2, .06]].forEach(([x, y, s, a], i) => {
        const px = (index % 2 ? 1 - x : x) * W;
        ctx.fillStyle = rgba(ink, a);
        if (tri) softTriangle(ctx, px, y * H, s * u * .75, (i % 2 ? 1 : -1) * .35);
        else softDiamond(ctx, px, y * H, s * u);
      });
      break;
    }
    case 'cacho': {
      fill(gradient(ctx, W, H, c1, c2));
      const ink = isLight(c1) ? accent : '#ffffff';
      const step = u * .1, side = step * .62;
      // dois grupos de losanguinhos que vão sumindo a partir do canto
      [[1, 0, -1, 1], [0, 1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        const ox = (index % 2 ? 1 - cx : cx) * W, sx = index % 2 ? -dx : dx;
        for (let row = 0; row < 9; row++) {
          for (let col = 0; col < 7; col++) {
            const a = .17 * (1 - Math.hypot(col / 7, row / 9));
            if (a <= 0) continue;
            ctx.fillStyle = rgba(ink, a);
            softDiamond(ctx, ox + sx * (col + (row % 2) / 2) * step, cy * H + dy * row * step * .62, side);
          }
        }
      });
      break;
    }
    case 'tripadrao': {
      fill(gradient(ctx, W, H, c1, c1));
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.moveTo(0, H * .3); ctx.lineTo(W, H * .2); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      const step = u * .14;
      for (let row = 0; row * step * .9 < H + step; row++) {
        for (let col = 0; col * step < W + step; col++) {
          ctx.fillStyle = rgba(isLight(c1) ? accent : '#ffffff', .09);
          softTriangle(ctx, col * step + (row % 2) * step / 2, row * step * .9, step * .3, row % 2 ? Math.PI : 0);
        }
      }
      break;
    }
    case 'imagem': {
      fill(c1);
      if (st.bgImage) {
        drawCover(ctx, st.bgImage, 0, 0, W, H, .5, .5, 1);
        ctx.fillStyle = rgba(c1, st.bgDim); ctx.fillRect(0, 0, W, H);
      }
      break;
    }
    default:
      fill(gradient(ctx, W, H, c1, c2));
  }
}

function drawCover(ctx, img, x, y, w, h, px, py, zoom) {
  const s = Math.max(w / img.width, h / img.height) * zoom;
  const sw = w / s, sh = h / s;
  ctx.drawImage(img, (img.width - sw) * px, (img.height - sh) * py, sw, sh, x, y, w, h);
}

/* ---------- formas livres ---------- */
function drawShape(ctx, sh, W, H) {
  const s = sh.size * Math.min(W, H), r = s / 2;
  ctx.save();
  ctx.translate(sh.x * W, sh.y * H);
  ctx.rotate(sh.rot * Math.PI / 180);
  ctx.globalAlpha = sh.alpha;
  ctx.fillStyle = sh.color;
  ctx.strokeStyle = sh.color;
  const poly = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
  switch (sh.type) {
    case 'circulo': circle(ctx, 0, 0, r); break;
    case 'anel': ctx.lineWidth = s * .12; ctx.beginPath(); ctx.arc(0, 0, r - s * .06, 0, Math.PI * 2); ctx.stroke(); break;
    case 'quadrado': roundRect(ctx, -r, -r, s, s, s * .18); ctx.fill(); break;
    case 'losango': poly([[0, -r], [r, 0], [0, r], [-r, 0]]); break;
    case 'triangulo': poly([[0, -r], [r, r * .75], [-r, r * .75]]); break;
    case 'suave': softDiamond(ctx, 0, 0, s * .707); break;
    case 'trisuave': softTriangle(ctx, 0, 0, r); break;
    case 'pilula': roundRect(ctx, -r, -s * .18, s, s * .36, s); ctx.fill(); break;
    case 'estrela': poly([...Array(10)].map((_, i) => {
      const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r;
      return [Math.cos(a) * rr, Math.sin(a) * rr];
    })); break;
    case 'mancha':
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.bezierCurveTo(r * .7, -r * 1.05, r * 1.1, -r * .3, r * .9, r * .2);
      ctx.bezierCurveTo(r * .7, r * .8, r * .2, r * .7, -r * .2, r * .9);
      ctx.bezierCurveTo(-r * .8, r * 1.1, -r * 1.1, r * .3, -r * .9, -r * .2);
      ctx.bezierCurveTo(-r * .7, -r * .7, -r * .5, -r * .95, 0, -r);
      ctx.fill(); break;
    case 'brilho': {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, sh.color); g.addColorStop(1, rgba(sh.color, 0));
      ctx.fillStyle = g; circle(ctx, 0, 0, r); break;
    }
  }
  ctx.restore();
}

/* ---------- aparelhos ---------- */
function deviceMetrics(dev, img, landscape) {
  let aspect = dev.aspect || (img ? img.width / img.height : 9 / 19.5);
  let [t, r, b, l] = dev.b;
  // celular/tablet deitado: gira a tela e as bordas
  const canRotate = !['laptop', 'monitor', 'browser', 'none'].includes(dev.feature);
  const turned = landscape && canRotate;
  let unit = 1; // largura da tela em pé, na base "largura da tela atual = 1"
  if (turned) { unit = aspect; aspect = 1 / aspect; [t, r, b, l] = [r, b, l, t]; unit = 1 / aspect; }
  const b4 = { t: t * unit, r: r * unit, b: b * unit, l: l * unit };
  const sh = 1 / aspect;
  let ow = 1 + b4.l + b4.r, oh = sh + b4.t + b4.b;
  let bodyW = ow, bodyH = oh;
  if (dev.feature === 'laptop') { ow = bodyW * 1.16; oh = bodyH + .045; }
  if (dev.feature === 'monitor') { oh = bodyH + .14; }
  return { aspect, sh, b: b4, ow, oh, bodyW, bodyH, unit, turned };
}

// desenha o aparelho com o centro em (0,0) e largura total "width"
function drawDevice(ctx, dev, m, width, img, st, slide) {
  const k = width / m.ow;                 // k = largura da tela em pixels
  const c = FRAME_COLORS[st.frameColor];
  const bw = m.bodyW * k, bh = m.bodyH * k;
  const x = -bw / 2, y = -m.oh * k / 2;
  const R = dev.r * k * m.unit, SR = dev.sr * k * m.unit;
  const sx = x + m.b.l * k, sy = y + m.b.t * k, sw = k, shh = m.sh * k;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.38)';
  ctx.shadowBlur = st.shadow * k * .12;
  ctx.shadowOffsetY = st.shadow * k * .04;

  if (dev.feature === 'none') {
    roundRect(ctx, x, y, bw, bh, SR); ctx.fillStyle = '#000'; ctx.fill();
  } else {
    if (dev.feature === 'monitor') {
      ctx.fillStyle = c.edge;
      ctx.fillRect(-k * .07, y + bh - 1, k * .14, k * .115);
      roundRect(ctx, -k * .18, y + bh + k * .11, k * .36, k * .03, k * .012); ctx.fill();
    }
    roundRect(ctx, x, y, bw, bh, R); ctx.fillStyle = c.body; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = Math.max(1, k * m.unit * .006); ctx.strokeStyle = c.edge; ctx.stroke();
    // botões laterais
    if (['island', 'notch', 'home', 'punch', 'speaker'].includes(dev.feature) && !m.turned && dev.group !== 'Tablet') {
      ctx.fillStyle = c.edge;
      const t = k * .012;
      ctx.fillRect(x - t, y + bh * .2, t, bh * .08);
      ctx.fillRect(x - t, y + bh * .3, t, bh * .08);
      ctx.fillRect(x + bw, y + bh * .26, t, bh * .11);
    }
  }
  ctx.restore();

  // tela
  ctx.save();
  roundRect(ctx, sx, sy, sw, shh, SR); ctx.clip();
  if (img) {
    ctx.fillStyle = '#000'; ctx.fillRect(sx, sy, sw, shh);
    if (slide.fit === 'contain') {
      const s = Math.min(sw / img.width, shh / img.height) * slide.zoom;
      ctx.drawImage(img, sx + (sw - img.width * s) / 2, sy + (shh - img.height * s) / 2, img.width * s, img.height * s);
    } else {
      drawCover(ctx, img, sx, sy, sw, shh, .5, slide.panY, slide.zoom);
    }
  } else {
    drawPlaceholder(ctx, sx, sy, sw, shh, isLight(st.colors[1]) ? "#5b6be3" : st.colors[1]);
  }
  ctx.restore();

  drawFeature(ctx, dev, m, k, { x, y, bw, bh, sx, sy, sw, sh: shh }, c);
}

function drawFeature(ctx, dev, m, k, g, c) {
  const u = k * m.unit;                    // largura "em pé" da tela
  const cx = 0;
  ctx.save();
  ctx.fillStyle = '#050506';
  const f = dev.feature;
  if (f === 'island' || f === 'notch' || f === 'punch') {
    ctx.save();
    // no modo deitado o recorte vai para a lateral esquerda
    if (m.turned) { ctx.translate(g.sx, g.sy + g.sh / 2); ctx.rotate(-Math.PI / 2); }
    else ctx.translate(cx, g.sy);
    if (f === 'island') { const q = dev.cut || 1; roundRect(ctx, -u * .155 * q, u * .028, u * .31 * q, u * .092 * q, u); ctx.fill(); }
    else if (f === 'notch') {
      roundRect(ctx, -u * .23, -u * .06, u * .46, u * .138, u * .05); ctx.fill();
    } else circle(ctx, 0, u * .06, u * .027);
    ctx.restore();
  } else if (f === 'fold') {
    // vinco da dobra: atravessa o lado maior da tela (a câmera interna fica sob a tela)
    const mx = g.sx + g.sw / 2, my = g.sy + g.sh / 2, t = u * .022;
    const gr = m.turned ? ctx.createLinearGradient(mx - t, 0, mx + t, 0) : ctx.createLinearGradient(0, my - t, 0, my + t);
    [[0, 'rgba(0,0,0,0)'], [.4, 'rgba(0,0,0,.09)'], [.55, 'rgba(255,255,255,.12)'], [1, 'rgba(0,0,0,0)']].forEach(s => gr.addColorStop(...s));
    ctx.fillStyle = gr;
    if (m.turned) ctx.fillRect(mx - t, g.sy, t * 2, g.sh);
    else ctx.fillRect(g.sx, my - t, g.sw, t * 2);
  } else if (f === 'camera') {
    ctx.fillStyle = '#3b3c46';
    if (m.turned) circle(ctx, g.x + m.b.l * k / 2, g.sy + g.sh / 2, u * .007);
    else circle(ctx, 0, g.y + m.b.t * k / 2, u * .007);
  } else if (f === 'home') {
    ctx.strokeStyle = c.edge; ctx.lineWidth = u * .008;
    const r = (m.turned ? m.b.r : m.b.b) * k * .33;
    ctx.beginPath();
    if (m.turned) ctx.arc(g.sx + g.sw + m.b.r * k / 2, g.sy + g.sh / 2, r, 0, Math.PI * 2);
    else ctx.arc(0, g.sy + g.sh + m.b.b * k / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (f === 'speaker') {
    ctx.fillStyle = c.edge;
    if (!m.turned) { roundRect(ctx, -u * .08, g.y + m.b.t * k * .45, u * .16, u * .018, u); ctx.fill(); }
  } else if (f === 'laptop') {
    if (dev.notch) { roundRect(ctx, -k * .055, g.sy - k * .01, k * .11, k * .028, k * .008); ctx.fill(); }
    const bw = g.bw * 1.16, y = g.y + g.bh;
    ctx.fillStyle = c.edge;
    roundRect(ctx, -bw / 2, y - k * .002, bw, k * .03, k * .006); ctx.fill();
    ctx.fillStyle = c.body; ctx.globalAlpha = .25;
    roundRect(ctx, -k * .08, y - k * .002, k * .16, k * .012, k * .006); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = c.body;
    roundRect(ctx, -bw / 2 + k * .02, y + k * .028, bw - k * .04, k * .016, k * .008); ctx.fill();
  } else if (f === 'browser') {
    const h = m.b.t * k, cy = g.y + h / 2;
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { ctx.fillStyle = col; circle(ctx, g.x + h * (.5 + i * .45), cy, h * .14); });
    ctx.fillStyle = 'rgba(128,128,140,.25)';
    roundRect(ctx, -k * .22, cy - h * .27, k * .44, h * .54, h); ctx.fill();
  }
  ctx.restore();
}

function drawPlaceholder(ctx, x, y, w, h, color) {
  const u = Math.min(w, h);
  ctx.fillStyle = '#f2f3f8'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  roundRect(ctx, x + u * .06, y + u * .18, w - u * .12, u * .36, u * .05); ctx.fill();
  ctx.fillStyle = '#dfe2ee';
  for (let i = 0; i < 12; i++) {
    const yy = y + u * .6 + i * u * .2;
    roundRect(ctx, x + u * .06, yy, w - u * .12, u * .16, u * .035); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = `600 ${u * .06}px Segoe UI, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Envie sua captura', x + w / 2, y + u * .36);
}

/* ---------- texto ---------- */
function wrap(ctx, text, maxW) {
  const lines = [];
  for (const par of String(text).split('\n')) {
    let line = '';
    for (const word of par.split(/\s+/)) {
      const test = line ? line + ' ' + word : word;
      if (line && ctx.measureText(test).width > maxW) { lines.push(line); line = word; }
      else line = test;
    }
    lines.push(line);
  }
  return lines;
}

function layoutText(ctx, st, slide, maxW, maxH, base) {
  const blocks = [
    { text: slide.title, size: base * st.titleSize, weight: st.titleWeight, lh: 1.12, alpha: 1 },
    { text: slide.subtitle, size: base * st.subSize, weight: 400, lh: 1.3, alpha: .82 },
  ].filter(b => b.text.trim());
  let shrink = 1, height, width;
  for (let i = 0; i < 14; i++) {
    height = 0; width = 0;
    for (const b of blocks) {
      b.px = b.size * shrink;
      b.font = `${b.weight} ${b.px}px "${st.font}", "Segoe UI", sans-serif`;
      ctx.font = b.font;
      b.lines = wrap(ctx, b.text, maxW);
      width = Math.max(width, ...b.lines.map(l => ctx.measureText(l).width));
      height += b.lines.length * b.px * b.lh;
    }
    if (blocks.length > 1) height += base * .022 * shrink;
    if (height <= maxH && width <= maxW) break;
    shrink *= .92;
  }
  return { blocks, height, width, gap: base * .022 * shrink };
}

function drawText(ctx, t, x, y, align, color) {
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  t.blocks.forEach((b, i) => {
    if (i) y += t.gap;
    ctx.font = b.font; ctx.globalAlpha = b.alpha;
    for (const line of b.lines) { ctx.fillText(line, x, y + b.px * b.lh / 2); y += b.px * b.lh; }
  });
  ctx.globalAlpha = 1;
}

/* ---------- composição ---------- */
function render(ctx, W, H, st, slide, index) {
  const dev = DEVICES[st.device];
  const img = slide.img;
  const m = deviceMetrics(dev, img, st.landscape);
  const wide = W > H * 1.05;
  const tallDevice = m.ow / m.oh < .9;
  const short = H / W < .6;               // imagem de destaque
  const u = Math.min(W, H);
  const base = wide ? u * 1.05 : Math.min(W, H * .62);
  const pad = base * .075;

  let layout = st.layout;
  if (wide && (short || tallDevice) && layout !== 'cheio') layout = 'lado';
  if (!wide && layout === 'lado') layout = 'topo';

  ctx.save();
  ctx.clearRect(0, 0, W, H);
  drawBackground(ctx, W, H, st, index);
  slide.shapes.filter(s => !s.front).forEach(s => drawShape(ctx, s, W, H));

  const align = layout === 'topoesq' || layout === 'lado' ? 'left' : 'center';
  const maxTextW = layout === 'lado' ? W * .44 : W - pad * 2;
  const maxTextH = layout === 'lado' ? H - pad * 2 : H * (wide ? .24 : .3);
  const text = layoutText(ctx, st, slide, maxTextW, maxTextH, base);
  const textX = align === 'left' ? pad : W / 2;
  const gap = base * .06;

  let textY = wide ? H * .06 : H * .065;
  let dw, cx, cy, rot = 0;

  const fitWidth = (areaW, areaH) => Math.min(areaW, areaH * m.ow / m.oh);
  // largura "ideal": celulares sangram para baixo, telas largas aparecem inteiras
  const ideal = () => W * (wide ? .72 : tallDevice ? .8 : m.ow / m.oh > 1.2 ? .93 : .84);
  const place = (top, bottom) => {
    const h = dw * m.oh / m.ow, room = bottom - top;
    return h <= room ? top + (room - h) / 2 : top;
  };

  if (layout === 'lado') {
    textY = (H - text.height) / 2;
    const areaX = pad + maxTextW + gap;
    dw = tallDevice ? Math.min(W - areaX - pad, H * (short ? 1.35 : .9) * m.ow / m.oh)
      : fitWidth(W - areaX - pad * .4, H - pad * 2);
    cx = areaX + (W - areaX - pad) / 2;
    const h = dw * m.oh / m.ow;
    cy = h <= H - pad ? H / 2 : pad + h / 2;
  } else if (layout === 'baixo') {
    textY = H - text.height - H * .065;
    const bottom = textY - gap;
    dw = wide ? fitWidth(W * .72, bottom - pad) : ideal();
    const h = dw * m.oh / m.ow;
    cx = W / 2;
    cy = (h <= bottom - pad ? (pad + bottom) / 2 : bottom - h / 2);
  } else {
    const top = textY + text.height + gap;
    cx = W / 2;
    if (layout === 'inteiro' || (wide && layout !== 'cheio')) {
      dw = fitWidth(W * (wide ? .76 : .86), H - top - pad * .7);
    } else if (layout === 'inclinado') {
      dw = ideal() * .92; rot = index % 2 ? 9 : -9;
    } else if (layout === 'cheio') {
      dw = W * (wide ? .86 : 1) * (m.ow / m.bodyW);
    } else dw = ideal();
    const h = dw * m.oh / m.ow;
    if (layout === 'inclinado') cy = top + h / 2 + dw * .07;
    else if (layout === 'cheio') cy = Math.max(top, H - h) + h / 2;
    else cy = place(top, H - pad * .7) + h / 2;
  }

  // ajustes feitos pelo usuário (arrastar, tamanho, giro)
  dw *= slide.device.scale;
  cx += slide.device.dx * W;
  cy += slide.device.dy * H;
  rot += slide.device.rot;

  const boxes = {};
  if (!slide.hideDevice) {
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot * Math.PI / 180);
    drawDevice(ctx, dev, m, dw, img, st, slide);
    ctx.restore();
    boxes.device = { cx, cy, w: dw, h: dw * m.oh / m.ow, rot };
  }

  slide.shapes.filter(s => s.front).forEach(s => drawShape(ctx, s, W, H));

  const tx = textX + slide.text.dx * W, ty = textY + slide.text.dy * H;
  if (text.blocks.length) {
    drawText(ctx, text, tx, ty, align, st.colors[3]);
    const left = align === 'left' ? tx : tx - text.width / 2;
    boxes.text = { cx: left + text.width / 2, cy: ty + text.height / 2, w: text.width, h: text.height, rot: 0 };
  }
  boxes.shapes = slide.shapes.map(s => ({ cx: s.x * W, cy: s.y * H, w: s.size * u, h: s.size * u, rot: s.rot }));
  ctx.restore();
  return boxes;
}
