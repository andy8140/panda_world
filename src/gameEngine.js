// Game Engine & State Management for Everland Bao Family Panda World

export const PANDA_DATA = {
  fubao: {
    id: 'fubao',
    name: '福寶 (Fu Bao)',
    title: '淘氣福公主',
    avatar: './assets/fubao.jpg',
    quotes: [
      '「我是姜爺爺最寵愛的福寶公主！今天也要吃滿滿的鮮嫩竹筍~」',
      '「手作窩窩頭是我的最愛！香香甜甜最好吃了！」',
      '「看我表演樹枝大翻滾！大家快給我掌聲加歡呼~」',
      '「宋爺爺今天又幫我做了新的竹子玩具，太開心啦！」'
    ],
    favFood: 'wotou',
    stats: { hunger: 85, happiness: 90, energy: 80, clean: 95 }
  },
  aibao: {
    id: 'aibao',
    name: '愛寶 (Ai Bao)',
    title: '溫柔神仙媽媽',
    avatar: './assets/aibao.jpg',
    quotes: [
      '「孩子們乖乖長大，看到福寶、睿寶、輝寶開心，媽媽最幸福了~」',
      '「午後選一把最新鮮綠竹葉，細細品嚐是最好的放鬆方式。」',
      '「記得常常整理毛髮，隨時保持漂亮乾淨的狀態喔！」'
    ],
    favFood: 'bamboo',
    stats: { hunger: 90, happiness: 88, energy: 85, clean: 98 }
  },
  lebao: {
    id: 'lebao',
    name: '樂寶 (Le Bao)',
    title: '搞笑帥氣爸爸',
    avatar: './assets/lebao.jpg',
    quotes: [
      '「我是寶家族最帥氣搞笑的樂寶爸爸！看我經典的仰天大睡姿！」',
      '「夏天來個涼爽噴水池洗澡，簡直舒服得想要大唱情歌！」',
      '「竹筍要配著木頭靠枕吃才夠滋味，這叫生活品質美學！」'
    ],
    favFood: 'shoot',
    stats: { hunger: 80, happiness: 92, energy: 75, clean: 90 }
  },
  twins: {
    id: 'twins',
    name: '睿寶 & 輝寶 (Rui & Hui)',
    title: '雙胞胎寶貝',
    avatar: './assets/twins.jpg',
    quotes: [
      '「輝寶姐姐不要搶我的鮮嫩竹筍啦！」',
      '「睿寶妹妹我們一起去攀爬木架滾滾樂！」',
      '「我們是雙胞胎姐妹花，愛寶樂園雙倍可愛擔當！」'
    ],
    favFood: 'apple',
    stats: { hunger: 78, happiness: 95, energy: 90, clean: 88 }
  },
  simei: {
    id: 'simei',
    name: '可愛四妹 (Xiao Mei)',
    title: '家族寵兒萌四妹',
    avatar: './assets/simei.jpg',
    quotes: [
      '「大姊福寶是我的偶像！每天都要抱抱福寶大姊~」',
      '「二姊睿寶三姊輝寶帶我在草地上滾滾樂！」',
      '「我是寶家族最年幼的可愛小四妹，大家要多寵寵我喔！」',
      '「姜爺爺給我特製了鮮奶竹筍奶昔，好喝又營養！」'
    ],
    favFood: 'apple',
    stats: { hunger: 92, happiness: 98, energy: 95, clean: 96 }
  },
  yard: {
    id: 'yard',
    name: '寶家族歡樂庭園',
    title: '全家大團聚',
    avatar: './assets/yard.jpg',
    quotes: [
      '「樂寶在木椅上打瞌睡，愛寶陪伴著睿寶輝寶與四妹，福寶在樹上高歌，真是溫馨的一家人！」'
    ],
    favFood: 'shoot',
    stats: { hunger: 90, happiness: 100, energy: 85, clean: 95 }
  }
};

export class GameEngine {
  constructor() {
    this.coins = 1200;
    this.level = 1;
    this.xp = 35;
    this.xpToNextLevel = 100;
    this.currentPandaId = 'fubao';
    this.season = 'spring'; // spring, summer, autumn, winter
    this.placedToys = [];
    this.inventory = {
      shoot: 10,
      wotou: 5,
      carrot: 8,
      apple: 5
    };
    this.pandas = JSON.parse(JSON.stringify(PANDA_DATA));
  }

  getCurrentPanda() {
    return this.pandas[this.currentPandaId];
  }

  switchPanda(pandaId) {
    if (this.pandas[pandaId]) {
      this.currentPandaId = pandaId;
      return this.getCurrentPanda();
    }
    return null;
  }

  // Stat Modifications
  feed(foodType) {
    const panda = this.getCurrentPanda();
    let hungerGain = 15;
    let happinessGain = 5;

    if (foodType === 'bamboo') {
      hungerGain = 15;
      happinessGain = 8;
    } else if (foodType === 'shoot') {
      if (this.inventory.shoot <= 0) return false;
      this.inventory.shoot--;
      hungerGain = 25;
      happinessGain = 15;
    } else if (foodType === 'wotou') {
      if (this.inventory.wotou <= 0) return false;
      this.inventory.wotou--;
      hungerGain = 40;
      happinessGain = 30;
    } else if (foodType === 'carrot') {
      if (this.inventory.carrot <= 0) return false;
      this.inventory.carrot--;
      hungerGain = 20;
      happinessGain = 12;
    } else if (foodType === 'apple') {
      if (this.inventory.apple <= 0) return false;
      this.inventory.apple--;
      hungerGain = 20;
      happinessGain = 22;
    }

    // Check favorite food bonus
    if (panda.favFood === foodType) {
      happinessGain += 10;
    }

    panda.stats.hunger = Math.min(100, panda.stats.hunger + hungerGain);
    panda.stats.happiness = Math.min(100, panda.stats.happiness + happinessGain);

    this.addXP(15);
    this.addCoins(10);
    return true;
  }

  pet() {
    const panda = this.getCurrentPanda();
    panda.stats.happiness = Math.min(100, panda.stats.happiness + 15);
    this.addXP(10);
    this.addCoins(5);
  }

  groom() {
    const panda = this.getCurrentPanda();
    panda.stats.clean = Math.min(100, panda.stats.clean + 25);
    panda.stats.happiness = Math.min(100, panda.stats.happiness + 10);
    this.addXP(12);
    this.addCoins(8);
  }

  nap() {
    const panda = this.getCurrentPanda();
    panda.stats.energy = Math.min(100, panda.stats.energy + 35);
    panda.stats.hunger = Math.max(0, panda.stats.hunger - 5);
    this.addXP(8);
  }

  // Rewards & Economy
  addCoins(amount) {
    this.coins += amount;
  }

  spendCoins(amount) {
    if (this.coins >= amount) {
      this.coins -= amount;
      return true;
    }
    return false;
  }

  addXP(amount) {
    this.xp += amount;
    if (this.xp >= this.xpToNextLevel) {
      this.level++;
      this.xp -= this.xpToNextLevel;
      this.xpToNextLevel = Math.floor(this.xpToNextLevel * 1.25);
      return true; // Leveled up!
    }
    return false;
  }

  // Real-time stat decay loop
  decayStats() {
    Object.keys(this.pandas).forEach(key => {
      const p = this.pandas[key];
      p.stats.hunger = Math.max(0, p.stats.hunger - 0.5);
      p.stats.energy = Math.max(0, p.stats.energy - 0.3);
      p.stats.clean = Math.max(0, p.stats.clean - 0.2);
      if (p.stats.hunger < 30 || p.stats.clean < 30) {
        p.stats.happiness = Math.max(0, p.stats.happiness - 0.5);
      }
    });
  }

  // Random Quote
  getRandomQuote() {
    const panda = this.getCurrentPanda();
    const idx = Math.floor(Math.random() * panda.quotes.length);
    return panda.quotes[idx];
  }
}
