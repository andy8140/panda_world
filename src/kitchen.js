// Grandpa's Randomized Recipe Bakery & Creative Kitchen Module

import { soundMgr } from './audio.js';

const ALL_INGREDIENTS = [
  { id: 'corn', name: '🌽 玉米面', unit: 'g', step: 30 },
  { id: 'soy', name: '🫘 大豆粉', unit: 'g', step: 20 },
  { id: 'rice', name: '🌾 糙米粉', unit: 'g', step: 20 },
  { id: 'egg', name: '🥚 鮮雞蛋', unit: '顆', step: 1 },
  { id: 'shoot', name: '🎍 鮮竹筍', unit: 'g', step: 20 },
  { id: 'carrot', name: '🥕 甜胡蘿蔔', unit: 'g', step: 20 },
  { id: 'apple', name: '🍎 蜜蘋果', unit: 'g', step: 20 }
];

const DISH_PREFIXES = ['姜爺爺特製', '宋爺爺私房', '福寶最愛', '愛寶神仙', '樂寶帥氣', '雙胞胎歡樂', '愛寶樂園'];
const DISH_SUFFIXES = ['黃金窩窩頭', '鮮筍抹茶餅', '胡蘿蔔愛心派', '蜜果水晶塔', '竹香彩虹糕', '鮮奶雙拼塔'];
const DISH_ICONS = ['🍞', '🎍', '🥕', '🍎', '🍰', '🥧', '🧇'];

export class KitchenController {
  constructor(gameEngine, onUpdateUI) {
    this.gameEngine = gameEngine;
    this.onUpdateUI = onUpdateUI;
    this.currentRecipe = null;
    this.currentMix = { corn: 0, soy: 0, rice: 0, egg: 0, shoot: 0, carrot: 0, apple: 0 };
    this.isSteaming = false;
    this.isMixed = false;

    this.currentRecipe = this.generateRandomRecipe();
    this.initUI();
  }

  generateRandomRecipe() {
    const prefix = DISH_PREFIXES[Math.floor(Math.random() * DISH_PREFIXES.length)];
    const suffix = DISH_SUFFIXES[Math.floor(Math.random() * DISH_SUFFIXES.length)];
    const name = `${prefix} ${suffix}`;
    const icon = DISH_ICONS[Math.floor(Math.random() * DISH_ICONS.length)];

    const shuffled = [...ALL_INGREDIENTS].sort(() => 0.5 - Math.random());
    const count = Math.floor(Math.random() * 3) + 2; // 2, 3, or 4 required ingredients
    const selected = shuffled.slice(0, count);

    const target = {};
    selected.forEach(ing => {
      const steps = Math.floor(Math.random() * 2) + 1; // 1 or 2 steps
      target[ing.id] = ing.step * steps;
    });

    const rewardTypes = ['wotou', 'shoot', 'carrot', 'apple'];
    const rType = rewardTypes[Math.floor(Math.random() * rewardTypes.length)];
    const rNames = { wotou: '🍞 窩窩頭', shoot: '🎍 鮮竹筍', carrot: '🥕 甜胡蘿蔔', apple: '🍎 蜜蘋果' };

    return {
      name,
      icon,
      target,
      reward: {
        type: rType,
        count: 4,
        coins: 80,
        xp: 40,
        text: `獲得 ${rNames[rType]} x 4！`
      }
    };
  }

  initUI() {
    // Roll Recipe Button
    const btnRoll = document.getElementById('btn-roll-recipe');
    if (btnRoll) {
      const rollHandler = (e) => {
        if (e.cancelable) e.preventDefault();
        if (this.isSteaming) return;
        this.currentRecipe = this.generateRandomRecipe();
        this.resetRecipe();
        soundMgr.playTone(520, 'sine', 0.15);
      };
      btnRoll.addEventListener('click', rollHandler);
      btnRoll.addEventListener('touchstart', rollHandler, { passive: false });
    }

    // Ingredient Buttons
    const ingBtns = document.querySelectorAll('.ing-btn');
    ingBtns.forEach(btn => {
      const handler = (e) => {
        if (e.cancelable) e.preventDefault();
        const type = btn.getAttribute('data-ing');
        this.addIngredient(type);
      };
      btn.addEventListener('click', handler);
      btn.addEventListener('touchstart', handler, { passive: false });
    });

    // Action Buttons
    const btnMix = document.getElementById('btn-mix-dough');
    const btnSteam = document.getElementById('btn-steam-wotou');
    const btnReset = document.getElementById('btn-reset-recipe');

    if (btnMix) {
      btnMix.addEventListener('click', () => this.mixDough());
      btnMix.addEventListener('touchstart', (e) => {
        this.mixDough();
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
    }

    if (btnSteam) {
      btnSteam.addEventListener('click', () => this.steamWotou());
      btnSteam.addEventListener('touchstart', (e) => {
        this.steamWotou();
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
    }

    if (btnReset) {
      btnReset.addEventListener('click', () => this.resetRecipe());
      btnReset.addEventListener('touchstart', (e) => {
        this.resetRecipe();
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
    }

    this.updateRecipeDisplay();
  }

  showToast(msg) {
    let toast = document.getElementById('kitchen-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'kitchen-toast';
      toast.className = 'kitchen-toast';
      const container = document.querySelector('#modal-kitchen .modal-body');
      if (container) container.appendChild(toast);
    }
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  addIngredient(type) {
    if (this.isSteaming || this.isMixed) return;

    const increments = { corn: 30, soy: 20, rice: 20, egg: 1, shoot: 20, carrot: 20, apple: 20 };
    if (increments[type]) {
      this.currentMix[type] += increments[type];
      soundMgr.playTone(420, 'sine', 0.1);
      this.updateRecipeDisplay();
    }
  }

  updateRecipeDisplay() {
    if (!this.currentRecipe) return;

    // Header Banner Info
    const rIcon = document.getElementById('recipe-icon');
    const rName = document.getElementById('recipe-name');
    if (rIcon) rIcon.innerText = this.currentRecipe.icon;
    if (rName) rName.innerText = this.currentRecipe.name;

    // Progress List
    const container = document.getElementById('recipe-progress-container');
    const ingNames = {
      corn: '🌽 玉米面',
      soy: '🫘 大豆粉',
      rice: '🌾 糙米粉',
      egg: '🥚 鮮雞蛋',
      shoot: '🎍 鮮竹筍',
      carrot: '🥕 甜胡蘿蔔',
      apple: '🍎 蜜蘋果'
    };

    if (container) {
      let html = '';
      Object.keys(this.currentRecipe.target).forEach(key => {
        const unit = key === 'egg' ? '顆' : 'g';
        const current = this.currentMix[key] || 0;
        const req = this.currentRecipe.target[key];
        const isDone = current >= req;
        html += `
          <div class="recipe-item ${isDone ? 'item-done' : ''}">
            <span>${ingNames[key] || key}:</span>
            <strong>${current} / ${req}${unit} ${isDone ? '✅' : ''}</strong>
          </div>
        `;
      });
      container.innerHTML = html;
    }

    // Bowl Visuals
    const bowlContents = document.getElementById('bowl-contents');
    if (bowlContents) {
      const emojiMap = { corn: '🌽', soy: '🫘', rice: '🌾', egg: '🥚', shoot: '🎍', carrot: '🥕', apple: '🍎' };
      let dots = '';
      Object.keys(this.currentMix).forEach(k => {
        if (this.currentMix[k] > 0) dots += emojiMap[k];
      });
      bowlContents.innerHTML = dots;
    }

    // Action Buttons
    const btnMix = document.getElementById('btn-mix-dough');
    const btnSteam = document.getElementById('btn-steam-wotou');

    if (this.isSteaming) {
      if (btnMix) btnMix.disabled = true;
      if (btnSteam) btnSteam.disabled = true;
      return;
    }

    if (this.isMixed) {
      if (btnMix) btnMix.disabled = true;
      if (btnSteam) btnSteam.disabled = false;
      return;
    }

    const isReady = Object.keys(this.currentRecipe.target).every(
      k => (this.currentMix[k] || 0) >= this.currentRecipe.target[k]
    );

    if (btnMix) btnMix.disabled = !isReady;
    if (btnSteam) btnSteam.disabled = true;
  }

  mixDough() {
    if (this.isMixed || this.isSteaming) return;
    this.isMixed = true;

    soundMgr.playTone(600, 'triangle', 0.3);
    this.showToast(`🥣 ${this.currentRecipe.name}麵團揉好了！點擊上籠蒸煮！`);
    this.updateRecipeDisplay();
  }

  steamWotou() {
    if (this.isSteaming || !this.isMixed) return;
    this.isSteaming = true;
    this.updateRecipeDisplay();

    const timerDiv = document.getElementById('steamer-timer');
    const fillBar = document.getElementById('steam-bar-fill');
    if (timerDiv) timerDiv.classList.remove('hidden');

    let progress = 0;
    if (fillBar) fillBar.style.width = '0%';
    soundMgr.playShower();

    const interval = setInterval(() => {
      progress += 25;
      if (fillBar) fillBar.style.width = `${progress}%`;

      if (progress >= 100) {
        clearInterval(interval);
        
        try {
          // Grant Rewards
          const r = this.currentRecipe.reward;
          this.gameEngine.inventory[r.type] += r.count;
          this.gameEngine.addCoins(r.coins);
          this.gameEngine.addXP(r.xp);

          soundMgr.playLevelUp();
          this.showToast(`♨️ 叮！蒸籠蓋打開囉！${r.text}`);

          if (this.onUpdateUI) this.onUpdateUI();
        } catch (e) {
          console.error('Cooking error:', e);
        } finally {
          // Auto Roll New Random Recipe for Next Dish
          this.currentRecipe = this.generateRandomRecipe();
          this.resetRecipe();
        }
      }
    }, 350);
  }

  resetRecipe() {
    this.currentMix = { corn: 0, soy: 0, rice: 0, egg: 0, shoot: 0, carrot: 0, apple: 0 };
    this.isSteaming = false;
    this.isMixed = false;

    const timerDiv = document.getElementById('steamer-timer');
    const fillBar = document.getElementById('steam-bar-fill');
    if (timerDiv) timerDiv.classList.add('hidden');
    if (fillBar) fillBar.style.width = '0%';

    const bowlContents = document.getElementById('bowl-contents');
    if (bowlContents) bowlContents.innerHTML = '';

    this.updateRecipeDisplay();
  }
}
