// Item Shop Controller for Bao Family Panda Game

import { soundMgr } from './audio.js';

export const SHOP_ITEMS = [
  {
    id: 'toy_swing',
    title: '豪華手作竹韆鞦',
    price: 200,
    icon: '🎋',
    desc: '宋爺爺特製的竹子盪鞦韆，能讓寶貝們玩得不亦樂乎！',
    toyEmoji: '🎋'
  },
  {
    id: 'toy_icecake',
    title: '涼爽五彩冰蛋糕',
    price: 150,
    icon: '🧊',
    desc: '盛夏消暑必備，內含新鮮葡萄與蘋果切片。',
    toyEmoji: '🧊'
  },
  {
    id: 'toy_duck',
    title: '小黃鴨水上玩具',
    price: 100,
    icon: '🐤',
    desc: '漂浮在戲水池中的可愛橡皮鴨，洗澡時的最愛！',
    toyEmoji: '🐤'
  },
  {
    id: 'toy_crown',
    title: '春日鮮花小皇冠',
    price: 180,
    icon: '🌸',
    desc: '姜爺爺採集愛寶樂園鮮花編織的頭飾。',
    toyEmoji: '🌸'
  },
  {
    id: 'toy_ladder',
    title: '高空攀爬木架塔',
    price: 350,
    icon: '🪜',
    desc: '福寶與雙胞胎展現身手的大型爬樹娛樂設施。',
    toyEmoji: '🪜'
  }
];

export class ShopController {
  constructor(gameEngine, onUpdateUI) {
    this.gameEngine = gameEngine;
    this.onUpdateUI = onUpdateUI;
    this.purchasedToys = [];
    this.initUI();
  }

  initUI() {
    const grid = document.getElementById('shop-items-grid');
    const coinDisplay = document.getElementById('shop-coin-display');

    if (coinDisplay) {
      coinDisplay.innerText = `🪙 ${this.gameEngine.coins.toLocaleString()}`;
    }

    if (!grid) return;
    grid.innerHTML = '';

    SHOP_ITEMS.forEach(item => {
      const isBought = this.purchasedToys.includes(item.id);
      const itemEl = document.createElement('div');
      itemEl.className = 'shop-item-card';
      itemEl.innerHTML = `
        <div class="shop-item-icon">${item.icon}</div>
        <div class="shop-item-title">${item.title}</div>
        <div class="shop-item-desc">${item.desc}</div>
        <button class="buy-btn" data-id="${item.id}" ${isBought ? 'disabled' : ''}>
          ${isBought ? '已擁有 ✓' : `🪙 ${item.price} 購買`}
        </button>
      `;

      const buyBtn = itemEl.querySelector('.buy-btn');
      if (buyBtn && !isBought) {
        buyBtn.addEventListener('click', () => this.buyItem(item));
      }

      grid.appendChild(itemEl);
    });
  }

  buyItem(item) {
    if (this.gameEngine.spendCoins(item.price)) {
      this.purchasedToys.push(item.id);
      this.gameEngine.placedToys.push(item.toyEmoji);

      soundMgr.playCoin();
      soundMgr.playLevelUp();

      alert(`🎉 成功購買【${item.title}】！\n玩具已經擺放在寶家族庭園中囉！`);

      this.initUI();
      if (this.onUpdateUI) this.onUpdateUI();
    } else {
      soundMgr.playHurt();
      alert('❌ 寶貝幣不足喔！快去玩小遊戲或照顧熊貓賺取寶貝幣吧！');
    }
  }
}
