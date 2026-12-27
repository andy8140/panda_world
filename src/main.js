// Main Entry Point for Everland Bao Family Panda Interactive Game

import { soundMgr } from './audio.js';
import { GameEngine } from './gameEngine.js';
import { MiniGameController } from './miniGame.js';
import { KitchenController } from './kitchen.js';
import { ScrapbookController } from './scrapbook.js';
import { ShopController } from './shop.js';

class AppController {
  constructor() {
    this.engine = new GameEngine();
    this.miniGame = new MiniGameController('game-canvas', this.engine);
    this.kitchen = new KitchenController(this.engine, () => this.updateUI());
    this.scrapbook = new ScrapbookController(this.engine);
    this.shop = new ShopController(this.engine, () => this.updateUI());

    this.initCanvasParticleSystem();
    this.initEventListeners();
    this.startLoop();
    this.updateUI();
  }

  // Ambient floating background canvas (Seasons: Cherry blossoms, bubbles, maple leaves, snow)
  initCanvasParticleSystem() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const particles = [];
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 4 + 2,
        speedY: Math.random() * 1 + 0.5,
        speedX: Math.random() * 0.8 - 0.4,
        rot: Math.random() * Math.PI * 2
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rot += 0.02;

        if (p.y > height) {
          p.y = -10;
          p.x = Math.random() * width;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (this.engine.season === 'spring') {
          // Cherry Blossom Petals
          ctx.fillStyle = 'rgba(255, 182, 193, 0.7)';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.radius * 2, p.radius, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (this.engine.season === 'summer') {
          // Water Bubbles
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 2, 0, Math.PI * 2);
          ctx.stroke();
        } else if (this.engine.season === 'autumn') {
          // Maple Leaves
          ctx.fillStyle = 'rgba(249, 115, 22, 0.7)';
          ctx.fillRect(-p.radius, -p.radius, p.radius * 2, p.radius * 2);
        } else {
          // Snowflakes
          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      requestAnimationFrame(render);
    };

    render();
  }

  initEventListeners() {
    // Family Switcher Tabs
    const tabs = document.querySelectorAll('.panda-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        const pandaId = tab.getAttribute('data-panda');
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        this.engine.switchPanda(pandaId);
        soundMgr.playPet();
        this.updateUI();
      });
    });

    // Header Controls
    const btnSeason = document.getElementById('btn-season');
    if (btnSeason) {
      btnSeason.addEventListener('click', () => {
        const seasons = ['spring', 'summer', 'autumn', 'winter'];
        const icons = { spring: '🌸', summer: '☀️', autumn: '🍁', winter: '❄️' };
        const nextIdx = (seasons.indexOf(this.engine.season) + 1) % seasons.length;
        this.engine.season = seasons[nextIdx];

        document.body.className = `season-${this.engine.season}`;
        document.getElementById('season-icon').innerText = icons[this.engine.season];
        soundMgr.playTone(600, 'sine', 0.15);
      });
    }

    const btnSound = document.getElementById('btn-sound');
    if (btnSound) {
      btnSound.addEventListener('click', () => {
        const isMuted = soundMgr.toggleSound();
        document.getElementById('sound-icon').innerText = isMuted ? '🔊' : '🔇';
        if (isMuted) soundMgr.startBGM();
      });
    }

    const btnHelp = document.getElementById('btn-help');
    if (btnHelp) {
      btnHelp.addEventListener('click', () => {
        this.openModal('modal-lore');
      });
    }

    // Action Toolbar Buttons
    const actFeed = document.getElementById('act-feed');
    const drawerFood = document.getElementById('drawer-food');
    if (actFeed && drawerFood) {
      actFeed.addEventListener('click', () => {
        drawerFood.classList.toggle('hidden');
        soundMgr.playTone(500, 'sine', 0.1);
      });
    }

    const closeDrawerBtn = document.querySelectorAll('.close-drawer-btn');
    closeDrawerBtn.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetId = btn.getAttribute('data-target');
        const target = document.getElementById(targetId);
        if (target) target.classList.add('hidden');
      });
    });

    // Feeding Cards
    const foodCards = document.querySelectorAll('.food-card');
    foodCards.forEach(card => {
      card.addEventListener('click', () => {
        const foodType = card.getAttribute('data-food');
        if (this.engine.feed(foodType)) {
          soundMgr.playEating();
          this.triggerPandaAnimation('eating');
          this.spawnFloatingParticles('❤️');
          this.updateUI();
        } else {
          soundMgr.playHurt();
          alert('❌ 食材不足喔！可以在廚房手作窩窩頭或去商店補充食材！');
        }
      });
    });

    // Pet / Tickle Action
    const actPet = document.getElementById('act-pet');
    const pandaChar = document.getElementById('panda-character');
    const handlePet = () => {
      this.engine.pet();
      soundMgr.playPet();
      this.triggerPandaAnimation('happy');
      this.spawnFloatingParticles('✨');
      this.updateUI();
    };

    if (actPet) actPet.addEventListener('click', handlePet);
    if (pandaChar) pandaChar.addEventListener('click', handlePet);

    // Grooming Action
    const actGroom = document.getElementById('act-groom');
    if (actGroom) {
      actGroom.addEventListener('click', () => {
        this.engine.groom();
        soundMgr.playShower();
        this.triggerPandaAnimation('grooming');
        this.spawnFloatingParticles('🫧');
        this.updateUI();
      });
    }

    // Toys Placement Action
    const actToys = document.getElementById('act-toys');
    if (actToys) {
      actToys.addEventListener('click', () => {
        this.openModal('modal-shop');
      });
    }

    // Nap Time Action
    const actNap = document.getElementById('act-nap');
    if (actNap) {
      actNap.addEventListener('click', () => {
        this.engine.nap();
        soundMgr.playTone(300, 'sine', 0.4);
        this.triggerPandaAnimation('sleeping');
        this.spawnFloatingParticles('💤');
        this.updateUI();
      });
    }

    // Bottom Hub Navigation Modals
    const modalTriggers = [
      { btn: 'hub-minigames', modal: 'modal-minigames' },
      { btn: 'hub-kitchen', modal: 'modal-kitchen' },
      { btn: 'hub-scrapbook', modal: 'modal-scrapbook' },
      { btn: 'hub-shop', modal: 'modal-shop' },
      { btn: 'hub-lore', modal: 'modal-lore' }
    ];

    modalTriggers.forEach(item => {
      const btn = document.getElementById(item.btn);
      if (btn) {
        btn.addEventListener('click', () => {
          this.openModal(item.modal);
        });
      }
    });

    // Modal Close buttons
    const closeBtns = document.querySelectorAll('.modal-close');
    closeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = btn.closest('.modal-overlay');
        if (modal) modal.classList.add('hidden');
      });
    });

    // Canvas Mini-Game Trigger Functions
    const launchGame = (gameType) => {
      const selectionGrid = document.querySelector('.game-selection-grid');
      const gameContainer = document.getElementById('canvas-game-container');
      const gameTitle = document.getElementById('canvas-game-title');
      const modalBody = document.querySelector('#modal-minigames .modal-body');

      if (selectionGrid) selectionGrid.classList.add('hidden');
      if (gameContainer) gameContainer.classList.remove('hidden');
      if (modalBody) modalBody.scrollTop = 0;

      if (gameType === 'catch') {
        if (gameTitle) gameTitle.innerText = '接竹筍與窩窩頭大挑戰';
        this.miniGame.startCatchGame();
      } else {
        if (gameTitle) gameTitle.innerText = '寶貝攀爬木架高空挑戰';
        this.miniGame.startClimbGame();
      }
    };

    window.startCatchGame = () => launchGame('catch');
    window.startClimbGame = () => launchGame('climb');

    const btnStartCatch = document.getElementById('btn-start-catch');
    const btnStartClimb = document.getElementById('btn-start-climb');

    if (btnStartCatch) {
      btnStartCatch.addEventListener('click', () => launchGame('catch'));
      btnStartCatch.addEventListener('touchstart', (e) => {
        launchGame('catch');
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
    }

    if (btnStartClimb) {
      btnStartClimb.addEventListener('click', () => launchGame('climb'));
      btnStartClimb.addEventListener('touchstart', (e) => {
        launchGame('climb');
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
    }

    const btnQuitGame = document.getElementById('btn-quit-game');
    if (btnQuitGame) {
      const stopHandler = () => {
        this.miniGame.stopGame();
        const container = document.getElementById('canvas-game-container');
        const selectionGrid = document.querySelector('.game-selection-grid');
        if (container) container.classList.add('hidden');
        if (selectionGrid) selectionGrid.classList.remove('hidden');
      };
      btnQuitGame.addEventListener('click', stopHandler);
      btnQuitGame.addEventListener('touchstart', (e) => {
        stopHandler();
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
    }
  }

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('hidden');
      soundMgr.playTone(550, 'sine', 0.15);
      if (modalId === 'modal-shop') this.shop.initUI();
    }
  }

  triggerPandaAnimation(animClass) {
    const char = document.getElementById('panda-character');
    if (!char) return;

    char.className = `panda-character ${animClass}`;
    setTimeout(() => {
      char.className = 'panda-character idle';
    }, 2500);
  }

  spawnFloatingParticles(emoji) {
    const emitter = document.getElementById('heart-emitter');
    if (!emitter) return;

    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const particle = document.createElement('div');
        particle.className = 'heart-particle';
        particle.innerText = emoji;
        particle.style.left = `${(Math.random() - 0.5) * 60}px`;
        emitter.appendChild(particle);

        setTimeout(() => particle.remove(), 1200);
      }, i * 150);
    }
  }

  startLoop() {
    setInterval(() => {
      this.engine.decayStats();
      this.updateUI();
    }, 5000);
  }

  updateUI() {
    const panda = this.engine.getCurrentPanda();

    // Update Header Coins & Level
    const coinCount = document.getElementById('coin-count');
    const levelBadge = document.getElementById('level-badge');
    const xpFill = document.getElementById('xp-bar-fill');

    if (coinCount) coinCount.innerText = this.engine.coins.toLocaleString();
    if (levelBadge) levelBadge.innerText = `Lv. ${this.engine.level}`;
    if (xpFill) {
      const pct = Math.min(100, (this.engine.xp / this.engine.xpToNextLevel) * 100);
      xpFill.style.width = `${pct}%`;
    }

    // Update Panda Image & Quote
    const img = document.getElementById('panda-image');
    const speechText = document.getElementById('speech-text');

    if (img && panda) img.src = panda.avatar;
    if (speechText && panda) speechText.innerText = this.engine.getRandomQuote();

    // Update Meter Bars
    const mHunger = document.getElementById('meter-hunger');
    const mHappiness = document.getElementById('meter-happiness');
    const mEnergy = document.getElementById('meter-energy');
    const mClean = document.getElementById('meter-clean');

    const nHunger = document.getElementById('stat-hunger-num');
    const nHappiness = document.getElementById('stat-happiness-num');
    const nEnergy = document.getElementById('stat-energy-num');
    const nClean = document.getElementById('stat-clean-num');

    if (mHunger && panda) {
      mHunger.style.width = `${panda.stats.hunger}%`;
      nHunger.innerText = `${Math.round(panda.stats.hunger)}%`;
    }
    if (mHappiness && panda) {
      mHappiness.style.width = `${panda.stats.happiness}%`;
      nHappiness.innerText = `${Math.round(panda.stats.happiness)}%`;
    }
    if (mEnergy && panda) {
      mEnergy.style.width = `${panda.stats.energy}%`;
      nEnergy.innerText = `${Math.round(panda.stats.energy)}%`;
    }
    if (mClean && panda) {
      mClean.style.width = `${panda.stats.clean}%`;
      nClean.innerText = `${Math.round(panda.stats.clean)}%`;
    }

    // Inventory counts in Food drawer
    const cShoot = document.getElementById('count-shoot');
    const cWotou = document.getElementById('count-wotou');
    const cCarrot = document.getElementById('count-carrot');
    const cApple = document.getElementById('count-apple');

    if (cShoot) cShoot.innerText = `x ${this.engine.inventory.shoot}`;
    if (cWotou) cWotou.innerText = `x ${this.engine.inventory.wotou}`;
    if (cCarrot) cCarrot.innerText = `x ${this.engine.inventory.carrot}`;
    if (cApple) cApple.innerText = `x ${this.engine.inventory.apple}`;

    // Yard Decorations
    const decorContainer = document.getElementById('yard-decorations');
    if (decorContainer) {
      decorContainer.innerHTML = '';
      this.engine.placedToys.forEach(toy => {
        const toyEl = document.createElement('span');
        toyEl.className = 'placed-toy';
        toyEl.innerText = toy;
        decorContainer.appendChild(toyEl);
      });
    }
  }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  new AppController();
});
