import { Game } from './game.js';
const g = new Game();
g.boot().catch(e => { console.error(e); const t = document.querySelector('#lt'); if (t) t.textContent = 'This browser could not start the game: ' + e.message; });
