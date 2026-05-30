# 🐱 Meowee's Land

Created by **Theo Yan** (7 years old) as their very first vibe coding project! Theo loves building Legos, playing games, and vibe coding. 🧱🎮✨

---

Welcome to **Meowee's Land**, a cozy top-down 2D adventure game built with HTML5 Canvas, Vanilla CSS, and JavaScript. 


In this game, you control an adorable black-and-white cat named **Meowee**. Manage Meowee's needs (Hunger, Energy, Cleanliness), sow seeds, harvest crops, sell them for coins, shop at specialized Market boutiques, and read cookbooks!

---

## ✨ Features

- **High-Fidelity Visuals**: A beautiful glassmorphic HUD panel overlaid onto smooth top-down vector-rendered drawings on canvas.
- **Three Fully Interactive Maps**:
  - **Home Map**: Cozy bedroom for sleeping, bathroom for washing, dining kitchen with table, and living room couch for relaxing.
  - **Garden Map**: Featuring four interactive planting soil plots and an animated tree swing you can ride!
  - **Market Map**: Comprising five specialized shopfronts with custom merchants (Grocery, Plants, Showering, Furniture, and Bookshop).
- **Procedural Sound Synthesizer**: Original 8-bit sound effects (Meow vocalizations, chewing clicks, sleeping purrs, coin chimes, planting rustles, bathing splashes) synthesized in real-time using the **HTML5 Web Audio API**—no heavy audio asset downloads required.
- **Fast-Travel Shortcut**: A floating fork-and-spoon button in the sidebar HUD that immediately transitions and teleports Meowee straight to her dining kitchen table seat to eat.
- **Completely Secure Codebase**: Follows the highest security standards with zero `innerHTML` usage (fully protected against XSS) and native customized modals instead of intrusive blocking browser dialogue popups.

---

## ⌨️ How to Play

### Controls
- **Movement**: Use the **Arrow Keys** (or `W`, `A`, `S`, `D`) to walk Meowee.
- **Interaction**: Stand close to any interactable item (bed, tub, table, soil plots, shopkeeper counters) and press **`E`** (or **Spacebar**).
- **Mobile/Alternative Support**: On-screen responsive D-Pad buttons are provided on the lower-left overlay of the game screen.

### Core Progression Loop
1. Walk into the door on the left of the living room to step out onto the **Garden Map**.
2. Walk down the road crosswalk to cross into the **Market Map**.
3. Talk to Panda at the **Plants Shop** to pick up free seed packets (Tomato & Lavender).
4. Go back to the **Garden Map** and stand on any of the brown dirt plots. Press `E` to plant your seeds.
5. Wait for the crops to grow through their 4 visual stages. Once mature, press `E` to harvest!
6. Head back to the plants shop to sell your crops for coins.
7. Spend coins at:
   - **Grocery Store**: Purchase milk, fish, tuna, and salmon to feed Meowee.
   - **Bath Boutique**: Purchase soaps and shampoos to take bubble baths at home.
   - **Comfort Furnishings**: Purchase the ultra plush cat bed upgrade to restore energy twice as fast.
   - **Literary Bookshop**: Purchase Vegan, Vegetarian, or Italian cookbooks and click "Read Book" to browse their gourmet recipes!

---

## 🚀 Running Locally

This game is fully client-side and requires zero build configurations or external dependencies. To run it locally:

1. Clone this repository:
   ```bash
   git clone <repository-url>
   cd meowee
   ```
2. Start any lightweight static web server. For example, using Python 3:
   ```bash
   python3 -m http-server 8080 --bind 127.0.0.1
   ```
3. Open your web browser and navigate to:
   **[http://127.0.0.1:8080](http://127.0.0.1:8080)**

---

## 🛡️ Security & Performance Details

- **Zero dependencies**: No external package audits, build tools, or bundles are required, guaranteeing bulletproof security and instant page loads.
- **No innerHTML**: Built using modern DOM construction algorithms via `document.createElement()` and `textContent` assignments to guarantee 100% protection against injection vulnerabilities.
