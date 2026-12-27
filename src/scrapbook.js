// Scrapbook & Photo Cards Module

export const PHOTO_CARDS = [
  {
    id: 'card_1',
    title: '福寶與姜爺爺的抱膝撒嬌',
    date: '2023.07.20',
    img: './assets/fubao.jpg',
    desc: '福寶抱著姜爺爺的腿不放，是愛寶樂園最經典溫馨的畫面。'
  },
  {
    id: 'card_2',
    title: '神仙媽媽愛寶的溫柔笑顏',
    date: '2023.08.15',
    img: './assets/aibao.jpg',
    desc: '愛寶坐在竹林間優雅地品嚐嫩竹，渾身散發著神仙母愛光輝。'
  },
  {
    id: 'card_3',
    title: '樂寶爸爸的經典仰天睡姿',
    date: '2023.09.02',
    img: './assets/lebao.jpg',
    desc: '樂寶在木躺椅上四腳朝天大睡，無憂無慮的搞笑姿態萌翻所有人。'
  },
  {
    id: 'card_4',
    title: '雙胞胎睿寶輝寶的摔角大戰',
    date: '2024.01.10',
    img: './assets/twins.jpg',
    desc: '睿寶咬著輝寶的小耳朵在草地上滾來滾去，雙倍可愛暴擊！'
  },
  {
    id: 'card_5',
    title: '宋爺爺手作竹子花環禮物',
    date: '2023.10.05',
    img: './assets/fubao.jpg',
    desc: '宋爺爺精心編織了充滿愛的鮮花花環，戴在福寶頭上像小公主一樣。'
  },
  {
    id: 'card_6',
    title: '愛寶樂園寶家族大庭園聚會',
    date: '2024.05.20',
    img: './assets/yard.jpg',
    desc: '寶家族全體歡聚在愛寶樂園庭園，享受歡樂時光！'
  }
];

export class ScrapbookController {
  constructor(gameEngine) {
    this.gameEngine = gameEngine;
    this.initUI();
  }

  initUI() {
    const grid = document.getElementById('photo-cards-grid');
    if (!grid) return;

    grid.innerHTML = '';
    PHOTO_CARDS.forEach(card => {
      const cardEl = document.createElement('div');
      cardEl.className = 'polaroid-card';
      cardEl.innerHTML = `
        <img src="${card.img}" alt="${card.title}" class="polaroid-img" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\'><circle cx=\'50\' cy=\'50\' r=\'45\' fill=\'%2386efac\'/><text x=\'50\' y=\'60\' font-size=\'40\' text-anchor=\'middle\'>📸</text></svg>'">
        <h4 class="polaroid-caption">${card.title}</h4>
        <span class="polaroid-date">🗓️ ${card.date}</span>
        <p style="font-size: 0.75rem; color: #666; margin-top: 6px;">${card.desc}</p>
      `;
      grid.appendChild(cardEl);
    });
  }
}
