window.EndingAnimation = (() => {
  'use strict';
  const W = 1672, H = 941, DURATION = 14.5;
  const ctx = document.getElementById('ending-scene').getContext('2d');
  const earthArt = new Image(), shipArt = new Image();
  earthArt.src = '/assets/victory_scene.png'; shipArt.src = '/assets/ship_side.png';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time = 0, playing = false, active = false, cycle = 0, last = performance.now();
  const C = { x: 1105, y: 447, r: 295 };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const lerp = (a, b, p) => a + (b - a) * p;
  let seed = 29811;
  const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
  const stars = Array.from({ length: 320 }, () => ({ x: random() * W, y: random() * H, r: .4 + random() * 1.55, phase: random() * 6.28 }));
  const dust = Array.from({ length: 290 }, () => ({ x: random() * W, y: random() * H, r: .5 + random() * 2.3, phase: random() * 6.28, alpha: .08 + random() * .3 }));
  const rocks = Array.from({ length: 35 }, (_, i) => {
    let x, y;
    do { x = random() * W; y = random() * H; } while (Math.hypot(x - C.x, y - C.y) < 365 || (x < 650 && y < 550));
    return { x, y, r: i < 5 ? 20 + random() * 24 : 5 + random() * 18, phase: random() * 6.28, tint: i % 3, tilt: random() * 6.28 };
  });
  const minerals = [
    { label: 'WATER ICE', color: '#72dcfa', deposit: 2.3, target: [947, 266], group: 0 },
    { label: 'QUARTZ', color: '#cba7ff', deposit: 5.4, target: [1246, 261], group: 1 },
    { label: 'IRON', color: '#ffc375', deposit: 8.5, target: [1284, 621], group: 2 }
  ];
  // Shared-edge hexagons turn the source Earth illustration into interlocking pieces.
  const cells = [], size = 49, step = Math.sqrt(3) * size;
  for (let row = -5; row <= 5; row++) for (let col = -5; col <= 5; col++) {
    const x = C.x + step * (col + (row & 1) * .5), y = C.y + row * 1.5 * size;
    if (Math.hypot(x - C.x, y - C.y) > C.r + size) continue;
    const a = Math.atan2(y - C.y, x - C.x);
    const group = a < -Math.PI / 3 || a > 2 * Math.PI / 3 ? 0 : a < Math.PI / 3 ? 1 : 2;
    cells.push({ x, y, row, col, group, phase: random() * 6.28 });
  }
  function glow(x, y, r, color, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, '#00000000');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  }
  function polygon(points, fill) {
    ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function background(t) {
    const base = ctx.createLinearGradient(0, 0, W, H);
    base.addColorStop(0, '#030c1a'); base.addColorStop(.52, '#06172d'); base.addColorStop(1, '#020916');
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    const drift = reduced ? 0 : t;
    glow(357 + Math.sin(drift * .13) * 20, 132, 470, '#0b408b', .48);
    glow(772 + Math.sin(drift * .09) * 26, 820, 455, '#065bb3', .36);
    glow(1215, 39 + Math.sin(drift * .11) * 17, 420, '#0b4d9d', .28);
    for (const d of dust) {
      const twinkle = .75 + .25 * Math.sin(drift * .7 + d.phase);
      ctx.fillStyle = `rgba(24, 108, 206, ${d.alpha * twinkle})`;
      ctx.beginPath(); ctx.arc(d.x + Math.sin(drift * .18 + d.phase) * 4, d.y, d.r, 0, 7); ctx.fill();
    }
    for (const s of stars) {
      ctx.fillStyle = `rgba(219, 244, 255, ${.48 + .4 * Math.sin(drift * 1.5 + s.phase) ** 2})`;
      ctx.beginPath(); ctx.arc(s.x, s.y + Math.sin(drift * .2 + s.phase) * 1.5, s.r, 0, 7); ctx.fill();
    }
    rocks.forEach((rock, i) => {
      const x = rock.x + Math.sin(drift * .35 + rock.phase) * (4 + rock.r * .2);
      const y = rock.y + Math.sin(drift * .62 + rock.phase) * (5 + rock.r * .22);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rock.tilt + drift * (i % 2 ? .035 : -.025));
      const r = rock.r, warm = rock.tint !== 2;
      polygon([[-r, -.3*r],[-.25*r,-r],[.65*r,-.8*r],[r,.15*r],[.3*r,r],[-.8*r,.7*r]], warm ? '#8b4f38' : '#6d7890');
      polygon([[-r,-.3*r],[-.25*r,-r],[.65*r,-.8*r],[.1*r,.15*r]], warm ? '#ffb363' : '#c5d2e7');
      polygon([[.65*r,-.8*r],[r,.15*r],[.3*r,r],[.1*r,.15*r]], warm ? '#c77842' : '#8997af');
      ctx.restore();
    });
  }
  function orbit(t) {
    ctx.save(); ctx.translate(C.x, C.y);
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = i ? '#46cadd48' : '#43e8ed95'; ctx.lineWidth = i ? 1.2 : 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 354 + i * 20, 345 + i * 18, 0, -.5 + t * .025, 4.3 + t * .025); ctx.stroke();
    }
    ctx.setLineDash([3, 10]); ctx.strokeStyle = '#70eaf477'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, 434, 349, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  function hexPath(x, y, r = size + .25) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 3;
      if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      else ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
  }
  function globe(t) {
    glow(C.x, C.y, 400, '#0c82cb', .36);
    ctx.save(); ctx.beginPath(); ctx.arc(C.x, C.y, C.r, 0, 7);
    ctx.fillStyle = '#071a34'; ctx.fill(); ctx.strokeStyle = '#54cbebbb'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(C.x, C.y, C.r, 0, 7); ctx.clip();
    const inner = ctx.createRadialGradient(C.x - 95, C.y - 125, 5, C.x, C.y, C.r);
    inner.addColorStop(0, '#123550'); inner.addColorStop(1, '#051526');
    ctx.fillStyle = inner; ctx.fillRect(C.x - C.r, C.y - C.r, C.r * 2, C.r * 2);
    for (const cell of cells) {
      const p = smooth((t - minerals[cell.group].deposit - .28 - ((cell.row + cell.col + 14) % 5) * .105) / 1.05);
      if (p <= 0) continue;
      const radial = Math.atan2(cell.y - C.y, cell.x - C.x);
      const travel = (1 - p) * (92 + Math.hypot(cell.x - C.x, cell.y - C.y) * .25);
      ctx.save(); ctx.translate(Math.cos(radial + cell.phase * .16) * travel, Math.sin(radial + cell.phase * .16) * travel);
      ctx.globalAlpha = p;
      hexPath(cell.x, cell.y); ctx.clip();
      if (earthArt.complete && earthArt.naturalWidth) ctx.drawImage(earthArt, cell.x - 50, cell.y - 50, 100, 100, cell.x - 50, cell.y - 50, 100, 100);
      else { ctx.fillStyle = cell.group === 0 ? '#73d0e8' : cell.group === 1 ? '#8074c4' : '#d8a15d'; ctx.fill(); }
      if (p < .98) { ctx.strokeStyle = '#d8fffc'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
    const assembled = smooth((t - 11.15) / 1.35);
    if (assembled && earthArt.complete && earthArt.naturalWidth) {
      ctx.save(); ctx.globalAlpha = assembled; ctx.beginPath(); ctx.arc(C.x, C.y, C.r, 0, 7); ctx.clip();
      ctx.drawImage(earthArt, 0, 0, W, H); ctx.restore();
    }
    ctx.save(); ctx.strokeStyle = '#80f1ffb8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(C.x, C.y, C.r + 4, 0, 7); ctx.stroke(); ctx.restore();
    if (t > 11.3) {
      const pulse = Math.sin(Math.PI * clamp((t - 11.3) / 1.5));
      glow(C.x, C.y, 490, '#b3f9eb', pulse * .52);
      ctx.strokeStyle = `rgba(177, 254, 239, ${pulse * .75})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(C.x, C.y, C.r + 8 + 75 * smooth((t - 11.3) / 1.5), 0, 7); ctx.stroke();
    }
  }
  function shipPosition(t) {
    const moments = [0, 2.3, 5.4, 8.5, 10.7], angles = [Math.PI, 3.85, 5.55, 7.3, 3 * Math.PI];
    let angle = angles[4];
    for (let i = 0; i < 4; i++) if (t <= moments[i + 1]) {
      angle = lerp(angles[i], angles[i + 1], smooth((t - moments[i]) / (moments[i + 1] - moments[i]))); break;
    }
    const x = C.x + Math.cos(angle) * 435, y = C.y + Math.sin(angle) * 350;
    const dock = smooth((t - 10.7) / 1.55);
    return { x: lerp(x, C.x - 175, dock), y: lerp(y, C.y + 15, dock), angle: t < 10.7 ? Math.atan2(350 * Math.cos(angle), -435 * Math.sin(angle)) : 0, opacity: 1 - smooth((t - 12.1) / .55) };
  }
  function shard(x, y, size, color, alpha = 1) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha; ctx.shadowColor = color; ctx.shadowBlur = 30;
    polygon([[0,-size],[size*.66,-size*.15],[size*.28,size],[-size*.58,size*.62],[-size*.75,-size*.2]], color);
    ctx.shadowBlur = 0;
    polygon([[0,-size],[size*.66,-size*.15],[0,size*.1]], '#f1ffffbb'); ctx.restore();
  }
  function drawMinerals(t) {
    minerals.forEach((mineral, i) => {
      const age = t - mineral.deposit;
      if (age < 0) return;
      const from = shipPosition(mineral.deposit), p = smooth(age / .95);
      if (age < 1.12) {
        const x = lerp(from.x, mineral.target[0], p), y = lerp(from.y, mineral.target[1], p) - 48 * Math.sin(Math.PI * p);
        glow(x, y, 65, mineral.color, .65 * (1 - p * .5));
        shard(x, y, 22 + 8 * p, mineral.color, 1 - smooth((age - .9) / .25));
        ctx.strokeStyle = mineral.color + '99'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.quadraticCurveTo((from.x + mineral.target[0]) / 2, (from.y + mineral.target[1]) / 2 - 65, x, y); ctx.stroke();
      } else {
        const alpha = clamp((t - mineral.deposit - 1.1) / .4);
        glow(...mineral.target, 52 + 7 * Math.sin(t * 2 + i), mineral.color, .48 * alpha);
        shard(...mineral.target, 17, mineral.color, .75 * alpha);
      }
    });
  }
  function drawShip(t) {
    if (t > 12.7) return;
    const p = shipPosition(t);
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.globalAlpha = p.opacity;
    glow(-69, 0, 63, '#15dfff', .8);
    if (shipArt.complete && shipArt.naturalWidth) ctx.drawImage(shipArt, -88, -35, 176, 70);
    else {
      polygon([[92,0],[-36,-30],[-8,0],[-36,30]], '#4da9dd');
      polygon([[92,0],[-8,0],[-36,30]], '#8fe8ee');
    }
    ctx.restore();
    for (let i = 1; i <= 8; i++) {
      const old = shipPosition(Math.max(0, t - i * .055));
      glow(old.x, old.y, 13, '#00daff', p.opacity * (1 - i / 9) * .5);
    }
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    background(t); orbit(t); globe(t); drawMinerals(t); drawShip(t);
  }
  function ui(t) {
    const finished = t >= 12.5;
    document.getElementById('ending-title').innerHTML = finished ? 'EARTH<br>ASSEMBLED' : 'REBUILDING<br>EARTH';
    document.getElementById('ending-subtitle').textContent = finished ? 'Three signatures secured · Core Warden defeated' : 'Three elements secured · one world to restore';
    document.getElementById('ending-eyebrow').textContent = finished ? 'EARTH BUILDER MISSION' : 'CORE WARDEN DEFEATED';
    document.getElementById('ending-status').textContent = finished ? 'MISSION COMPLETE' :
      t < 2.3 ? 'RETURNING TO EARTH' : t < 5.4 ? 'WATER ICE DELIVERED' :
      t < 8.5 ? 'QUARTZ DELIVERED' : t < 10.7 ? 'IRON DELIVERED' : 'ASSEMBLING EARTH';
    document.getElementById('ending-restart').hidden = !finished;
  }
  function frame(now, token) {
    if (!active || token !== cycle) return;
    if (playing) time = Math.min(DURATION, time + Math.min((now - last) / 1000, .1));
    if (time >= DURATION) playing = false;
    last = now; draw(time); ui(time); requestAnimationFrame(next => frame(next, token));
  }
  function start() {
    if (active) return;
    active = true;
    time = reduced ? DURATION : 0;
    playing = !reduced;
    last = performance.now();
    const token = ++cycle;
    requestAnimationFrame(next => frame(next, token));
  }
  function stop() { active = false; cycle++; }
  function replay() { time = 0; playing = true; last = performance.now(); }
  return { start, stop, replay };
})();
