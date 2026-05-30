/**
 * ==========================================================================
 * MEOWEE'S LAND - MAIN GAME LOGIC
 * High-fidelity, client-side HTML5 game powered by procedurally-rendered
 * Canvas elements, Web Audio synthesis, and dynamic glassmorphic HUD.
 * ==========================================================================
 */

// --- GLOBAL UTILITIES & HELPER FUNCTIONS ---
function safeCreateElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

// --- COZY SOUND SYNTHESIZER (WEB AUDIO API) ---
class CatSynth {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      // Lazy-load AudioContext on first user interaction to comply with browser autoplay security
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  // Cute "Meow" sound: pitch sweep up then down on a sine oscillator
  meow() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // Main vocal cord oscillator
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    
    osc.type = 'sine';
    // Frequency sweep representing a cat vocalization
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(750, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(550, now + 0.35);
    
    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(0.12, now + 0.08);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    
    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.4);
    
    // Tiny undertone for depth
    const undertone = this.ctx.createOscillator();
    const underGain = this.ctx.createGain();
    undertone.type = 'triangle';
    undertone.frequency.setValueAtTime(225, now);
    undertone.frequency.exponentialRampToValueAtTime(375, now + 0.12);
    undertone.frequency.exponentialRampToValueAtTime(275, now + 0.35);
    
    underGain.gain.setValueAtTime(0.001, now);
    underGain.gain.linearRampToValueAtTime(0.04, now + 0.08);
    underGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    
    undertone.connect(underGain);
    underGain.connect(this.ctx.destination);
    
    undertone.start(now);
    undertone.stop(now + 0.4);
  }

  // Chewing sound effect: repetitive small clicks using bandpass white noise / high frequencies
  eat() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    for (let i = 0; i < 4; i++) {
      const clickTime = now + (i * 0.15);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, clickTime);
      osc.frequency.exponentialRampToValueAtTime(40, clickTime + 0.08);
      
      gain.gain.setValueAtTime(0.06, clickTime);
      gain.gain.exponentialRampToValueAtTime(0.001, clickTime + 0.08);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(clickTime);
      osc.stop(clickTime + 0.09);
    }
  }

  // Breathing sound effect for sleeping: slowly modulated warm white noise
  sleep() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    // Smooth low-pass sine hum representing purring
    osc.type = 'sine';
    osc.frequency.setValueAtTime(85, now);
    // Purring wobble frequency
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(25, now);
    lfoGain.gain.setValueAtTime(5, now);
    
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.5);
    gain.gain.linearRampToValueAtTime(0.001, now + 1.0);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    lfo.start(now);
    osc.start(now);
    
    lfo.stop(now + 1.0);
    osc.stop(now + 1.0);
  }

  // Gold coins chime sound effect: bright metallic arpeggio
  coin() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const notes = [587.33, 880.00, 1174.66]; // D5, A5, D6 arpeggio
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      
      gain.gain.setValueAtTime(0.001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.22);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.25);
    });
  }

  // Rustling sound effect for planting: high-pitched noise burst
  plant() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.15);
    
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  // POP sound effect for harvesting: satisfying high pitch sweep down
  harvest() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(450, now + 0.18);
    
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // Clean splash sound effect: white noise combined with sine sweep
  splash() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.4);
    
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }
}

const synth = new CatSynth();

// --- GAME SYSTEM CONFIGURATION & DICTIONARIES ---
const SEED_TYPES = {
  tomato: { name: 'Tomato Seeds', cropName: 'Tomato', color: '#ef4444', growthTime: 12000, sellValue: 15, icon: '🍅' },
  lavender: { name: 'Lavender Seeds', cropName: 'Lavender', color: '#8b5cf6', growthTime: 20000, sellValue: 28, icon: '🪻' },
  rose: { name: 'Rose Seeds', cropName: 'Rose', color: '#ec4899', growthTime: 28000, sellValue: 40, icon: '🌹' },
  sunflower: { name: 'Sunflower Seeds', cropName: 'Sunflower', color: '#eab308', growthTime: 36000, sellValue: 55, icon: '🌻' }
};

const FOOD_TYPES = {
  milk: { name: 'Fresh Milk', icon: '🥛', hungerRestore: 25, price: 10, desc: 'Cozy calcium boost' },
  fish: { name: 'Tasty Fish', icon: '🐟', hungerRestore: 50, price: 18, desc: 'Smells delicious' },
  tuna: { name: 'Canned Tuna', icon: '🥫', hungerRestore: 75, price: 26, desc: 'Meowee\'s favorite!' },
  salmon: { name: 'Gourmet Salmon', icon: '🥩', hungerRestore: 100, price: 38, desc: 'A rich culinary delight' }
};

const SHOWER_ITEMS = {
  soap: { name: 'Cat Soap', icon: '🧼', cleanRestore: 30, price: 12, desc: 'Standard scrubbing' },
  shampoo: { name: 'Berry Shampoo', icon: '🧴', cleanRestore: 60, price: 20, desc: 'Smells of fresh berries' },
  bubbles: { name: 'Bubble Bath Bottle', icon: '🧼✨', cleanRestore: 100, price: 30, desc: 'Maximum luxury bathing' }
};

const COOKBOOKS = {
  vegan: { name: 'Vegan Cooking', icon: '🥬', price: 40, desc: 'Plant-based gourmet ideas', pages: ['Chapter 1: The Catnip salad. Mix fine green grass, fresh leaves, and a pinch of ground catnip. Chill in fridge.', 'Chapter 2: Watermelon bite blocks. Refreshing on a hot summer afternoon in the Garden swing.'] },
  vegetarian: { name: 'Vegetarian Cooking', icon: '🧀', price: 40, desc: 'Cheese and egg delights', pages: ['Chapter 1: Scrambled egg whites with grated cheddar. Best served warm on the dining table.', 'Chapter 2: Creamy cottage cheese treats. Serve with structural crunchy carrot shavings on top.'] },
  italian: { name: 'Italian Cat Food', icon: '🍝', price: 40, desc: 'Authentic feline pasta', pages: ['Chapter 1: Catnip Tomato Pasta. Boil tiny wheat strands, mash juicy ripe tomatoes from your Garden plot.', 'Chapter 2: Creamy Salmon Carbonara. Toss egg yolk, salmon shreds, and cream. Serve instantly.'] }
};

// --- GAME STATE ---
const state = {
  player: {
    x: 400,
    y: 350,
    width: 32,
    height: 32,
    speed: 3.5,
    dirX: 0,
    dirY: 0,
    direction: 'down',
    animFrame: 0,
    animTick: 0,
    
    // Stats
    hunger: 100,
    energy: 100,
    cleanliness: 100,
    coins: 0,
    bedUpgraded: false,
    
    // Inventory structure
    inventory: {
      food: { milk: 0, fish: 0, tuna: 0, salmon: 0 },
      seeds: { tomato: 0, lavender: 0, rose: 0, sunflower: 0 },
      crops: { tomato: 0, lavender: 0, rose: 0, sunflower: 0 },
      books: { vegan: false, vegetarian: false, italian: false },
      shower: { soap: 0, shampoo: 0, bubbles: 0 }
    },
    
    activeMap: 'home', // 'home' | 'garden' | 'market'
    currentActionState: 'idle' // 'idle' | 'walking' | 'sleeping' | 'eating' | 'swinging' | 'bathing'
  },
  
  garden: {
    // Dynamic soil plot states
    plots: [
      { id: 0, x: 200, y: 150, width: 70, height: 50, state: 'empty', seedType: null, progress: 0, plantedTime: 0 },
      { id: 1, x: 200, y: 240, width: 70, height: 50, state: 'empty', seedType: null, progress: 0, plantedTime: 0 },
      { id: 2, x: 320, y: 150, width: 70, height: 50, state: 'empty', seedType: null, progress: 0, plantedTime: 0 },
      { id: 3, x: 320, y: 240, width: 70, height: 50, state: 'empty', seedType: null, progress: 0, plantedTime: 0 }
    ],
    swingAngle: 0,
    swingTick: 0
  },
  
  time: {
    day: 1,
    hour: 8,
    minute: 0,
    tick: 0
  },
  
  activeDialog: null, // Track currently active interaction context
  keysPressed: {},
  particles: [] // Cute decorative bubbles, stars, sleep Z's, stink clouds
};

// --- INITIALIZE INTERACTIVE COLLISION BOUNDARIES ---
// Each map has wall segments or obstacle boxes Meowee cannot walk through
const MapCollisions = {
  home: [
    // Outer walls
    { x: 0, y: 0, w: 800, h: 80 }, // Top wall
    { x: 0, y: 0, w: 20, h: 500 }, // Left wall
    { x: 780, y: 0, w: 20, h: 500 }, // Right wall
    { x: 0, y: 480, w: 800, h: 20 }, // Bottom wall
    
    // Internal walls splitting rooms
    { x: 390, y: 80, w: 20, h: 140 }, // Top vertical divider (Bedroom / Toilet)
    { x: 390, y: 280, w: 20, h: 200 }, // Bottom vertical divider (Living Room / Kitchen)
    
    // Furnitures blocks
    { x: 50, y: 90, w: 90, h: 80 },  // Cozy Bed
    { x: 60, y: 330, w: 60, h: 100 }, // Sofa chair (Living room)
    { x: 120, y: 350, w: 100, h: 60 }, // Sofa main body
    { x: 650, y: 90, w: 80, h: 80 }, // Clawfoot tub (Toilet)
    { x: 550, y: 300, w: 110, h: 80 } // Dining Kitchen table
  ],
  garden: [
    // Fences & house exterior boundaries
    { x: 0, y: 0, w: 800, h: 90 }, // Back garden fence
    { x: 0, y: 90, w: 30, h: 410 }, // Left shrub fence
    { x: 770, y: 90, w: 30, h: 410 }, // Right shrub fence
    { x: 0, y: 490, w: 800, h: 10 }, // Road side top curb boundary (crossing is x: 350-450)
    
    // Fenced road bottom side blocks (except pedestrian crossing)
    { x: 0, y: 480, w: 350, h: 20 },
    { x: 450, y: 480, w: 350, h: 20 },
    
    // Swing supporting tree structure
    { x: 620, y: 110, w: 100, h: 70 }
  ],
  market: [
    { x: 0, y: 0, w: 800, h: 170 }, // Shop building fronts row
    { x: 0, y: 0, w: 20, h: 500 }, // Left edge
    { x: 780, y: 0, w: 20, h: 500 }, // Right edge
    
    // Fenced road bottom side blocks (except pedestrian crossing)
    { x: 0, y: 480, w: 350, h: 20 },
    { x: 450, y: 480, w: 350, h: 20 }
  ]
};

// Map Portals & Interaction Targets
const Interactables = {
  home: [
    { name: 'bed', x: 50, y: 90, w: 90, h: 90, prompt: 'Press [E] to Sleep', action: 'sleep' },
    { name: 'toilet', x: 650, y: 90, w: 80, h: 90, prompt: 'Press [E] to Wash/Shower', action: 'wash' },
    { name: 'dining_table', x: 550, y: 300, w: 110, h: 90, prompt: 'Press [E] to Eat Food', action: 'dining_table' },
    { name: 'sofa', x: 60, y: 330, w: 160, h: 110, prompt: 'Press [E] to Rest on Sofa', action: 'rest_sofa' },
    { name: 'door_garden', x: 0, y: 220, w: 30, h: 70, prompt: 'Go to Garden Map', action: 'portal_garden' }
  ],
  garden: [
    { name: 'door_home', x: 770, y: 220, w: 30, h: 70, prompt: 'Go into Meowee\'s House', action: 'portal_home' },
    { name: 'swing', x: 630, y: 150, w: 80, h: 80, prompt: 'Press [E] to Ride Swing', action: 'swing' },
    { name: 'road_crosswalk', x: 350, y: 475, w: 100, h: 25, prompt: 'Walk Across to Market Map', action: 'portal_market' }
  ],
  market: [
    { name: 'road_crosswalk_return', x: 350, y: 475, w: 100, h: 25, prompt: 'Walk Back to Garden Map', action: 'portal_garden_return' },
    
    // Interactive shop counters (with styled NPC vendor stand locations)
    { name: 'grocery_shop', x: 40, y: 130, w: 110, h: 50, prompt: 'Press [E] to Shop Groceries', action: 'shop_grocery' },
    { name: 'plants_shop', x: 190, y: 130, w: 110, h: 50, prompt: 'Press [E] to Buy Seeds / Sell Crops', action: 'shop_plants' },
    { name: 'shower_shop', x: 340, y: 130, w: 110, h: 50, prompt: 'Press [E] to Buy Shower Items', action: 'shop_shower' },
    { name: 'furniture_shop', x: 490, y: 130, w: 110, h: 50, prompt: 'Press [E] to Buy Furniture Upgrades', action: 'shop_furniture' },
    { name: 'book_shop', x: 640, y: 130, w: 110, h: 50, prompt: 'Press [E] to Browse Books & Cookbooks', action: 'shop_books' }
  ]
};

// --- CORE HUD INTERFACE SELECTORS & ELEMENT CACHING ---
const DOM = {
  canvas: document.getElementById('gameCanvas'),
  activeMap: document.getElementById('activeMapDisplay'),
  clock: document.getElementById('gameClock'),
  coins: document.getElementById('coinCounter'),
  
  // Stat bars
  barHunger: document.getElementById('barHunger'),
  barEnergy: document.getElementById('barEnergy'),
  barClean: document.getElementById('barClean'),
  valHunger: document.getElementById('hungerValue'),
  valEnergy: document.getElementById('energyValue'),
  valClean: document.getElementById('cleanValue'),
  
  // Inventory
  inventoryGrid: document.getElementById('inventoryGrid'),
  tabs: {
    food: document.getElementById('tabFood'),
    seeds: document.getElementById('tabSeeds'),
    crops: document.getElementById('tabCrops'),
    books: document.getElementById('tabBooks')
  },
  
  // Special shortcuts
  btnDiningShortcut: document.getElementById('btnDiningTableShortcut'),
  fadeOverlay: document.getElementById('screenFadeOverlay'),
  gameNotification: document.getElementById('gameNotification'),
  interactionPrompt: document.getElementById('interactionPrompt'),
  promptText: document.getElementById('promptText'),
  
  // Interactive Modal UI (Absolutely bypasses native dialog alerts)
  modal: document.getElementById('dialogModal'),
  modalTitle: document.getElementById('modalTitle'),
  modalGreeting: document.getElementById('modalGreeting'),
  modalClose: document.getElementById('btnModalClose'),
  modalConfirm: document.getElementById('btnModalConfirm'),
  modalPic: document.getElementById('modalMerchantPic'),
  
  // Modal special layout containers
  shopContent: document.getElementById('shopContent'),
  shopItemsList: document.getElementById('shopItemsList'),
  shopSellingSection: document.getElementById('shopSellingSection'),
  sellItemsList: document.getElementById('sellItemsList'),
  seedsPickupSection: document.getElementById('seedsPickupSection'),
  btnPickupSeeds: document.getElementById('btnPickupSeeds'),
  
  furnitureContent: document.getElementById('furnitureContent'),
  btnBuyBedUpgrade: document.getElementById('btnBuyBedUpgrade'),
  bedUpgradePrice: document.getElementById('bedUpgradePrice'),
  
  bookReadingContent: document.getElementById('bookReadingContent'),
  activeBookCover: document.getElementById('activeBookCover'),
  activeBookTitle: document.getElementById('activeBookTitle'),
  activeBookPages: document.getElementById('activeBookPagesContent'),
  
  // Virtual Arrow keys (Accessible dpad)
  btnUp: document.getElementById('btnArrowUp'),
  btnDown: document.getElementById('btnArrowDown'),
  btnLeft: document.getElementById('btnArrowLeft'),
  btnRight: document.getElementById('btnArrowRight'),
  btnInteract: document.getElementById('btnArrowInteract')
};

// Active Inventory Tab tracker
let activeInventoryTab = 'food';

// --- IN-GAME NOTIFICATIONS POPUP CONTROLLER ---
function showNotification(text) {
  DOM.gameNotification.textContent = text;
  DOM.gameNotification.classList.remove('hidden');
  
  // Clear any existing transition timers
  if (DOM.gameNotification.timeoutId) {
    clearTimeout(DOM.gameNotification.timeoutId);
  }
  
  DOM.gameNotification.timeoutId = setTimeout(() => {
    DOM.gameNotification.classList.add('hidden');
  }, 2500);
}

// --- PARTICLE SYSTEM ---
class Particle {
  constructor(x, y, type, color = '#fff') {
    this.x = x;
    this.y = y;
    this.type = type; // 'bubble' | 'star' | 'sleep_Z' | 'stink' | 'harvest'
    this.color = color;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = type === 'sleep_Z' ? -0.8 - Math.random() * 0.8 : -1.2 - Math.random() * 1.5;
    this.life = 1.0;
    this.decay = 0.01 + Math.random() * 0.02;
    this.size = type === 'sleep_Z' ? 10 + Math.random() * 8 : 3 + Math.random() * 5;
    this.wobble = Math.random() * 100;
  }

  update() {
    this.x += this.vx + Math.sin(this.wobble / 10) * 0.3;
    this.y += this.vy;
    this.life -= this.decay;
    this.wobble++;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    
    if (this.type === 'sleep_Z') {
      ctx.font = `bold ${this.size}px monospace`;
      ctx.fillText('Z', this.x, this.y);
    } else if (this.type === 'stink') {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.4)';
      ctx.fill();
    } else if (this.type === 'star') {
      ctx.beginPath();
      // Draw standard little star shape
      const spikes = 5;
      const outerRad = this.size;
      const innerRad = this.size / 2;
      let rot = Math.PI / 2 * 3;
      let cx = this.x;
      let cy = this.y;
      let step = Math.PI / spikes;
      
      ctx.moveTo(cx, cy - outerRad);
      for (let i = 0; i < spikes; i++) {
        cx = this.x + Math.cos(rot) * outerRad;
        cy = this.y + Math.sin(rot) * outerRad;
        ctx.lineTo(cx, cy);
        rot += step;
        cx = this.x + Math.cos(rot) * innerRad;
        cy = this.y + Math.sin(rot) * innerRad;
        ctx.lineTo(cx, cy);
        rot += step;
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function spawnParticles(x, y, type, color, count = 5) {
  for (let i = 0; i < count; i++) {
    state.particles.push(new Particle(x, y, type, color));
  }
}

// --- RENDERING CANVAS DRAWING PROCEDURES ---
const ctx = DOM.canvas.getContext('2d');

function drawGridFloor(tileColor1, tileColor2, tileSize) {
  for (let x = 0; x < 800; x += tileSize) {
    for (let y = 0; y < 500; y += tileSize) {
      ctx.fillStyle = ((x / tileSize + y / tileSize) % 2 === 0) ? tileColor1 : tileColor2;
      ctx.fillRect(x, y, tileSize, tileSize);
    }
  }
}

function drawBackground() {
  const currentMap = state.player.activeMap;
  
  if (currentMap === 'home') {
    // Elegant warm wooden living room, check board bedroom, nice bathroom tiles
    // Default base floor
    ctx.fillStyle = '#2d1b10'; // Rich brown wood
    ctx.fillRect(0, 0, 800, 500);
    
    // Living room rugs & boards lines
    ctx.fillStyle = '#3a2316';
    for (let y = 80; y < 480; y += 40) {
      ctx.fillRect(0, y, 390, 2);
    }
    
    // Divider wall shadow
    ctx.fillStyle = '#170a04';
    ctx.fillRect(390, 80, 20, 400);
    
    // Bedroom floor: top-left (checkered cute red/pink)
    for (let x = 20; x < 390; x += 30) {
      for (let y = 80; y < 220; y += 30) {
        ctx.fillStyle = ((x/30 + y/30) % 2 === 0) ? '#4a1525' : '#5c1b30';
        ctx.fillRect(x, y, 30, 30);
      }
    }
    
    // Toilet floor: top-right (sparkling seafoam tiles)
    for (let x = 410; x < 780; x += 25) {
      for (let y = 80; y < 220; y += 25) {
        ctx.fillStyle = ((x/25 + y/25) % 2 === 0) ? '#0f3a38' : '#144d4b';
        ctx.fillRect(x, y, 25, 25);
        ctx.strokeStyle = '#0a2423';
        ctx.strokeRect(x, y, 25, 25);
      }
    }
    
    // Kitchen floor: bottom-right (checkerboard dark tiles)
    for (let x = 410; x < 780; x += 40) {
      for (let y = 220; y < 480; y += 40) {
        ctx.fillStyle = ((x/40 + y/40) % 2 === 0) ? '#1f1f2e' : '#28283d';
        ctx.fillRect(x, y, 40, 40);
      }
    }

    // Outer wall borders (Home Map)
    ctx.fillStyle = '#423730';
    ctx.fillRect(0, 0, 800, 80); // Back wall height
    ctx.fillStyle = '#261c16';
    ctx.fillRect(0, 75, 800, 5); // Baseboard

    // Door indicator on the left
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(0, 220, 20, 70); // Glowing magical door portal
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(5, 225, 10, 60);

  } else if (currentMap === 'garden') {
    // Beautiful grassy meadow with flower buds, swing frame, and detailed gardening soil rows
    ctx.fillStyle = '#155e37'; // Lush lawn green
    ctx.fillRect(0, 0, 800, 500);
    
    // Grassy tuft sparkles
    ctx.fillStyle = '#1e7545';
    for (let i = 0; i < 30; i++) {
      ctx.fillRect(100 + (i * 22) % 600, 100 + (i * 47) % 350, 4, 4);
    }
    
    // Little flower patches
    ctx.fillStyle = '#fbbf24'; // Dandelions
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(80 + (i * 90) % 400, 110 + (i * 60) % 300, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Road at the bottom edge (Garden Map)
    ctx.fillStyle = '#334155'; // Grey asphalt road
    ctx.fillRect(0, 470, 800, 30);
    
    // Pedestrian crosswalk stripes
    ctx.fillStyle = '#f1f5f9';
    for (let x = 360; x < 440; x += 15) {
      ctx.fillRect(x, 470, 8, 30);
    }
    
    // House wall side-base indicator on the right edge
    ctx.fillStyle = '#423730';
    ctx.fillRect(780, 0, 20, 500);
    ctx.fillStyle = '#8b5cf6'; // Doorway portal
    ctx.fillRect(780, 220, 20, 70);

  } else if (currentMap === 'market') {
    // Beautiful cobblestone town square
    ctx.fillStyle = '#1e293b'; // Slate cobblestone base
    ctx.fillRect(0, 0, 800, 500);
    
    // Grid paved lanes
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    for (let x = 0; x < 800; x += 40) {
      ctx.strokeRect(x, 0, 40, 500);
    }
    
    // Road at the bottom edge (Market Map)
    ctx.fillStyle = '#334155'; // Grey asphalt road
    ctx.fillRect(0, 470, 800, 30);
    
    // Pedestrian crosswalk stripes
    ctx.fillStyle = '#f1f5f9';
    for (let x = 360; x < 440; x += 15) {
      ctx.fillRect(x, 470, 8, 30);
    }
    
    // Sidewalk curb lines divider
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 460, 800, 10);
  }
}

// --- ASSET PROCEDURAL RENDERERS ON CANVAS ---
function drawFurnitures() {
  const currentMap = state.player.activeMap;
  
  if (currentMap === 'home') {
    // 1. Bed (Bedroom)
    ctx.save();
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(45, 100, 100, 80);
    // Frame
    ctx.fillStyle = state.player.bedUpgraded ? '#f59e0b' : '#78350f'; // Golden frame for upgraded bed!
    ctx.fillRect(50, 90, 90, 80);
    // Mattress
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(55, 100, 80, 65);
    // Blanket folded
    ctx.fillStyle = state.player.bedUpgraded ? '#8b5cf6' : '#bfdbfe'; // Regal purple for upgraded blanket
    ctx.fillRect(55, 125, 80, 40);
    // Pillow
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(65, 105, 30, 15);
    ctx.restore();
    
    // 2. Sofa (Living Room)
    ctx.save();
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(55, 335, 135, 85);
    // Armrest left
    ctx.fillStyle = '#be123c'; // Plush deep red velvet
    ctx.fillRect(60, 330, 20, 100);
    // Armrest right
    ctx.fillRect(160, 330, 20, 100);
    // Main backing cushion
    ctx.fillRect(80, 330, 80, 30);
    // Seat cushion
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(80, 360, 80, 60);
    ctx.restore();
    
    // 3. Bath Tub (Toilet)
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(645, 95, 90, 85);
    // Clawfoot frame
    ctx.fillStyle = '#d1d5db';
    ctx.fillRect(650, 90, 80, 80);
    // Inside water tub cavity
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(655, 95, 70, 70);
    // Soap bubbles bubbles floating inside water
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(675, 110, 6, 0, Math.PI*2);
    ctx.arc(690, 120, 8, 0, Math.PI*2);
    ctx.arc(670, 140, 5, 0, Math.PI*2);
    ctx.arc(705, 135, 7, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
    
    // 4. Dining Table (Kitchen)
    ctx.save();
    // Table Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(545, 305, 120, 85);
    // Wooden board
    ctx.fillStyle = '#b45309';
    ctx.fillRect(550, 300, 110, 80);
    // Chairs
    ctx.fillStyle = '#78350f';
    ctx.fillRect(515, 320, 30, 40); // Left chair
    ctx.fillRect(665, 320, 30, 40); // Right chair
    // Fork & Spoon table emblem overlay
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px monospace';
    ctx.fillText('🍴', 592, 345);
    ctx.restore();
    
  } else if (currentMap === 'garden') {
    // 1. Swing hanging from massive branches
    ctx.save();
    // Supporting branches/wood post
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(630, 120);
    ctx.lineTo(710, 120);
    ctx.stroke();
    
    // Hanging ropes with dynamic sine rotation
    const baseAngle = state.garden.swingAngle;
    ctx.translate(670, 120);
    ctx.rotate(baseAngle);
    
    ctx.strokeStyle = '#d97706'; // Hemp ropes
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(-15, 120);
    ctx.moveTo(15, 0);
    ctx.lineTo(15, 120);
    ctx.stroke();
    
    // Wooden plank seat
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-22, 115, 44, 10);
    ctx.restore();
    
    // 2. Gardening Plots Soil patches
    state.garden.plots.forEach(plot => {
      ctx.save();
      // Soil border Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(plot.x - 3, plot.y - 3, plot.width + 6, plot.height + 6);
      
      // Soil texture
      ctx.fillStyle = '#451a03'; // Warm dark fertilizer brown
      ctx.fillRect(plot.x, plot.y, plot.width, plot.height);
      ctx.strokeStyle = '#270f02';
      ctx.lineWidth = 2;
      ctx.strokeRect(plot.x, plot.y, plot.width, plot.height);
      
      // Draw plant stages if seed was planted
      if (plot.state !== 'empty' && plot.seedType) {
        const seed = SEED_TYPES[plot.seedType];
        const cx = plot.x + plot.width / 2;
        const cy = plot.y + plot.height / 2;
        
        ctx.fillStyle = seed.color;
        
        if (plot.state === 'seed') {
          // Draw tiny soil mound with a small brown seed peeking
          ctx.fillStyle = '#854d0e';
          ctx.beginPath();
          ctx.arc(cx, cy + 5, 6, Math.PI, 0);
          ctx.fill();
        } else if (plot.state === 'sprout') {
          // Tiny green leaf
          ctx.strokeStyle = '#22c55e';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy + 10);
          ctx.quadraticCurveTo(cx - 5, cy, cx - 8, cy + 2);
          ctx.moveTo(cx, cy + 10);
          ctx.quadraticCurveTo(cx + 5, cy - 2, cx + 8, cy - 1);
          ctx.stroke();
        } else if (plot.state === 'growing') {
          // Leafy green stem with small buds
          ctx.strokeStyle = '#15803d';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx, cy + 15);
          ctx.lineTo(cx, cy - 5);
          ctx.stroke();
          
          ctx.fillStyle = seed.color;
          ctx.beginPath();
          ctx.arc(cx - 4, cy - 2, 4, 0, Math.PI*2);
          ctx.arc(cx + 4, cy - 4, 4, 0, Math.PI*2);
          ctx.fill();
        } else if (plot.state === 'mature') {
          // Full beautiful crop with emoji and pulse sparks
          // Pulsing glow scale
          const pulse = 1 + Math.sin(state.time.tick / 15) * 0.1;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(pulse, pulse);
          ctx.font = '24px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(seed.icon, 0, -2);
          ctx.restore();
          
          // Little spark dots
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(cx - 15 + (state.time.tick % 30) / 2, cy - 20, 2, 2);
        }
      }
      ctx.restore();
    });
  } else if (currentMap === 'market') {
    // Draw shop rows on top. Let's make them colorful boutiques!
    const shops = [
      { name: 'Grocery Store', color: '#10b981', symbol: '🛒', x: 20, signColor: '#34d399', vendor: '🐕' },
      { name: 'Plants Shop', color: '#84cc16', symbol: '🌱', x: 170, signColor: '#a3e635', vendor: '🐼' },
      { name: 'Showering Store', color: '#06b6d4', symbol: '🧼', x: 320, signColor: '#22d3ee', vendor: '🦦' },
      { name: 'Furniture Store', color: '#f59e0b', symbol: '🛏️', x: 470, signColor: '#fbbf24', vendor: '🐨' },
      { name: 'Bookshop', color: '#ec4899', symbol: '📚', x: 620, signColor: '#f472b6', vendor: '🦉' }
    ];
    
    shops.forEach(shop => {
      ctx.save();
      // Wall Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fillRect(shop.x + 5, 45, 130, 115);
      
      // Building base front facade
      ctx.fillStyle = '#334155';
      ctx.fillRect(shop.x, 40, 130, 110);
      
      // Shingle roof awning
      ctx.fillStyle = shop.color;
      ctx.fillRect(shop.x - 5, 30, 140, 25);
      // Awning scallops
      ctx.beginPath();
      for (let sx = shop.x - 5; sx <= shop.x + 135; sx += 14) {
        ctx.arc(sx + 7, 55, 7, 0, Math.PI);
      }
      ctx.fill();
      
      // Display window
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(shop.x + 15, 75, 40, 45);
      // Window panes lines
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1;
      ctx.strokeRect(shop.x + 15, 75, 40, 45);
      ctx.beginPath();
      ctx.moveTo(shop.x + 35, 75); ctx.lineTo(shop.x + 35, 120);
      ctx.moveTo(shop.x + 15, 97); ctx.lineTo(shop.x + 55, 97);
      ctx.stroke();
      
      // Doorway/Counter booth
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(shop.x + 70, 75, 45, 75);
      
      // Signboard
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(shop.x + 15, 10, 100, 20);
      ctx.strokeStyle = shop.signColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(shop.x + 15, 10, 100, 20);
      
      // Shop text / Icon symbol
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px Outfit';
      ctx.textAlign = 'center';
      ctx.fillText(shop.symbol, shop.x + 65, 25);
      
      // Shop Seller Sprite behind counter
      ctx.font = '22px Arial';
      ctx.fillText(shop.vendor, shop.x + 92, 115);
      
      // Merchant counter table
      ctx.fillStyle = '#475569';
      ctx.fillRect(shop.x + 65, 115, 55, 15);
      
      ctx.restore();
    });
  }
}

// --- DRAW ADORABLE MEOWEE CHARACTER ---
function drawMeowee() {
  const p = state.player;
  
  // Skip direct character drawing if swinging (since Meowee is integrated into the swing tree render)
  if (p.currentActionState === 'swinging') return;
  
  ctx.save();
  ctx.translate(p.x, p.y);
  
  // Facing direction offset modifier
  const isLeft = p.direction === 'left';
  if (isLeft) {
    ctx.scale(-1, 1); // Flip horizontally for left-facing
  }
  
  // Walking bounce sway
  let bounceY = 0;
  let tailWobble = 0;
  if (p.currentActionState === 'walking') {
    bounceY = Math.sin(p.animTick / 4) * 3;
    tailWobble = Math.sin(p.animTick / 3) * 0.15;
  } else if (p.currentActionState === 'sleeping') {
    // Breathing swell
    bounceY = Math.sin(state.time.tick / 25) * 1.5;
  }
  
  ctx.translate(0, bounceY);
  
  // 1. Tail (Animated swaying)
  ctx.save();
  ctx.translate(-10, 6);
  ctx.rotate(tailWobble);
  ctx.strokeStyle = '#000000'; // Black tail
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-10, -5, -8, -18);
  ctx.stroke();
  ctx.restore();
  
  // 2. Rear and Front Legs (Walking cycling frames)
  ctx.fillStyle = '#ffffff'; // White socks
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1;
  
  let legCycle = 0;
  if (p.currentActionState === 'walking') {
    legCycle = Math.sin(p.animTick / 4) * 5;
  }
  
  // Back leg left
  ctx.fillRect(-8 + legCycle, 12, 6, 8);
  ctx.strokeRect(-8 + legCycle, 12, 6, 8);
  // Back leg right
  ctx.fillRect(2 - legCycle, 12, 6, 8);
  ctx.strokeRect(2 - legCycle, 12, 6, 8);
  
  // 3. Main Body
  ctx.fillStyle = '#ffffff'; // Base white
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 2, 14, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  
  // Cute Black Spot on Meowee's Back
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 7, 6, 0.4, 0, Math.PI * 2);
  ctx.fill();
  
  // 4. Head
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(10, -8, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  
  // Black Patch on Left Eye/Ear
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.ellipse(12, -10, 6, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  
  // Ears (White right ear, Black left ear)
  // Right pointed ear
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(12, -17);
  ctx.lineTo(16, -26);
  ctx.lineTo(6, -17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Left ear (Black patch)
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.moveTo(6, -17);
  ctx.lineTo(1, -25);
  ctx.lineTo(11, -17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  
  // 5. Eyes
  ctx.fillStyle = '#000000';
  if (p.currentActionState === 'sleeping') {
    // Closed happy curve eyes
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(8, -8, 3, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -8, 3, Math.PI, 0);
    ctx.stroke();
  } else {
    // Shiny open black eyes
    ctx.beginPath();
    ctx.arc(8, -8, 2.2, 0, Math.PI * 2);
    ctx.arc(13, -8, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Tiny white highlight glints
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(9, -9, 0.7, 0, Math.PI * 2);
    ctx.arc(14, -9, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // Whiskers & Nose
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  // Right cheek whiskers
  ctx.moveTo(14, -6); ctx.lineTo(21, -8);
  ctx.moveTo(14, -5); ctx.lineTo(22, -5);
  ctx.stroke();
  
  // Pink nose
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.moveTo(10, -5);
  ctx.lineTo(8, -7);
  ctx.lineTo(12, -7);
  ctx.closePath();
  ctx.fill();
  
  ctx.restore();
}

// Draw the Meowee overlay riding the swing with high-fidelity coordinate lock
function drawMeoweeRidingSwing(ctx) {
  ctx.save();
  const baseAngle = state.garden.swingAngle;
  // Translate to swing anchor pivot
  ctx.translate(670, 120);
  ctx.rotate(baseAngle);
  
  // Position cat right on the wooden plank seat
  ctx.translate(-5, 102);
  
  // Cute sitting cat profile vector
  // Tail
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, 4);
  ctx.quadraticCurveTo(-18, -2, -14, -12);
  ctx.stroke();
  
  // Body
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 10, 0.2, 0, Math.PI*2);
  ctx.fill();
  ctx.stroke();
  
  // Black spot
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 6, 5, 0.2, 0, Math.PI*2);
  ctx.fill();
  
  // Head
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(8, -9, 8, 0, Math.PI*2);
  ctx.fill();
  ctx.stroke();
  // Ear
  ctx.beginPath();
  ctx.moveTo(10, -16); ctx.lineTo(13, -22); ctx.lineTo(6, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  
  // Eye (happy squint)
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(8, -9, 2.2, Math.PI, 0);
  ctx.stroke();
  
  ctx.restore();
}

// --- PORTALS & TRANSITIONS (DOORS/CROSSWALK FADING MECHANISM) ---
function changeMap(targetMap, playerSpawnX, playerSpawnY) {
  // Lock movement inputs
  state.player.currentActionState = 'idle';
  state.player.dirX = 0;
  state.player.dirY = 0;
  
  // Trigger HTML transition
  DOM.fadeOverlay.classList.add('active');
  
  setTimeout(() => {
    state.player.activeMap = targetMap;
    state.player.x = playerSpawnX;
    state.player.y = playerSpawnY;
    
    // Update badge display safely
    let displayBadge = 'Home Map';
    if (targetMap === 'garden') displayBadge = 'Garden Map';
    if (targetMap === 'market') displayBadge = 'Market Map';
    
    DOM.activeMap.textContent = displayBadge;
    DOM.activeMap.className = 'info-badge';
    DOM.activeMap.classList.add(targetMap + '-theme-badge'); // For customized glow colors
    
    // Remove fade out effect
    DOM.fadeOverlay.classList.remove('active');
    
    showNotification(`Entered ${displayBadge}`);
    synth.meow();
  }, 400);
}

// --- FAST TRAVEL Short-cut logic (Fork & Spoon Button) ---
DOM.btnDiningShortcut.addEventListener('click', () => {
  if (state.player.currentActionState === 'sleeping' || state.player.currentActionState === 'bathing') {
    showNotification("Meowee cannot travel right now!");
    return;
  }
  
  // Target location coordinates: Home Map kitchen dining table seat
  const targetX = 515;
  const targetY = 340;
  
  if (state.player.activeMap === 'home') {
    // Glide or teleport directly with sparkles
    spawnParticles(state.player.x, state.player.y, 'star', '#c084fc', 10);
    state.player.x = targetX;
    state.player.y = targetY;
    state.player.direction = 'right';
    spawnParticles(targetX, targetY, 'star', '#c084fc', 10);
    showNotification("Fast-traveled to Dining Table!");
    synth.meow();
  } else {
    // Cross-map travel with full fade overlay
    DOM.fadeOverlay.classList.add('active');
    setTimeout(() => {
      state.player.activeMap = 'home';
      state.player.x = targetX;
      state.player.y = targetY;
      state.player.direction = 'right';
      DOM.activeMap.textContent = 'Home Map';
      DOM.fadeOverlay.classList.remove('active');
      spawnParticles(targetX, targetY, 'star', '#c084fc', 12);
      showNotification("Fast-traveled to Dining Table!");
      synth.meow();
    }, 400);
  }
});

// --- CORE INPUT BINDINGS ---
function updatePlayerVelocity() {
  // If busy performing action, don't allow keyboard inputs
  if (state.player.currentActionState === 'sleeping' || 
      state.player.currentActionState === 'bathing' || 
      state.player.currentActionState === 'swinging' ||
      state.player.currentActionState === 'eating') {
    state.player.dirX = 0;
    state.player.dirY = 0;
    return;
  }
  
  let dx = 0;
  let dy = 0;
  
  if (state.keysPressed['ArrowUp'] || state.keysPressed['KeyW']) dy = -1;
  if (state.keysPressed['ArrowDown'] || state.keysPressed['KeyS']) dy = 1;
  if (state.keysPressed['ArrowLeft'] || state.keysPressed['KeyA']) dx = -1;
  if (state.keysPressed['ArrowRight'] || state.keysPressed['KeyD']) dx = 1;
  
  // Normalize vector to avoid diagonal speed boost
  if (dx !== 0 && dy !== 0) {
    dx *= 0.7071;
    dy *= 0.7071;
  }
  
  state.player.dirX = dx;
  state.player.dirY = dy;
  
  if (dx !== 0 || dy !== 0) {
    state.player.currentActionState = 'walking';
    if (Math.abs(dx) > Math.abs(dy)) {
      state.player.direction = dx > 0 ? 'right' : 'left';
    } else {
      state.player.direction = dy > 0 ? 'down' : 'up';
    }
  } else {
    state.player.currentActionState = 'idle';
  }
}

window.addEventListener('keydown', (e) => {
  state.keysPressed[e.code] = true;
  updatePlayerVelocity();
  
  if (e.code === 'KeyE' || e.code === 'Space') {
    e.preventDefault();
    triggerActionInteraction();
  }
});

window.addEventListener('keyup', (e) => {
  delete state.keysPressed[e.code];
  updatePlayerVelocity();
});

// Touch D-Pad Events (Mobile support and alternative controls)
function bindTouchButton(el, code) {
  el.addEventListener('mousedown', (e) => {
    state.keysPressed[code] = true;
    updatePlayerVelocity();
  });
  el.addEventListener('mouseup', () => {
    delete state.keysPressed[code];
    updatePlayerVelocity();
  });
  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    state.keysPressed[code] = true;
    updatePlayerVelocity();
  });
  el.addEventListener('touchend', () => {
    delete state.keysPressed[code];
    updatePlayerVelocity();
  });
}
bindTouchButton(DOM.btnUp, 'ArrowUp');
bindTouchButton(DOM.btnDown, 'ArrowDown');
bindTouchButton(DOM.btnLeft, 'ArrowLeft');
bindTouchButton(DOM.btnRight, 'ArrowRight');

DOM.btnInteract.addEventListener('click', () => {
  triggerActionInteraction();
});

// --- BOUNDING BOX COLLISION DETECTOR ---
function checkRectCollision(rect1, rect2) {
  return rect1.x < rect2.x + rect2.w &&
         rect1.x + rect1.w > rect2.x &&
         rect1.y < rect2.y + rect2.h &&
         rect1.y + rect1.h > rect2.y;
}

function handlePhysicsCollisions() {
  const p = state.player;
  if (p.currentActionState === 'sleeping' || p.currentActionState === 'bathing' || p.currentActionState === 'swinging') return;
  
  const stepX = p.dirX * p.speed;
  const stepY = p.dirY * p.speed;
  
  const activeColliders = MapCollisions[p.activeMap] || [];
  
  // Try X movement
  p.x += stepX;
  let collisionX = false;
  let playerBox = { x: p.x - p.width/2, y: p.y - p.height/2, w: p.width, h: p.height };
  
  for (const box of activeColliders) {
    if (checkRectCollision(playerBox, box)) {
      collisionX = true;
      break;
    }
  }
  // Boundary check
  if (p.x - p.width/2 < 0 || p.x + p.width/2 > 800) collisionX = true;
  if (collisionX) p.x -= stepX; // Revert
  
  // Try Y movement
  p.y += stepY;
  let collisionY = false;
  playerBox = { x: p.x - p.width/2, y: p.y - p.height/2, w: p.width, h: p.height };
  
  for (const box of activeColliders) {
    if (checkRectCollision(playerBox, box)) {
      collisionY = true;
      break;
    }
  }
  // Boundary check
  if (p.y - p.height/2 < 0 || p.y + p.height/2 > 500) collisionY = true;
  if (collisionY) p.y -= stepY; // Revert
}

// --- SCAN FOR INTERACTABLE PROMPTS IN VICINITY ---
function updateInteractionPrompts() {
  const p = state.player;
  
  // Skip during active animation loops
  if (p.currentActionState === 'sleeping' || p.currentActionState === 'bathing' || p.currentActionState === 'swinging') {
    DOM.interactionPrompt.classList.add('hidden');
    return;
  }
  
  const playerBox = { x: p.x - p.width, y: p.y - p.height, w: p.width * 2, h: p.height * 2 };
  let found = null;
  
  // 1. Check portals & furnitures
  const items = Interactables[p.activeMap] || [];
  for (const item of items) {
    if (checkRectCollision(playerBox, { x: item.x, y: item.y, w: item.w, h: item.h })) {
      found = item;
      break;
    }
  }
  
  // 2. Check garden plots if on Garden Map
  if (!found && p.activeMap === 'garden') {
    for (const plot of state.garden.plots) {
      if (checkRectCollision(playerBox, { x: plot.x, y: plot.y, w: plot.width, h: plot.height })) {
        if (plot.state === 'empty') {
          // Check if player has seeds
          const hasSeeds = Object.values(p.inventory.seeds).some(count => count > 0);
          found = {
            name: 'plot',
            id: plot.id,
            prompt: hasSeeds ? 'Press [E] to Plant Seeds' : 'Go to Market Plants Shop to pick up free seeds',
            action: hasSeeds ? 'plant' : 'no_seeds'
          };
        } else if (plot.state === 'mature') {
          found = { name: 'plot', id: plot.id, prompt: 'Press [E] to Harvest Crop', action: 'harvest' };
        } else {
          found = { name: 'plot', id: plot.id, prompt: `Plant growing: ${Math.round(plot.progress)}%`, action: 'inspect_plot' };
        }
        break;
      }
    }
  }
  
  if (found) {
    state.activeDialog = found;
    DOM.promptText.textContent = found.prompt;
    DOM.interactionPrompt.classList.remove('hidden');
  } else {
    state.activeDialog = null;
    DOM.interactionPrompt.classList.add('hidden');
  }
}

// --- INTERACTIVE ACTIONS EXECUTION ROUTER ---
function triggerActionInteraction() {
  if (!state.activeDialog) return;
  
  const act = state.activeDialog.action;
  const p = state.player;
  
  if (act === 'portal_garden') {
    changeMap('garden', 740, 250); // Move inside garden
  } else if (act === 'portal_home') {
    changeMap('home', 50, 250); // Move inside home house
  } else if (act === 'portal_market') {
    changeMap('market', 400, 440); // Spawn at the bottom road on Market Map, not top!
  } else if (act === 'portal_garden_return') {
    changeMap('garden', 400, 440); // Return to garden, spawn at bottom road
  } else if (act === 'sleep') {
    toggleSleeping();
  } else if (act === 'wash') {
    toggleBathing();
  } else if (act === 'swing') {
    toggleSwinging();
  } else if (act === 'dining_table') {
    openDiningEatPrompt();
  } else if (act === 'rest_sofa') {
    toggleSofaRest();
  } else if (act.startsWith('shop_')) {
    openShopModal(act.replace('shop_', ''));
  } else if (act === 'plant') {
    openPlantingSelection(state.activeDialog.id);
  } else if (act === 'harvest') {
    harvestPlotCrop(state.activeDialog.id);
  }
}

// --- REST & SLEEP ACTIONS ---
function toggleSleeping() {
  const p = state.player;
  if (p.currentActionState === 'sleeping') {
    // Wake up
    p.currentActionState = 'idle';
    showNotification("Woke up from deep rest!");
    synth.meow();
  } else {
    p.currentActionState = 'sleeping';
    p.x = 90; // Snap to bed location
    p.y = 120;
    p.direction = 'right';
    showNotification("Zzz... Snuggling in bed...");
  }
}

function toggleSofaRest() {
  const p = state.player;
  if (p.currentActionState === 'sleeping') {
    p.currentActionState = 'idle';
    showNotification("Stretched and left sofa!");
    synth.meow();
  } else {
    p.currentActionState = 'sleeping';
    p.x = 120; // Snap to sofa
    p.y = 380;
    p.direction = 'right';
    showNotification("Cozy resting on the sofa...");
  }
}

// --- BATH & WASH ACTION ---
function toggleBathing() {
  const p = state.player;
  if (p.currentActionState === 'bathing') {
    p.currentActionState = 'idle';
    showNotification("Left the clawfoot bathtub!");
    synth.meow();
  } else {
    // Check if player has scrubbing soap
    const hasSoap = Object.values(p.inventory.shower).some(count => count > 0);
    if (!hasSoap) {
      openCustomMessageModal("Washing Shower", "🧼 You don't have any cat shampoo or soap! Buy some from the Showering store on Market map first.", "🚿 No Soap Available");
      return;
    }
    
    // Choose strongest soap available automatically
    let soapKey = 'soap';
    if (p.inventory.shower.bubbles > 0) soapKey = 'bubbles';
    else if (p.inventory.shower.shampoo > 0) soapKey = 'shampoo';
    
    p.inventory.shower[soapKey]--;
    p.currentActionState = 'bathing';
    p.x = 690; // tub location
    p.y = 130;
    
    showNotification(`Splish Splash! Using ${SHOWER_ITEMS[soapKey].name}...`);
    synth.splash();
    
    // Smooth cleaning interval
    let cleanTimer = setInterval(() => {
      if (p.currentActionState !== 'bathing') {
        clearInterval(cleanTimer);
        return;
      }
      p.cleanliness += 15;
      spawnParticles(p.x, p.y, 'bubble', '#22d3ee', 4);
      synth.splash();
      
      if (p.cleanliness >= 100) {
        p.cleanliness = 100;
        p.currentActionState = 'idle';
        showNotification("Sparkling clean! Look at Meowee shine!");
        spawnParticles(p.x, p.y, 'star', '#fff', 8);
        synth.meow();
        clearInterval(cleanTimer);
        updateHudStats();
        updateInventoryList();
      }
      updateHudStats();
    }, 800);
  }
}

// --- SWINGING MICRO-ANIMATION LOOP ---
function toggleSwinging() {
  const p = state.player;
  if (p.currentActionState === 'swinging') {
    p.currentActionState = 'idle';
    p.x = 600; // Jump off swing safely
    p.y = 230;
    showNotification("Jumped off the swing!");
    synth.meow();
  } else {
    p.currentActionState = 'swinging';
    showNotification("Swaying high in the sky! Wheee!");
  }
}

// --- DINING KITCHEN TABLE EAT ACTIONS ---
function openDiningEatPrompt() {
  const p = state.player;
  
  // Check if player has food items
  const hasFood = Object.values(p.inventory.food).some(count => count > 0);
  if (!hasFood) {
    openCustomMessageModal("Dining Table", "🐟 Meowee has no food to eat! Travel to the Market Map and buy food from the Grocery Store first.", "🥛 Kitchen Dining Table");
    return;
  }
  
  // Construct a safe, premium modal selection list of foods in Meowee's inventory to consume
  DOM.modalTitle.textContent = "Dining Table";
  DOM.modalGreeting.textContent = "Choose a delicious dish from Meowee's inventory to eat at the dining table:";
  DOM.modalPic.textContent = "🍽️";
  
  DOM.shopContent.classList.remove('hidden');
  DOM.shopItemsList.replaceChildren();
  DOM.shopSellingSection.classList.add('hidden');
  DOM.seedsPickupSection.classList.add('hidden');
  
  DOM.furnitureContent.classList.add('hidden');
  DOM.bookReadingContent.classList.add('hidden');
  
  Object.keys(p.inventory.food).forEach(key => {
    const count = p.inventory.food[key];
    if (count <= 0) return;
    
    const food = FOOD_TYPES[key];
    
    const row = safeCreateElement('div', 'shop-item-row');
    
    const leftPart = safeCreateElement('div', 'shop-item-details');
    const pic = safeCreateElement('span', 'shop-item-pic', food.icon);
    const textGroup = safeCreateElement('div');
    const name = safeCreateElement('h4', 'shop-item-name', `${food.name} (x${count})`);
    const desc = safeCreateElement('p', 'shop-item-desc', `Restores ${food.hungerRestore}% hunger • ${food.desc}`);
    
    textGroup.appendChild(name);
    textGroup.appendChild(desc);
    leftPart.appendChild(pic);
    leftPart.appendChild(textGroup);
    
    const rightPart = safeCreateElement('div', 'shop-item-right');
    const eatBtn = safeCreateElement('button', 'action-btn-primary', 'Consume');
    
    eatBtn.addEventListener('click', () => {
      p.inventory.food[key]--;
      p.hunger = Math.min(100, p.hunger + food.hungerRestore);
      
      // Chewing animation loop trigger
      p.currentActionState = 'eating';
      p.x = 515; // dining chair snap
      p.y = 340;
      p.direction = 'right';
      
      closeModal();
      showNotification(`Yum! Meowee ate ${food.name}!`);
      synth.eat();
      spawnParticles(p.x + 20, p.y, 'star', '#10b981', 8);
      
      setTimeout(() => {
        p.currentActionState = 'idle';
        updateHudStats();
        updateInventoryList();
      }, 1200);
    });
    
    rightPart.appendChild(eatBtn);
    row.appendChild(leftPart);
    row.appendChild(rightPart);
    DOM.shopItemsList.appendChild(row);
  });
  
  // Custom Close button
  DOM.modalConfirm.textContent = "Cancel";
  DOM.modalConfirm.onclick = closeModal;
  
  DOM.modal.classList.remove('hidden');
}

// --- GARDENING SYSTEM: SEEDS & HARVESTS ---
function openPlantingSelection(plotId) {
  const p = state.player;
  const plot = state.garden.plots[plotId];
  
  DOM.modalTitle.textContent = "Plant Seeds";
  DOM.modalGreeting.textContent = "Select which seed packet to sow on this rich organic garden patch:";
  DOM.modalPic.textContent = "🌱";
  
  DOM.shopContent.classList.remove('hidden');
  DOM.shopItemsList.replaceChildren();
  DOM.shopSellingSection.classList.add('hidden');
  DOM.seedsPickupSection.classList.add('hidden');
  DOM.furnitureContent.classList.add('hidden');
  DOM.bookReadingContent.classList.add('hidden');
  
  Object.keys(p.inventory.seeds).forEach(key => {
    const count = p.inventory.seeds[key];
    if (count <= 0) return;
    
    const seed = SEED_TYPES[key];
    
    const row = safeCreateElement('div', 'shop-item-row');
    
    const left = safeCreateElement('div', 'shop-item-details');
    const icon = safeCreateElement('span', 'shop-item-pic', seed.icon);
    const detail = safeCreateElement('div');
    const name = safeCreateElement('h4', 'shop-item-name', `${seed.name} (x${count})`);
    const desc = safeCreateElement('p', 'shop-item-desc', `Takes ${(seed.growthTime / 1000)}s to grow • Sells for 🪙 ${seed.sellValue}`);
    
    detail.appendChild(name);
    detail.appendChild(desc);
    left.appendChild(icon);
    left.appendChild(detail);
    
    const right = safeCreateElement('div', 'shop-item-right');
    const plantBtn = safeCreateElement('button', 'action-btn-primary', 'Plant Seed');
    
    plantBtn.addEventListener('click', () => {
      p.inventory.seeds[key]--;
      
      // Initialize plot state
      plot.state = 'seed';
      plot.seedType = key;
      plot.progress = 0;
      plot.plantedTime = Date.now();
      
      closeModal();
      showNotification(`Sowed ${seed.name} on plot #${plotId + 1}!`);
      synth.plant();
      spawnParticles(plot.x + 35, plot.y + 25, 'star', '#84cc16', 6);
      
      updateInventoryList();
    });
    
    right.appendChild(plantBtn);
    row.appendChild(left);
    row.appendChild(right);
    DOM.shopItemsList.appendChild(row);
  });
  
  DOM.modalConfirm.textContent = "Cancel";
  DOM.modalConfirm.onclick = closeModal;
  DOM.modal.classList.remove('hidden');
}

function harvestPlotCrop(plotId) {
  const p = state.player;
  const plot = state.garden.plots[plotId];
  if (plot.state !== 'mature' || !plot.seedType) return;
  
  const seed = SEED_TYPES[plot.seedType];
  
  // Add harvested crop to player's inventory list
  p.inventory.crops[plot.seedType]++;
  
  // Reset plot
  plot.state = 'empty';
  plot.seedType = null;
  plot.progress = 0;
  
  showNotification(`Harvested fresh ${seed.cropName}!`);
  synth.harvest();
  spawnParticles(plot.x + 35, plot.y + 25, 'star', '#f59e0b', 12);
  
  updateInventoryList();
}

// Background growth ticker
function tickGardenGrowth(deltaTime) {
  state.garden.plots.forEach(plot => {
    if (plot.state !== 'empty' && plot.state !== 'mature') {
      const seed = SEED_TYPES[plot.seedType];
      if (!seed) return;
      
      const elapsed = Date.now() - plot.plantedTime;
      plot.progress = Math.min(100, (elapsed / seed.growthTime) * 100);
      
      if (plot.progress >= 100) {
        plot.state = 'mature';
        showNotification(`🌱 Plot #${plot.id + 1} is mature and ready to harvest!`);
        spawnParticles(plot.x + 35, plot.y + 25, 'star', '#fff', 5);
      } else if (plot.progress >= 60) {
        plot.state = 'growing';
      } else if (plot.progress >= 25) {
        plot.state = 'sprout';
      }
    }
  });
  
  // Swing sway pendulum maths
  if (state.player.currentActionState === 'swinging') {
    state.garden.swingTick += 0.05;
    state.garden.swingAngle = Math.sin(state.garden.swingTick) * 0.4;
    // Add sparkles flying out of swing ride
    if (Math.abs(state.garden.swingAngle) > 0.3 && Math.random() < 0.15) {
      spawnParticles(670 + Math.sin(state.garden.swingAngle) * 115, 230, 'star', '#ec4899', 2);
    }
  } else {
    // Dampen swing sway back to resting vertical center
    state.garden.swingAngle *= 0.96;
  }
}

// --- THE COZY MERCHANTS SHOPPING SYSTEM ---
function openShopModal(shopType) {
  const p = state.player;
  
  DOM.shopContent.classList.add('hidden');
  DOM.furnitureContent.classList.add('hidden');
  DOM.bookReadingContent.classList.add('hidden');
  DOM.seedsPickupSection.classList.add('hidden');
  DOM.shopSellingSection.classList.add('hidden');
  
  DOM.modalConfirm.textContent = "Done";
  DOM.modalConfirm.onclick = closeModal;
  
  if (shopType === 'grocery') {
    DOM.modalTitle.textContent = "Grocery Store";
    DOM.modalGreeting.textContent = "Hello Meowee! I sell nutritious food items to keep your tummy full. What can I get you today?";
    DOM.modalPic.textContent = "🐕";
    
    DOM.shopContent.classList.remove('hidden');
    DOM.shopItemsList.replaceChildren();
    
    // List grocery items
    Object.keys(FOOD_TYPES).forEach(key => {
      const food = FOOD_TYPES[key];
      const row = safeCreateElement('div', 'shop-item-row');
      
      const left = safeCreateElement('div', 'shop-item-details');
      const icon = safeCreateElement('span', 'shop-item-pic', food.icon);
      const detail = safeCreateElement('div');
      const name = safeCreateElement('h4', 'shop-item-name', food.name);
      const desc = safeCreateElement('p', 'shop-item-desc', food.desc);
      
      detail.appendChild(name);
      detail.appendChild(desc);
      left.appendChild(icon);
      left.appendChild(detail);
      
      const right = safeCreateElement('div', 'shop-item-right');
      const price = safeCreateElement('span', 'price-tag', `🪙 ${food.price}`);
      const buyBtn = safeCreateElement('button', 'action-btn-primary', 'Buy');
      
      if (p.coins < food.price) buyBtn.disabled = true;
      
      buyBtn.addEventListener('click', () => {
        p.coins -= food.price;
        p.inventory.food[key]++;
        
        synth.coin();
        showNotification(`Bought 1x ${food.name}!`);
        spawnParticles(p.x, p.y, 'star', '#fbbf24', 6);
        
        // Refresh grid
        openShopModal('grocery');
        updateHudStats();
        updateInventoryList();
      });
      
      right.appendChild(price);
      right.appendChild(buyBtn);
      row.appendChild(left);
      row.appendChild(right);
      DOM.shopItemsList.appendChild(row);
    });
    
  } else if (shopType === 'plants') {
    DOM.modalTitle.textContent = "Panda's Garden Patch Shop";
    DOM.modalGreeting.textContent = "Hey Meowee! You can grab free seeds here to plant in your garden, and sell me your fully grown crops for coins!";
    DOM.modalPic.textContent = "🐼";
    
    DOM.shopContent.classList.remove('hidden');
    DOM.seedsPickupSection.classList.remove('hidden');
    DOM.shopItemsList.replaceChildren();
    
    // FREE Seed pick up listener
    DOM.btnPickupSeeds.onclick = () => {
      p.inventory.seeds.tomato += 2;
      p.inventory.seeds.lavender += 1;
      showNotification("Picked up free seed packets!");
      synth.harvest();
      spawnParticles(p.x, p.y, 'star', '#22c55e', 8);
      // Disable to prevent endless clicking spam inside same session
      DOM.btnPickupSeeds.disabled = true;
      DOM.btnPickupSeeds.textContent = "Seeds picked up for today!";
      updateInventoryList();
    };
    
    // Buying other exotic seed packets
    Object.keys(SEED_TYPES).forEach(key => {
      const seed = SEED_TYPES[key];
      const row = safeCreateElement('div', 'shop-item-row');
      
      const left = safeCreateElement('div', 'shop-item-details');
      const icon = safeCreateElement('span', 'shop-item-pic', seed.icon);
      const detail = safeCreateElement('div');
      const name = safeCreateElement('h4', 'shop-item-name', seed.name);
      const desc = safeCreateElement('p', 'shop-item-desc', `Grow time: ${seed.growthTime / 1000}s`);
      
      detail.appendChild(name);
      detail.appendChild(desc);
      left.appendChild(icon);
      left.appendChild(detail);
      
      const right = safeCreateElement('div', 'shop-item-right');
      const seedPrice = 5; // Cheap seed packs
      const price = safeCreateElement('span', 'price-tag', `🪙 ${seedPrice}`);
      const buyBtn = safeCreateElement('button', 'action-btn-primary', 'Buy Packet');
      
      if (p.coins < seedPrice) buyBtn.disabled = true;
      
      buyBtn.addEventListener('click', () => {
        p.coins -= seedPrice;
        p.inventory.seeds[key]++;
        
        synth.coin();
        showNotification(`Bought 1x ${seed.name}!`);
        
        openShopModal('plants');
        updateHudStats();
        updateInventoryList();
      });
      
      right.appendChild(price);
      right.appendChild(buyBtn);
      row.appendChild(left);
      row.appendChild(right);
      DOM.shopItemsList.appendChild(row);
    });
    
    // SELLING SECTOR
    DOM.shopSellingSection.classList.remove('hidden');
    DOM.sellItemsList.replaceChildren();
    
    let cropsToSell = false;
    Object.keys(p.inventory.crops).forEach(key => {
      const count = p.inventory.crops[key];
      if (count <= 0) return;
      
      cropsToSell = true;
      const seed = SEED_TYPES[key];
      const row = safeCreateElement('div', 'shop-item-row');
      
      const left = safeCreateElement('div', 'shop-item-details');
      const icon = safeCreateElement('span', 'shop-item-pic', seed.icon);
      const detail = safeCreateElement('div');
      const name = safeCreateElement('h4', 'shop-item-name', `${seed.cropName} (x${count})`);
      const desc = safeCreateElement('p', 'shop-item-desc', `Sell value per crop: 🪙 ${seed.sellValue}`);
      
      detail.appendChild(name);
      detail.appendChild(desc);
      left.appendChild(icon);
      left.appendChild(detail);
      
      const right = safeCreateElement('div', 'shop-item-right');
      const payout = safeCreateElement('span', 'price-tag', `+ 🪙 ${seed.sellValue * count}`);
      const sellBtn = safeCreateElement('button', 'action-btn-primary', 'Sell All');
      
      sellBtn.addEventListener('click', () => {
        const earnings = seed.sellValue * count;
        p.coins += earnings;
        p.inventory.crops[key] = 0;
        
        synth.coin();
        showNotification(`Earned 🪙 ${earnings} coins!`);
        spawnParticles(p.x, p.y, 'star', '#fbbf24', 15);
        
        openShopModal('plants');
        updateHudStats();
        updateInventoryList();
      });
      
      right.appendChild(payout);
      right.appendChild(sellBtn);
      row.appendChild(left);
      row.appendChild(right);
      DOM.sellItemsList.appendChild(row);
    });
    
    if (!cropsToSell) {
      const msg = safeCreateElement('p', 'empty-inventory-msg', 'Meowee doesn\'t have any mature crops to sell yet!');
      DOM.sellItemsList.appendChild(msg);
    }
    
  } else if (shopType === 'shower') {
    DOM.modalTitle.textContent = "Otter's Bath Boutique";
    DOM.modalGreeting.textContent = "Squeaky clean, splish splash! Buy standard soaps or luxury bubble solutions to bathe inside Meowee's bathtub at home.";
    DOM.modalPic.textContent = "🦦";
    
    DOM.shopContent.classList.remove('hidden');
    DOM.shopItemsList.replaceChildren();
    
    Object.keys(SHOWER_ITEMS).forEach(key => {
      const item = SHOWER_ITEMS[key];
      const row = safeCreateElement('div', 'shop-item-row');
      
      const left = safeCreateElement('div', 'shop-item-details');
      const icon = safeCreateElement('span', 'shop-item-pic', item.icon);
      const detail = safeCreateElement('div');
      const name = safeCreateElement('h4', 'shop-item-name', item.name);
      const desc = safeCreateElement('p', 'shop-item-desc', `${item.desc} (+${item.cleanRestore}% cleanliness)`);
      
      detail.appendChild(name);
      detail.appendChild(desc);
      left.appendChild(icon);
      left.appendChild(detail);
      
      const right = safeCreateElement('div', 'shop-item-right');
      const price = safeCreateElement('span', 'price-tag', `🪙 ${item.price}`);
      const buyBtn = safeCreateElement('button', 'action-btn-primary', 'Buy');
      
      if (p.coins < item.price) buyBtn.disabled = true;
      
      buyBtn.addEventListener('click', () => {
        p.coins -= item.price;
        p.inventory.shower[key]++;
        
        synth.coin();
        showNotification(`Bought 1x ${item.name}!`);
        
        openShopModal('shower');
        updateHudStats();
        updateInventoryList();
      });
      
      right.appendChild(price);
      right.appendChild(buyBtn);
      row.appendChild(left);
      row.appendChild(right);
      DOM.shopItemsList.appendChild(row);
    });
    
  } else if (shopType === 'furniture') {
    DOM.modalTitle.textContent = "Koala's Comfort Furnishings";
    DOM.modalGreeting.textContent = "A premium home makes a happy cat. Buy mattress upgrades to sleep twice as fast!";
    DOM.modalPic.textContent = "🐨";
    
    DOM.furnitureContent.classList.remove('hidden');
    
    if (p.bedUpgraded) {
      DOM.btnBuyBedUpgrade.disabled = true;
      DOM.btnBuyBedUpgrade.textContent = "Purchased!";
    } else {
      DOM.btnBuyBedUpgrade.disabled = p.coins < 150;
      DOM.btnBuyBedUpgrade.onclick = () => {
        p.coins -= 150;
        p.bedUpgraded = true;
        
        synth.coin();
        showNotification("Upgraded Bedroom bed to Ultra Plush Mattress!");
        spawnParticles(p.x, p.y, 'star', '#f59e0b', 12);
        
        openShopModal('furniture');
        updateHudStats();
      };
    }
    
  } else if (shopType === 'books') {
    DOM.modalTitle.textContent = "Owl's Literary Bookshop";
    DOM.modalGreeting.textContent = "Knowledge is key! Purchase cookbooks containing custom premium cat cuisine pages for Meowee to read.";
    DOM.modalPic.textContent = "🦉";
    
    DOM.shopContent.classList.remove('hidden');
    DOM.shopItemsList.replaceChildren();
    
    Object.keys(COOKBOOKS).forEach(key => {
      const book = COOKBOOKS[key];
      const row = safeCreateElement('div', 'shop-item-row');
      
      const left = safeCreateElement('div', 'shop-item-details');
      const icon = safeCreateElement('span', 'shop-item-pic', book.icon);
      const detail = safeCreateElement('div');
      const name = safeCreateElement('h4', 'shop-item-name', book.name);
      const desc = safeCreateElement('p', 'shop-item-desc', book.desc);
      
      detail.appendChild(name);
      detail.appendChild(desc);
      left.appendChild(icon);
      left.appendChild(detail);
      
      const right = safeCreateElement('div', 'shop-item-right');
      const isOwned = p.inventory.books[key];
      
      if (isOwned) {
        const readBtn = safeCreateElement('button', 'action-btn-secondary', 'Read Book');
        readBtn.style.background = '#8b5cf6';
        
        readBtn.addEventListener('click', () => {
          // Open cookbook reader modality
          DOM.shopContent.classList.add('hidden');
          DOM.bookReadingContent.classList.remove('hidden');
          
          DOM.activeBookCover.textContent = book.icon;
          DOM.activeBookTitle.textContent = book.name;
          
          DOM.activeBookPages.replaceChildren();
          book.pages.forEach(page => {
            const pageP = safeCreateElement('p', null, page);
            pageP.style.marginBottom = '10px';
            DOM.activeBookPages.appendChild(pageP);
          });
          
          DOM.modalConfirm.textContent = "Back to Books";
          DOM.modalConfirm.onclick = () => { openShopModal('books'); };
        });
        right.appendChild(readBtn);
      } else {
        const price = safeCreateElement('span', 'price-tag', `🪙 ${book.price}`);
        const buyBtn = safeCreateElement('button', 'action-btn-primary', 'Buy Book');
        if (p.coins < book.price) buyBtn.disabled = true;
        
        buyBtn.addEventListener('click', () => {
          p.coins -= book.price;
          p.inventory.books[key] = true;
          
          synth.coin();
          showNotification(`Purchased ${book.name}!`);
          
          openShopModal('books');
          updateHudStats();
          updateInventoryList();
        });
        right.appendChild(price);
        right.appendChild(buyBtn);
      }
      
      row.appendChild(left);
      row.appendChild(right);
      DOM.shopItemsList.appendChild(row);
    });
  }
  
  DOM.modal.classList.remove('hidden');
}

function openCustomMessageModal(title, text, picEmoji) {
  DOM.modalTitle.textContent = title;
  DOM.modalGreeting.textContent = text;
  DOM.modalPic.textContent = picEmoji;
  
  DOM.shopContent.classList.add('hidden');
  DOM.furnitureContent.classList.add('hidden');
  DOM.bookReadingContent.classList.add('hidden');
  DOM.seedsPickupSection.classList.add('hidden');
  
  DOM.modalConfirm.textContent = "Got it";
  DOM.modalConfirm.onclick = closeModal;
  DOM.modal.classList.remove('hidden');
}

function closeModal() {
  DOM.modal.classList.add('hidden');
}
DOM.modalClose.onclick = closeModal;

// --- HUD RENDERING & REFRESH ENGINES ---
function updateHudStats() {
  const p = state.player;
  
  // Percentages cap
  p.hunger = Math.max(0, Math.min(100, p.hunger));
  p.energy = Math.max(0, Math.min(100, p.energy));
  p.cleanliness = Math.max(0, Math.min(100, p.cleanliness));
  
  DOM.coins.textContent = p.coins;
  
  DOM.barHunger.style.width = `${p.hunger}%`;
  DOM.barEnergy.style.width = `${p.energy}%`;
  DOM.barClean.style.width = `${p.cleanliness}%`;
  
  DOM.valHunger.textContent = `${Math.round(p.hunger)}%`;
  DOM.valEnergy.textContent = `${Math.round(p.energy)}%`;
  DOM.valClean.textContent = `${Math.round(p.cleanliness)}%`;
}

function updateInventoryList() {
  DOM.inventoryGrid.replaceChildren();
  const p = state.player;
  let tabData = {};
  
  if (activeInventoryTab === 'food') tabData = p.inventory.food;
  else if (activeInventoryTab === 'seeds') tabData = p.inventory.seeds;
  else if (activeInventoryTab === 'crops') tabData = p.inventory.crops;
  else if (activeInventoryTab === 'books') tabData = p.inventory.books;
  
  let hasItems = false;
  
  Object.keys(tabData).forEach(key => {
    const val = tabData[key];
    
    // For normal numeric inventories
    if (typeof val === 'number' && val > 0) {
      hasItems = true;
      const dict = activeInventoryTab === 'food' ? FOOD_TYPES : 
                   activeInventoryTab === 'seeds' ? SEED_TYPES : SEED_TYPES; // crops use SEED_TYPES config as well
      
      const itemConfig = dict[key];
      const box = safeCreateElement('div', 'inventory-box');
      box.title = itemConfig.name;
      
      const icon = safeCreateElement('span', 'inventory-item-icon', itemConfig.icon);
      const count = safeCreateElement('span', 'inventory-item-count', val.toString());
      
      box.appendChild(icon);
      box.appendChild(count);
      
      // Clicking food in sidebar directly takes player to eat
      if (activeInventoryTab === 'food') {
        box.onclick = openDiningEatPrompt;
      } else if (activeInventoryTab === 'seeds' && p.activeMap === 'garden') {
        box.onclick = () => { showNotification("Walk to a brown garden plot and press E to plant!"); };
      }
      
      DOM.inventoryGrid.appendChild(box);
    }
    // For single boolean collectible items like Books
    else if (typeof val === 'boolean' && val === true) {
      hasItems = true;
      const bookConfig = COOKBOOKS[key];
      const box = safeCreateElement('div', 'inventory-box');
      box.title = bookConfig.name;
      
      const icon = safeCreateElement('span', 'inventory-item-icon', bookConfig.icon);
      box.appendChild(icon);
      
      box.onclick = () => { openShopModal('books'); }; // opens browsing reader directly
      DOM.inventoryGrid.appendChild(box);
    }
  });
  
  if (!hasItems) {
    const empty = safeCreateElement('div', 'empty-inventory-msg');
    empty.textContent = `No ${activeInventoryTab} items in Meowee's bag.`;
    DOM.inventoryGrid.appendChild(empty);
  }
}

// Bind tabs click
Object.keys(DOM.tabs).forEach(tabKey => {
  DOM.tabs[tabKey].addEventListener('click', () => {
    Object.values(DOM.tabs).forEach(el => el.classList.remove('active'));
    DOM.tabs[tabKey].classList.add('active');
    activeInventoryTab = DOM.tabs[tabKey].getAttribute('data-tab');
    updateInventoryList();
  });
});

// --- TIME CYCLE ENGINE ---
function tickGameClock() {
  state.time.tick++;
  
  // Every 50 engine ticks = 1 in-game minute
  if (state.time.tick % 50 === 0) {
    state.time.minute += 5;
    if (state.time.minute >= 60) {
      state.time.minute = 0;
      state.time.hour++;
      if (state.time.hour >= 24) {
        state.time.hour = 0;
        state.time.day++;
      }
    }
    
    // Update Clock Badge
    const padMin = state.time.minute.toString().padStart(2, '0');
    const ampm = state.time.hour >= 12 ? 'PM' : 'AM';
    const displayHour = state.time.hour % 12 === 0 ? 12 : state.time.hour % 12;
    DOM.clock.textContent = `Day ${state.time.day} • ${displayHour}:${padMin} ${ampm}`;
    
    // Natural stat decays
    decayPlayerStats();
  }
}

function decayPlayerStats() {
  const p = state.player;
  
  // 1. Sleeping vs Waking
  if (p.currentActionState === 'sleeping') {
    // Energy recovery rate
    const multiplier = p.bedUpgraded ? 2.5 : 1.2;
    p.energy = Math.min(100, p.energy + multiplier);
    p.hunger -= 0.1; // Slower hunger decay while asleep
    
    // Sleeping particles Z's
    if (state.time.tick % 3 === 0) {
      spawnParticles(p.x + 5, p.y - 15, 'sleep_Z', '#a78bfa', 1);
    }
    synth.sleep();
  } else if (p.currentActionState === 'bathing') {
    // hygiene handles inside toggleBathing cleanTimer, hunger slightly decays
    p.hunger -= 0.15;
  } else if (p.currentActionState === 'swinging') {
    p.energy -= 0.1;
    p.hunger -= 0.2;
  } else {
    // Active walking or idling
    p.hunger -= 0.08;
    p.energy -= 0.05;
    p.cleanliness -= 0.04;
  }
  
  // Visual Stinky cloud effect if cleanliness is critically low!
  if (p.cleanliness < 35 && state.time.tick % 15 === 0) {
    spawnParticles(p.x, p.y - 8, 'stink', '#10b981', 1);
  }
  
  updateHudStats();
}

// --- MAIN ENGINE TICK LOOP ---
let lastTime = 0;

function mainGameTick(timestamp) {
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;
  
  // 1. Clear background viewport
  ctx.clearRect(0, 0, 800, 500);
  
  // 2. Draw ground terrain layer
  drawBackground();
  
  // 3. Update physics coordinates and map swapping
  updatePlayerVelocity();
  handlePhysicsCollisions();
  
  // 4. Draw interactable objects
  drawFurnitures();
  
  // 5. Draw Meowee the adorable cat!
  drawMeowee();
  if (state.player.currentActionState === 'swinging') {
    drawMeoweeRidingSwing(ctx);
  }
  
  // 6. Draw dynamic particle systems
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const particle = state.particles[i];
    particle.update();
    particle.draw(ctx);
    if (particle.life <= 0) {
      state.particles.splice(i, 1);
    }
  }
  
  // 7. Update UI HUD Prompts
  updateInteractionPrompts();
  tickGameClock();
  tickGardenGrowth(deltaTime);
  
  // Loop
  requestAnimationFrame(mainGameTick);
}

// --- SETUP STARTING GAME SESSION ---
function initCozySession() {
  updateHudStats();
  updateInventoryList();
  
  // Trigger cozy starter notification meow
  showNotification("Welcome to Meowee's Land!");
  setTimeout(() => {
    synth.meow();
  }, 1000);
  
  // Run loop
  requestAnimationFrame(mainGameTick);
}

// Let's start!
initCozySession();
