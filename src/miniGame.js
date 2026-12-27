// Canvas Interactive Mini-Games Engine for Bao Family Panda Game

import { soundMgr } from './audio.js';

export class MiniGameController {
  constructor(canvasId, gameEngine) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.gameEngine = gameEngine;

    this.activeGame = null; // 'catch' or 'climb'
    this.animId = null;
    this.score = 0;
    this.lives = 3;
    this.gameRunning = false;

    // Catch Game State
    this.playerX = 320;
    this.playerWidth = 80;
    this.items = [];
    this.spawnCounter = 0;

    // Climb Game State
    this.climbPanda = {
      x: 200,
      y: 300,
      vx: 0,
      vy: 0,
      side: 'left', // 'left' or 'right'
      isJumping: stroke => false,
      heightMeters: 0
    };
    this.platforms = [];
    this.climbCameraY = 0;

    this.touchLeftActive = false;
    this.touchRightActive = false;

    // Bind input listeners
    this.initInput();
  }

  initInput() {
    if (!this.canvas) return;

    // Mouse/Touch controls
    const moveHandler = (e) => {
      if (!this.gameRunning) return;
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
      if (rect.width === 0) return;
      const scaleX = this.canvas.width / rect.width;

      if (this.activeGame === 'catch') {
        this.playerX = (clientX - rect.left) * scaleX;
        this.playerX = Math.max(this.playerWidth / 2, Math.min(this.canvas.width - this.playerWidth / 2, this.playerX));
      }
    };

    const jumpHandler = (e) => {
      if (!this.gameRunning) return;
      if (this.activeGame === 'climb') {
        this.jumpClimbPanda();
        if (e && e.cancelable) e.preventDefault();
      }
    };

    this.canvas.addEventListener('mousemove', moveHandler);
    this.canvas.addEventListener('touchmove', (e) => {
      moveHandler(e);
      if (this.gameRunning && e.cancelable) e.preventDefault();
    }, { passive: false });

    this.canvas.addEventListener('touchstart', (e) => {
      if (!this.gameRunning) return;
      if (this.activeGame === 'climb') {
        jumpHandler(e);
      } else {
        moveHandler(e);
      }
      if (e.cancelable) e.preventDefault();
    }, { passive: false });

    this.canvas.addEventListener('click', jumpHandler);

    // Mobile Control Buttons
    const btnLeft = document.getElementById('btn-mobile-left');
    const btnRight = document.getElementById('btn-mobile-right');
    const btnJump = document.getElementById('btn-mobile-jump');

    if (btnLeft) {
      const startLeft = (e) => { this.touchLeftActive = true; if (e.cancelable) e.preventDefault(); };
      const stopLeft = (e) => { this.touchLeftActive = false; if (e.cancelable) e.preventDefault(); };
      btnLeft.addEventListener('touchstart', startLeft, { passive: false });
      btnLeft.addEventListener('touchend', stopLeft, { passive: false });
      btnLeft.addEventListener('mousedown', startLeft);
      btnLeft.addEventListener('mouseup', stopLeft);
      btnLeft.addEventListener('mouseleave', stopLeft);
    }

    if (btnRight) {
      const startRight = (e) => { this.touchRightActive = true; if (e.cancelable) e.preventDefault(); };
      const stopRight = (e) => { this.touchRightActive = false; if (e.cancelable) e.preventDefault(); };
      btnRight.addEventListener('touchstart', startRight, { passive: false });
      btnRight.addEventListener('touchend', stopRight, { passive: false });
      btnRight.addEventListener('mousedown', startRight);
      btnRight.addEventListener('mouseup', stopRight);
      btnRight.addEventListener('mouseleave', stopRight);
    }

    if (btnJump) {
      btnJump.addEventListener('touchstart', (e) => {
        jumpHandler(e);
      }, { passive: false });
      btnJump.addEventListener('click', jumpHandler);
    }

    window.addEventListener('keydown', (e) => {
      if (!this.gameRunning) return;

      if (this.activeGame === 'catch') {
        if (e.key === 'ArrowLeft') {
          this.playerX = Math.max(this.playerWidth / 2, this.playerX - 25);
        } else if (e.key === 'ArrowRight') {
          this.playerX = Math.min(this.canvas.width - this.playerWidth / 2, this.playerX + 25);
        }
      } else if (this.activeGame === 'climb') {
        if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          this.jumpClimbPanda();
        }
      }
    });
  }

  // ==========================================
  // GAME 1: CATCH BAMBOO SHOOTS & WOTOU
  // ==========================================
  startCatchGame() {
    this.activeGame = 'catch';
    this.score = 0;
    this.lives = 3;
    this.items = [];
    this.playerX = this.canvas.width / 2;
    this.spawnCounter = 0;
    this.gameRunning = true;

    const catchCtrl = document.getElementById('mobile-catch-controls');
    const climbCtrl = document.getElementById('mobile-climb-controls');
    if (catchCtrl) catchCtrl.classList.remove('hidden');
    if (climbCtrl) climbCtrl.classList.add('hidden');

    this.updateHUD();
    this.loop();
  }

  updateCatch() {
    if (this.touchLeftActive) {
      this.playerX = Math.max(this.playerWidth / 2, this.playerX - 12);
    }
    if (this.touchRightActive) {
      this.playerX = Math.min(this.canvas.width - this.playerWidth / 2, this.playerX + 12);
    }

    this.spawnCounter++;
    // Spawn falling items
    if (this.spawnCounter % 30 === 0) {
      const types = [
        { type: 'shoot', emoji: '🎍', pts: 10, speed: 3 },
        { type: 'shoot', emoji: '🎍', pts: 10, speed: 3.5 },
        { type: 'wotou', emoji: '🍞', pts: 25, speed: 4 },
        { type: 'apple', emoji: '🍎', pts: 50, speed: 5 },
        { type: 'rock', emoji: '🪨', pts: -1, speed: 4.5 }
      ];
      const item = types[Math.floor(Math.random() * types.length)];
      this.items.push({
        x: Math.random() * (this.canvas.width - 40) + 20,
        y: -30,
        ...item
      });
    }

    const playerY = this.canvas.height - 40;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.y += item.speed;

      // Catch collision
      if (item.y >= playerY - 25 && item.y <= playerY + 25) {
        if (Math.abs(item.x - this.playerX) < this.playerWidth / 2 + 15) {
          if (item.type === 'rock') {
            this.lives--;
            soundMgr.playHurt();
            if (this.lives <= 0) {
              this.gameOver();
              return;
            }
          } else {
            this.score += item.pts;
            soundMgr.playCoin();
          }
          this.updateHUD();
          this.items.splice(i, 1);
          continue;
        }
      }

      if (item.y > this.canvas.height + 20) {
        this.items.splice(i, 1);
      }
    }
  }

  drawCatch() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Sky & Grass
    this.ctx.fillStyle = '#e0f2fe';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#86efac';
    this.ctx.fillRect(0, this.canvas.height - 30, this.canvas.width, 30);

    // Items
    this.ctx.font = '28px serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.items.forEach(item => {
      this.ctx.fillText(item.emoji, item.x, item.y);
    });

    // Player Panda Basket
    const pY = this.canvas.height - 35;
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(this.playerX, pY, 30, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#2d6a4f';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.arc(this.playerX - 22, pY - 22, 10, 0, Math.PI * 2);
    this.ctx.arc(this.playerX + 22, pY - 22, 10, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.font = '22px serif';
    this.ctx.fillText('🐼', this.playerX, pY);
  }

  // ==========================================
  // GAME 2: PANDA TREE & TOWER CLIMBER
  // ==========================================
  startClimbGame() {
    this.activeGame = 'climb';
    this.score = 0;
    this.lives = 3;
    this.climbPanda = {
      x: 160, // Left trunk position
      y: 280,
      targetX: 160,
      vy: 0,
      side: 'left',
      heightMeters: 0
    };
    this.climbCameraY = 0;
    this.platforms = [];
    this.gameRunning = true;

    const catchCtrl = document.getElementById('mobile-catch-controls');
    const climbCtrl = document.getElementById('mobile-climb-controls');
    if (catchCtrl) catchCtrl.classList.add('hidden');
    if (climbCtrl) climbCtrl.classList.remove('hidden');

    // Generate initial climb platforms / branches
    for (let i = 0; i < 10; i++) {
      this.platforms.push({
        y: 350 - i * 110,
        side: i % 2 === 0 ? 'left' : 'right',
        x: i % 2 === 0 ? 160 : 480,
        item: i > 1 ? (Math.random() > 0.4 ? (Math.random() > 0.5 ? '⭐' : '🎍') : null) : null
      });
    }

    this.updateHUD();
    this.loop();
  }

  jumpClimbPanda() {
    if (!this.gameRunning || this.activeGame !== 'climb') return;

    soundMgr.playPet();

    // Switch sides & launch upward
    if (this.climbPanda.side === 'left') {
      this.climbPanda.side = 'right';
      this.climbPanda.targetX = 480;
    } else {
      this.climbPanda.side = 'left';
      this.climbPanda.targetX = 160;
    }

    this.climbPanda.vy = -14; // Jump boost
    this.score += 15;
    this.climbPanda.heightMeters += 2;
    this.updateHUD();
  }

  updateClimb() {
    // Gravity & Horizontal interpolation
    this.climbPanda.vy += 0.8;
    this.climbPanda.y += this.climbPanda.vy;
    this.climbPanda.x += (this.climbPanda.targetX - this.climbPanda.x) * 0.25;

    // Camera scroll up when climbing high
    if (this.climbPanda.y < 200) {
      const diff = 200 - this.climbPanda.y;
      this.climbPanda.y = 200;
      this.platforms.forEach(p => (p.y += diff));
    }

    // Platform collision & Item collection
    this.platforms.forEach((p, idx) => {
      // Check collision when falling down onto platform
      if (
        this.climbPanda.vy > 0 &&
        Math.abs(this.climbPanda.x - p.x) < 40 &&
        Math.abs(this.climbPanda.y - p.y) < 25
      ) {
        this.climbPanda.y = p.y;
        this.climbPanda.vy = 0; // Landed

        // Collect item
        if (p.item) {
          if (p.item === '⭐') this.score += 30;
          if (p.item === '🎍') this.score += 20;
          soundMgr.playCoin();
          p.item = null;
          this.updateHUD();
        }
      }
    });

    // Spawn higher platforms
    const highestPlatform = this.platforms.reduce((min, p) => (p.y < min.y ? p : min), this.platforms[0]);
    if (highestPlatform.y > -100) {
      const side = Math.random() > 0.5 ? 'left' : 'right';
      const items = ['⭐', '🎍', '🍞', null];
      this.platforms.push({
        y: highestPlatform.y - 110,
        side: side,
        x: side === 'left' ? 160 : 480,
        item: items[Math.floor(Math.random() * items.length)]
      });
    }

    // Clean off-screen platforms below canvas
    this.platforms = this.platforms.filter(p => p.y < this.canvas.height + 100);

    // Fall below screen check (Lose life & respawn)
    if (this.climbPanda.y > this.canvas.height + 50) {
      this.lives--;
      soundMgr.playHurt();
      this.updateHUD();

      if (this.lives <= 0) {
        this.gameOver();
        return;
      }

      // Respawn on safest platform
      const safeP = this.platforms.find(p => p.y > 150 && p.y < 350) || this.platforms[0];
      if (safeP) {
        this.climbPanda.x = safeP.x;
        this.climbPanda.targetX = safeP.x;
        this.climbPanda.y = safeP.y - 30;
        this.climbPanda.vy = -6;
        this.climbPanda.side = safeP.side;
      }
    }
  }

  drawClimb() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Sky Background Gradient
    const grad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(1, '#86efac');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Left & Right Wooden Tree Trunks
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(100, 0, 40, this.canvas.height); // Left Trunk
    this.ctx.fillRect(500, 0, 40, this.canvas.height); // Right Trunk

    // Draw Platforms / Bamboo Branches
    this.platforms.forEach(p => {
      this.ctx.fillStyle = '#a16207';
      if (p.side === 'left') {
        this.ctx.fillRect(100, p.y, 100, 16);
      } else {
        this.ctx.fillRect(440, p.y, 100, 16);
      }

      // Draw Item on platform
      if (p.item) {
        this.ctx.font = '24px serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(p.item, p.x, p.y - 20);
      }
    });

    // Draw Altitude Meter Banner
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    this.ctx.fillRect(10, 10, 200, 36);
    this.ctx.strokeStyle = '#2d6a4f';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(10, 10, 200, 36);

    this.ctx.fillStyle = '#1b4332';
    this.ctx.font = 'bold 16px "Noto Sans TC", sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`🧗 高度: ${this.climbPanda.heightMeters} 米`, 20, 34);

    // Draw Climbing Panda Sprite
    this.ctx.font = '36px serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('🐼', this.climbPanda.x, this.climbPanda.y);

    // Jump Instruction Prompt
    this.ctx.fillStyle = 'rgba(0,0,0,0.6)';
    this.ctx.font = '14px "Noto Sans TC", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('💡 點擊畫面 / 按空白鍵 控制福寶向上跳躍攀爬！', this.canvas.width / 2, this.canvas.height - 15);
  }

  // ==========================================
  // GAME LOOP & HUD HANDLER
  // ==========================================
  loop() {
    if (!this.gameRunning) return;

    if (this.activeGame === 'catch') {
      this.updateCatch();
      this.drawCatch();
    } else if (this.activeGame === 'climb') {
      this.updateClimb();
      this.drawClimb();
    }

    this.animId = requestAnimationFrame(() => this.loop());
  }

  stopGame() {
    this.gameRunning = false;
    this.touchLeftActive = false;
    this.touchRightActive = false;

    const catchCtrl = document.getElementById('mobile-catch-controls');
    const climbCtrl = document.getElementById('mobile-climb-controls');
    if (catchCtrl) catchCtrl.classList.add('hidden');
    if (climbCtrl) climbCtrl.classList.add('hidden');

    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
  }

  updateHUD() {
    const scoreElem = document.getElementById('game-score');
    const livesElem = document.getElementById('game-lives');
    if (scoreElem) scoreElem.innerText = this.score;
    if (livesElem) {
      livesElem.innerText = '❤️'.repeat(Math.max(0, this.lives));
    }
  }

  gameOver() {
    this.stopGame();
    soundMgr.playLevelUp();

    const coinsEarned = Math.floor(this.score * 1.5);
    this.gameEngine.addCoins(coinsEarned);
    this.gameEngine.addXP(Math.floor(this.score / 2));

    alert(`🎉 遊戲結束！\n【${this.activeGame === 'catch' ? '接竹筍大挑戰' : '寶貝高空攀爬挑戰'}】\n最終得分: ${this.score} 分！\n獎勵獲得 🪙 ${coinsEarned} 寶貝幣！`);

    // Hide game container & unhide selection grid
    const container = document.getElementById('canvas-game-container');
    const selectionGrid = document.querySelector('.game-selection-grid');
    if (container) container.classList.add('hidden');
    if (selectionGrid) selectionGrid.classList.remove('hidden');
  }
}
