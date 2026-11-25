import type { Bullet, Enemy, GameEngineApi, GameEngineCallbacks, Particle, DamageNumber } from './types';
import {
  CHAR_H,
  CHAR_W,
  ENEMY_FRAME_COUNT,
  FRAME_H,
  FRAME_W,
  PLAYER_FRAME_COUNT,
} from './constants';

let idCounter = 0;

// ✅ Зураг бэлэн эсэхийг найдвартай шалгах функц
function isSpriteReady(img: HTMLImageElement): boolean {
  return img.complete && img.naturalWidth > 0;
}

export function mountShooterGameEngine(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  api: GameEngineApi,
  callbacks: GameEngineCallbacks
): () => void {
  const { setHud, setScreen, setFinalScore, setFinalWave } = callbacks;

  // ✅ Нэг л зураг ашиглаж байгаа тул нэгийг устгав, onerror нэмэв
 const playerSprite = new Image();
playerSprite.src = '/spaceshooter/game_model1.png';
playerSprite.onerror = () => console.error('❌ game_model1.png олдсонгүй');

const enemySprite = new Image();  // ✅ Тусдаа зураг
enemySprite.src = '/spaceshooter/game_model2.png';
enemySprite.onerror = () => console.error('❌ game_model2.png олдсонгүй');

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  let running = false;
  let score = 0;
  let wave = 1;
  let health = 5;
  let ammo = 10;
  let reloading = false;
  let reloadTimer = 0;
  let waveTimer = 0;
  let spawnTimer = 0;
  let animFrame = 0;
  let animTimer = 0;
  const enemies: Enemy[] = [];
  const bullets: Bullet[] = [];
  const particles: Particle[] = [];
  const damageNumbers: DamageNumber[] = [];
  let mouseX = canvas.width / 2;
  let mouseY = canvas.height / 2;
  let shooting = false;
  let shootTimer = 0;
  let knockbackX = 0;
  let knockbackY = 0;
  let knockbackTimer = 0;
  let enemiesKilled = 0;
  let gameStartTime = 0;

  const onMouseMove = (e: MouseEvent) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  };
  const onMouseDown = (e: MouseEvent) => {
    if (e.button === 0) shooting = true;
  };
  const onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) shooting = false;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'KeyR' && !reloading && ammo < 10) startReload();
  };
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mouseup', onMouseUp);
  document.addEventListener('keydown', onKeyDown);

  function startReload() {
    reloading = true;
    reloadTimer = 120;
  }

  function spawnEnemy() {
    const W = canvas.width;
    const H = canvas.height;
    const side = Math.floor(Math.random() * 4);
    let x = 0;
    let y = 0;
    if (side === 0) {
      x = Math.random() * W;
      y = -60;
    } else if (side === 1) {
      x = W + 60;
      y = Math.random() * H;
    } else if (side === 2) {
      x = Math.random() * W;
      y = H + 60;
    } else {
      x = -60;
      y = Math.random() * H;
    }
    const hp = 1 + Math.floor(wave / 3);
    enemies.push({
      id: idCounter++,
      x,
      y,
      hp,
      maxHp: hp,
      speed: 0.8 + wave * 0.15 + Math.random() * 0.4,
      frame: Math.floor(Math.random() * ENEMY_FRAME_COUNT),
      frameTimer: 0,
      angle: Math.atan2(H / 2 - y, W / 2 - x),
    });
  }

  function shoot() {
    if (ammo <= 0) {
      startReload();
      return;
    }
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2 + 40;
    const dx = mouseX - cx;
    const dy = mouseY - cy;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    ammo--;
    bullets.push({
      id: idCounter++,
      x: cx,
      y: cy,
      vx: (dx / len) * 18,
      vy: (dy / len) * 18,
    });
    for (let i = 0; i < 6; i++) {
      particles.push({
        x: cx,
        y: cy - 20,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5 - 2,
        life: 10,
        color: '#ffaa00',
      });
    }
    if (ammo === 0) startReload();
  }

  function explodeEnemy(x: number, y: number) {
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 1 + Math.random() * 4;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 30 + Math.random() * 20,
        color: `hsl(${Math.random() * 30 + 10}, 90%, 55%)`,
      });
    }
  }

  function drawBackground(W: number, H: number) {
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55);
    sky.addColorStop(0, '#0d1028');
    sky.addColorStop(0.5, '#080a1a');
    sky.addColorStop(1, '#050508');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(0,255,200,0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#0a0c1e';
    const blds: [number, number, number, number][] = [
      [0, 0.4, 0.12, 0.6],
      [0.1, 0.3, 0.08, 0.7],
      [0.2, 0.35, 0.1, 0.65],
      [0.35, 0.25, 0.12, 0.75],
      [0.5, 0.38, 0.08, 0.62],
      [0.62, 0.28, 0.14, 0.72],
      [0.78, 0.33, 0.09, 0.67],
      [0.88, 0.4, 0.12, 0.6],
    ];
    blds.forEach(([x, y, w, h]) => ctx.fillRect(x * W, y * H, w * W, h * H));

    const grad = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.min(W, H) * 0.5);
    grad.addColorStop(0, 'rgba(0,255,200,0.07)');
    grad.addColorStop(0.45, 'rgba(0,120,200,0.02)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 0, W, H * 0.08);
  }

  function drawCharacter(W: number, H: number) {
  if (!isSpriteReady(playerSprite)) return;
  const cx = W / 2 - CHAR_W / 2 + knockbackX;
  const cy = H / 2 - CHAR_H / 2 + 40 + knockbackY;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(W / 2 + knockbackX, H / 2 + CHAR_H / 2 + 30 + knockbackY, CHAR_W / 2.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    playerSprite,
    animFrame * FRAME_W, 0, FRAME_W, FRAME_H,  // ← sprite sheet-с frame авна
    Math.round(cx), Math.round(cy), CHAR_W, CHAR_H
  );
} 

 function drawEnemy(e: Enemy) {
  if (!isSpriteReady(enemySprite)) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const px = Math.round(e.x);
  const py = Math.round(e.y);

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(px, py + CHAR_H * 0.6, CHAR_W * 0.35, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const movingLeft = Math.cos(e.angle) < 0;
  if (movingLeft) {
    ctx.translate(px + CHAR_W / 2, py);
    ctx.scale(-1, 1);
    ctx.drawImage(
      enemySprite,
      e.frame * FRAME_W, 0, FRAME_W, FRAME_H,  // ← sprite sheet-с frame авна
      -CHAR_W / 2, 0, CHAR_W, CHAR_H
    );
  } else {
    ctx.drawImage(
      enemySprite,
      e.frame * FRAME_W, 0, FRAME_W, FRAME_H,  // ← sprite sheet-с frame авна
      px - CHAR_W / 2, py, CHAR_W, CHAR_H
    );
  }

  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = 'rgba(255,60,80,0.22)';
  ctx.fillRect(px - CHAR_W / 2, py, CHAR_W, CHAR_H);
  ctx.globalCompositeOperation = 'source-over';

  if (e.hp < e.maxHp) {
    const bw = CHAR_W;
    ctx.fillStyle = '#333';
    ctx.fillRect(px - bw / 2, py - 10, bw, 5);
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(px - bw / 2, py - 10, bw * (e.hp / e.maxHp), 5);
  }
  ctx.restore();
}

  function drawBullet(b: Bullet) {
    ctx.save();
    ctx.fillStyle = '#ffff00';
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCrosshair() {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,50,50,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mouseX, mouseY, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mouseX - 18, mouseY);
    ctx.lineTo(mouseX - 6, mouseY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mouseX + 6, mouseY);
    ctx.lineTo(mouseX + 18, mouseY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mouseX, mouseY - 18);
    ctx.lineTo(mouseX, mouseY - 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mouseX, mouseY + 6);
    ctx.lineTo(mouseX, mouseY + 18);
    ctx.stroke();
    ctx.restore();
  }

  function drawHUD(W: number, H: number) {
    ctx.save();

    const compact = W < 480;
    const barH = compact ? 58 : 64;
    const padX = Math.max(12, Math.min(28, W * 0.035));
    const rowY = compact ? 36 : 38;
    const labelY = compact ? 16 : 18;
    const heartStep = compact ? 20 : 28;
    const scoreFontPx = compact ? 18 : 24;

    const topGrad = ctx.createLinearGradient(0, 0, 0, barH);
    topGrad.addColorStop(0, 'rgba(6,10,22,0.92)');
    topGrad.addColorStop(1, 'rgba(6,10,22,0.55)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, barH);
    ctx.strokeStyle = 'rgba(0,255,180,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, barH);
    ctx.lineTo(W, barH);
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.shadowBlur = 0;

    ctx.textAlign = 'left';
    ctx.font = `600 ${compact ? 9 : 10}px system-ui, 'Segoe UI', sans-serif`;
    ctx.fillStyle = 'rgba(0,255,180,0.55)';
    ctx.fillText('АМИ', padX, labelY);
    ctx.font = `bold ${compact ? 17 : 20}px system-ui, sans-serif`;
    const heartStartX = padX;
    for (let i = 0; i < 5; i++) {
      const hx = heartStartX + i * heartStep;
      if (i < health) {
        ctx.fillStyle = '#ff3355';
        ctx.shadowColor = 'rgba(255,50,80,0.5)';
        ctx.shadowBlur = 8;
      } else {
        ctx.fillStyle = 'rgba(45,48,58,0.95)';
        ctx.shadowBlur = 0;
      }
      ctx.fillText('♥', hx, rowY);
    }
    ctx.shadowBlur = 0;

    ctx.textAlign = 'center';
    ctx.font = `600 ${compact ? 9 : 10}px system-ui, 'Segoe UI', sans-serif`;
    ctx.fillStyle = 'rgba(0,255,180,0.5)';
    ctx.fillText('ОНОО', W / 2, labelY);
    ctx.font = `bold ${scoreFontPx}px ui-monospace, 'Cascadia Mono', 'Consolas', monospace`;
    ctx.fillStyle = '#e8fff5';
    ctx.shadowColor = 'rgba(0,255,180,0.35)';
    ctx.shadowBlur = 12;
    ctx.fillText(String(score), W / 2, rowY);
    ctx.shadowBlur = 0;
    ctx.font = `600 ${compact ? 10 : 11}px system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(255,180,100,0.95)';
    ctx.fillText(`ДАЛГАЛТ ${wave}`, W / 2, compact ? 48 : 52);

    ctx.textAlign = 'right';
    ctx.font = `600 ${compact ? 9 : 10}px system-ui, 'Segoe UI', sans-serif`;
    ctx.fillStyle = 'rgba(0,255,180,0.55)';
    ctx.fillText('СУМ', W - padX, labelY);

    const slotW = compact ? 5 : 7;
    const slotH = compact ? 14 : 16;
    const slotGap = compact ? 3 : 4;
    const totalAmmoW = 10 * slotW + 9 * slotGap;
    let ax = W - padX - totalAmmoW;
    const ammoY = rowY - slotH / 2;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i < ammo ? '#ffd54a' : 'rgba(40,44,55,0.95)';
      if (i < ammo) {
        ctx.shadowColor = 'rgba(255,200,60,0.4)';
        ctx.shadowBlur = 6;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(ax, ammoY, slotW, slotH, 2);
      } else {
        ctx.rect(ax, ammoY, slotW, slotH);
      }
      ctx.fill();
      ax += slotW + slotGap;
    }
    ctx.shadowBlur = 0;

    if (reloading) {
      ctx.textAlign = 'center';
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillStyle = '#ffaa44';
      ctx.shadowColor = 'rgba(255,150,50,0.6)';
      ctx.shadowBlur = 10;
      ctx.fillText('ЦЭНЭГЛЭЖ БАЙНА…', W / 2, H - 56);
      ctx.shadowBlur = 0;
      const progress = 1 - reloadTimer / 120;
      const rw = 140;
      const rx = W / 2 - rw / 2;
      const ry = H - 44;
      ctx.fillStyle = 'rgba(30,32,40,0.95)';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(rx, ry, rw, 8, 4);
      } else {
        ctx.rect(rx, ry, rw, 8);
      }
      ctx.fill();
      ctx.fillStyle = '#ff9933';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(rx, ry, rw * progress, 8, 4);
      } else {
        ctx.rect(rx, ry, rw * progress, 8);
      }
      ctx.fill();
    }

    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  function drawWaveBanner(W: number, H: number) {
    if (waveTimer > 0 && waveTimer > 100) {
      const alpha = Math.min(1, (waveTimer - 100) / 40);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ff6b35';
      ctx.font = "bold 52px 'Courier New'";
      ctx.textAlign = 'center';
      ctx.shadowColor = '#ff6b35';
      ctx.shadowBlur = 30;
      ctx.fillText(`WAVE ${wave}`, W / 2, H / 2 - 20);
      ctx.restore();
    }
  }

  function drawPlayerIndicators(W: number, H: number) {
    const cx = W / 2;
    const cy = H / 2 + 40;
    const indicatorY = cy - 80;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const heartGap = 28;
    const heartsStartX = cx - (health - 1) * heartGap / 2;

    for (let i = 0; i < health; i++) {
      const hx = heartsStartX + i * heartGap;
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillStyle = '#ff3355';
      ctx.shadowColor = 'rgba(255, 50, 80, 0.6)';
      ctx.shadowBlur = 10;
      ctx.fillText('♥', hx, indicatorY);
    }

    const ammoY = indicatorY + 32;
    ctx.font = 'bold 18px ui-monospace, monospace';
    ctx.fillStyle = '#ffd54a';
    ctx.shadowColor = 'rgba(255, 200, 60, 0.5)';
    ctx.shadowBlur = 8;
    ctx.fillText(`SUM: ${ammo}/10`, cx, ammoY);

    ctx.restore();
  }

  let animId = 0;

  function endGame() {
    setFinalScore(score);
    setFinalWave(wave);

    // Save game stats and sync daily tasks
    const timeSpend = Math.max(
      1,
      Math.round((Date.now() - gameStartTime) / 60000),
    ); // minutes
    fetch('/api/game2/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        score,
        enemiesKilled,
        wave,
        timeSpend,
      }),
    })
      .then(() => fetch('/api/tasks/sync', { method: 'POST' }))
      .catch((error) => {
        console.error('Error ending game:', error);
      });

    setScreen('gameover');
  }

  function gameLoop() {
    animId = requestAnimationFrame(gameLoop);
    const W = canvas.width;
    const H = canvas.height;

    if (!running) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      return;
    }

    animTimer++;
    if (animTimer > 8) {
      animTimer = 0;
      animFrame = (animFrame + 1) % PLAYER_FRAME_COUNT;
    }

    if (reloading) {
      reloadTimer--;
      if (reloadTimer <= 0) {
        reloading = false;
        ammo = 10;
      }
    }

    if (shooting && !reloading) {
      shootTimer++;
      if (shootTimer >= 8) {
        shootTimer = 0;
        shoot();
      }
    }

    if (waveTimer > 0) waveTimer--;
    spawnTimer++;
    const spawnRate = Math.max(25, 90 - wave * 8);
    if (spawnTimer >= spawnRate) {
      spawnTimer = 0;
      const count = 1 + Math.floor(wave / 4);
      for (let i = 0; i < count; i++) spawnEnemy();
    }

    const cx = W / 2;
    const cy = H / 2 + 40;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.angle = Math.atan2(cy - e.y, cx - e.x);
      e.x += Math.cos(e.angle) * e.speed;
      e.y += Math.sin(e.angle) * e.speed;

      e.frameTimer++;
      if (e.frameTimer > 6) {
        e.frameTimer = 0;
        e.frame = (e.frame + 1) % ENEMY_FRAME_COUNT;
      }

      if (Math.abs(e.x - cx) < CHAR_W / 2 && Math.abs(e.y - cy) < CHAR_H / 2) {
        health--;
        enemiesKilled++;
        knockbackTimer = 15;
        const angle = Math.atan2(cy - e.y, cx - e.x);
        knockbackX = Math.cos(angle) * 20;
        knockbackY = Math.sin(angle) * 20;
        damageNumbers.push({
          x: cx,
          y: cy - 60,
          life: 40,
          value: 1,
        });
        explodeEnemy(e.x, e.y);
        enemies.splice(i, 1);
        if (health <= 0) {
          running = false;
          endGame();
          return;
        }
        continue;
      }
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx;
      b.y += b.vy;
      if (b.x < -50 || b.x > W + 50 || b.y < -50 || b.y > H + 50) {
        bullets.splice(i, 1);
        continue;
      }
      let hit = false;
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (
          Math.abs(b.x - e.x) < CHAR_W / 2 &&
          Math.abs(b.y - (e.y + CHAR_H / 2)) < CHAR_H / 2
        ) {
          e.hp--;
          if (e.hp <= 0) {
            score += 10 * wave;
            enemiesKilled++;
            explodeEnemy(e.x, e.y + CHAR_H / 2);
            enemies.splice(j, 1);
            if (enemies.length === 0) {
              wave++;
              waveTimer = 180;
              spawnTimer = 0;
              score += wave * 50;
            }
          }
          bullets.splice(i, 1);
          hit = true;
          break;
        }
      }
      if (hit) continue;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.life--;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = damageNumbers.length - 1; i >= 0; i--) {
      const d = damageNumbers[i];
      d.y -= 1.5;
      d.life--;
      if (d.life <= 0) damageNumbers.splice(i, 1);
    }

    if (knockbackTimer > 0) {
      knockbackTimer--;
      const progress = knockbackTimer / 15;
      const easeOut = Math.sqrt(progress);
      knockbackX *= easeOut;
      knockbackY *= easeOut;
    }

    drawBackground(W, H);

    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.life / 50;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    damageNumbers.forEach(d => {
      ctx.save();
      const alpha = Math.max(0, d.life / 40);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ff3355';
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#ff3355';
      ctx.shadowBlur = 12;
      ctx.fillText(`-${d.value}`, d.x, d.y);
      ctx.restore();
    });

    enemies.forEach(e => drawEnemy(e));
    bullets.forEach(b => drawBullet(b));
    drawCharacter(W, H);
    drawPlayerIndicators(W, H);
    drawCrosshair();
    drawHUD(W, H);
    drawWaveBanner(W, H);

    setHud({ score, wave, health, ammo, reloading });
  }

  api.startGame = (name: string) => {
    score = 0;
    wave = 1;
    health = 5;
    ammo = 10;
    reloading = false;
    reloadTimer = 0;
    waveTimer = 180;
    spawnTimer = 0;
    animFrame = 0;
    animTimer = 0;
    shooting = false;
    shootTimer = 0;
    knockbackX = 0;
    knockbackY = 0;
    knockbackTimer = 0;
    enemiesKilled = 0;
    gameStartTime = Date.now();
    enemies.length = 0;
    bullets.length = 0;
    particles.length = 0;
    damageNumbers.length = 0;
    api.playerName = name || 'PLAYER';
    running = true;
    setScreen('playing');
  };

  gameLoop();

  return () => {
    cancelAnimationFrame(animId);
    canvas.removeEventListener('mousemove', onMouseMove);
    canvas.removeEventListener('mousedown', onMouseDown);
    canvas.removeEventListener('mouseup', onMouseUp);
    document.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', resize);
  };
}
