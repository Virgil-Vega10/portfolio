// Level 7: looks at its 3 best turns (and the best one that uses its special rule), then the same for each of the next turns, 5 turns deep.
// How it weighs things up was learned for each tribe against each tribe. Made by sim/buildbot.js, so don't edit it here.
(function (root) {
const E0 = (() => { const module = { exports: {} };
// Rules engine and bots for sixteen tribes. Shared by the web page, its worker, and the Node simulator.
// Engine.build(a, b) makes the rules for tribe a (player 0, bottom) against tribe b (player 1, top).
(function (root) {
'use strict';
// Copied from the Tribe editor. rule: which special rule the code below runs. pay: cards it costs (1 if left out).
// line: how many in a row Rooted needs. carry: 'm' keeps Tandem Flight to plain moves, without captures. square: longest side a Thick skin square can have, counted in cards. Pieces are in order: swirl, half circle, cube.
const TRIBES = {
  Basil: { name: 'Basil', rule: 'spice', pay: 0, text: "Spice: Once per turn, as a free action, you can look under a card if the only thing on it is one of your seedlings or your gardener.",
    pieces: [{ name: "Root", cost: 4, grid: [".....", "..*..", ".....", "..o..", "....."] }, { name: "Leaf", cost: 7, grid: [".....", ".oxo.", ".x.x.", "..o..", "....."] }, { name: "Seed", cost: 11, grid: ["*...*", ".*o*.", ".o.o.", ".*o*.", "*...*"] }] },
  Chili: { name: 'Chili', rule: 'spit', pay: 2, text: "Spitfire: You may discard two cards to flip every face-down card and harvest every face-up card in your gardener's column. This uproots all seedlings there, but not gardeners. It replaces your flip, harvest or plant for the turn.",
    pieces: [{ name: "Sprout", cost: 2, grid: [".....", ".xox.", ".....", "..o..", "....."] }, { name: "Pod", cost: 4, grid: ["x.x.x", ".***.", ".....", "..o..", "....."] }, { name: "Blaze", cost: 8, grid: ["*****", ".***.", ".o.o.", ".ooo.", "..o.."] }] },
  Coffee: { name: 'Coffee', rule: 'shift', text: "Shift: You may discard a card to move all of your seedlings one space in the same direction, left or right. This does not include your gardener.",
    pieces: [{ name: "Parvum", cost: 4, grid: ["o...o", ".x.x.", ".....", "..o..", "....."] }, { name: "Medium", cost: 5, grid: ["o...o", ".x.x.", ".....", ".xox.", "o...o"] }, { name: "Magnus", cost: 9, grid: ["*...*", ".*.*.", ".....", ".*o*.", "*...*"] }] },
  'Corkscrew Hazel': { name: 'Corkscrew Hazel', rule: 'wrap', text: "Wraparound: Instead of moving, all your seedlings in corners can teleport to any other corner. This does not apply to your gardener.",
    pieces: [{ name: "Bull", cost: 4, grid: [".....", "..*..", "...*.", "..*..", "....."] }, { name: "Rooster", cost: 5, grid: [".....", ".*...", ".*.*.", "...*.", "....."] }, { name: "Monkey", cost: 5, grid: [".....", "..*..", ".*..*", ".....", "..*.."] }] },
  'Venus Flytrap': { name: 'Venus Flytrap', rule: 'graze', text: "Appetite: You can harvest with any of your seedlings, not just your gardener.",
    pieces: [{ name: "Sugar", cost: 5, grid: [".....", "..*..", ".o.o.", ".....", "....."] }, { name: "Snap", cost: 6, grid: [".x.x.", ".x.x.", ".o.o.", ".o.o.", ".x.x."] }, { name: "Teeth", cost: 9, grid: ["*...*", ".*.*.", "xo.ox", "xo.ox", "....."] }] },
  Ginko: { name: 'Ginko', rule: 'promo', text: "Promotion: If you have a peasant on the other side of the board, you can discard a card to turn any of your seedlings into another seedling.",
    pieces: [{ name: "Peasant", cost: 9, grid: [".....", ".x*x.", ".....", "..o..", "....."] }, { name: "Steed", cost: 12, grid: [".*.*.", "*...*", ".....", "*...*", ".*.*."] }, { name: "Royal", cost: 18, grid: ["*.*.*", ".***.", "**.**", ".***.", "*.*.*"] }] },
  Mint: { name: 'Mint', rule: 'spread', text: "Spreading: You can place a new seedling next to your gardener instead of on its card. New seedlings can go on any of the four cards touching your gardener.",
    pieces: [{ name: "Runner", cost: 1, grid: ["..o..", "..x..", ".....", "..o..", "....."] }, { name: "Sprig", cost: 3, grid: [".....", "..*..", ".....", ".o.o.", "....."] }, { name: "Patch", cost: 3, grid: [".....", ".ooo.", ".*.*.", ".ooo.", "....."] }] },
  Oolong: { name: 'Oolong', rule: 'cycle', text: "Cycle: You can discard a card to make any of your seedlings move like another seedling. This does not include your gardener.",
    pieces: [{ name: "Panther", cost: 5, grid: ["..*..", ".....", ".....", "..*..", "....."] }, { name: "Rhino", cost: 7, grid: [".....", ".*.*.", ".*.*.", ".....", "....."] }, { name: "Naga", cost: 10, grid: [".....", "*.*.*", ".....", ".*.*.", "....."] }] },
  Sage: { name: 'Sage', rule: 'rooted', line: 4, text: "Rooted: If you line up at least four seedlings in a row, get another Shrub for free. Diagonal lines count, and your gardener can be part of the row. The free Shrub lands on your gardener's card. You can't get another free one until your old row is gone.",
    pieces: [{ name: "Stalk", cost: 4, grid: [".....", "..*..", ".o.o.", ".....", "....."] }, { name: "Bloom", cost: 5, grid: [".....", ".xox.", ".....", ".xox.", "....."] }, { name: "Shrub", cost: 6, grid: [".....", ".xox.", "**.**", "..o..", "....."] }] },
  Thyme: { name: 'Thyme', rule: 'borrow', pay: 1, text: "Borrowed time: Discard a card to take two turns in a row. You can't use this again during the extra turn.",
    pieces: [{ name: "Stem", cost: 7, grid: ["..*..", ".....", ".....", ".....", "..o.."] }, { name: "Flower", cost: 11, grid: [".*.*.", ".....", ".....", ".....", ".o.o."] }, { name: "Bush", cost: 13, grid: [".*.*.", "*...*", ".....", "*...*", ".*.*."] }] },
  Baobab: { name: 'Baobab', rule: 'square', square: 2, text: "Thick skin: On your turn, for any two-by-two square formed with four of your seedlings, all enemies on that square are captured. Your gardener can take the place of one seedling.",
    pieces: [{ name: "Pin", cost: 2, grid: [".....", "...o.", ".*...", "...o.", "....."] }, { name: "Bolt", cost: 4, grid: [".....", ".*...", ".x.oo", ".*...", "....."] }, { name: "Gear", cost: 7, grid: ["..*..", ".*.*.", "*...*", ".*.*.", "..*.."] }] },
  Sycamore: { name: 'Sycamore', rule: 'tandem', text: "Tandem Flight: When you move a seedling, you may take another seedling from the same card with you. Your gardener can also take a seedling along, or be taken along.",
    pieces: [{ name: "Grasshopper", cost: 3, grid: ["..x..", ".....", ".o.o.", ".....", "....."] }, { name: "Mantis", cost: 5, grid: [".xxx.", "..o..", ".....", ".o.o.", "....."] }, { name: "Whirligig", cost: 10, grid: ["o.o.o", ".xxx.", "ox.xo", ".xxx.", "o.o.o"] }] },
  Pando: { name: 'Pando', rule: 'ohana', text: "Ohana: Each seedling costs 1 less for every seedling you already have on the board, minimum 1. If a seedling is captured, you lose all your seedlings of that type. Seedlings uprooted by a flip, harvest or plant don't set this off.",
    pieces: [{ name: "Shoot", cost: 3, grid: ["..x..", "..o..", ".....", "..o..", "....."] }, { name: "Branch", cost: 8, grid: ["..x..", ".*o*.", ".*.*.", "..o..", "..o.."] }, { name: "Quake", cost: 10, grid: ["..*..", ".o*o.", "**.**", ".o*o.", "....."] }] },
  Willow: { name: 'Willow', rule: 'wind', pay: 1, text: "Wind: Once a turn, you may discard a card to swap any two cards on the board. Everything on them moves too, including gardeners, and face-up cards stay face up. This doesn't use up your move.",
    pieces: [{ name: "Drop", cost: 9, grid: [".....", "..o..", ".....", "..*..", "..x.."] }, { name: "Band", cost: 11, grid: [".....", "..o..", ".o.o.", ".*.*.", "x...x"] }, { name: "Wraith", cost: 13, grid: ["..o..", "..o..", ".*.*.", ".*o*.", ".*o*."] }] },
  Rose: { name: 'Rose', rule: 'dance', text: 'Dance: When you capture with a seedling, you may use that seedling again to do another capture. This does not repeat a third time.',
    pieces: [{ name: "Twirl", cost: 6, grid: [".....", "..xo.", ".o.o.", ".ox..", "....."] }, { name: "Petal", cost: 7, grid: ["..*..", ".*...", ".....", "...*.", "..*.."] }, { name: "Blossom", cost: 11, grid: ["...*x", "....*", "x*.*x", "*....", "x*..."] }] },
  Yucca: { name: 'Yucca', rule: 'back', text: "Preserve: At the start of your turn, you can discard a card to bring back one seedling captured on your opponent's last turn. It returns to your gardener's card.",
    pieces: [{ name: "Sprite", cost: 3, grid: [".....", ".*.*.", ".....", "..o..", "....."] }, { name: "Young", cost: 4, grid: [".*.*.", "..*..", ".....", "..o..", "..o.."] }, { name: "Chap", cost: 6, grid: ["x...x", "o*.*o", ".o.o.", "..*..", "..*.."] }] }
};

function build(A, B) {
const W = 5, H = 6, N = W * H, JOKER = 14;
const KING = ['.....', '..o..', '.o.o.', '..o..', '.....'];   // every king: one card up, down, left or right
const PAIR = [A, B], TRIBE = A, COST = PAIR.map(t => t.pieces.map(p => p.cost));
// Worth of a piece to a bot: from its symbols only, never its price. Basil comes out near the hand-set .8, 1.4, 2.4.
const POWER = PAIR.map(t => t.pieces.map(p => .4 + .1 * (p.grid.join('').match(/[ox]/g) || []).length + .2 * (p.grid.join('').match(/[*]/g) || []).length));
const CHEAP = COST.map(c => { const s = [...c].sort((a, b) => a - b); return s.length > 1 ? (s[0] + s[1]) / 2 : s[0]; });
// What a piece costs player o right now. Ohana: 1 less for each piece already out (not the king), but never below 1.
const price = (s, o, t) => { let c = COST[o][t]; if (RULE[o] === 'ohana') { for (const q of s.pieces) if (q.o === o) c--; if (c < 1) c = 1; } return c; };
const cheap = (s, o) => { if (RULE[o] !== 'ohana') return CHEAP[o]; const l = COST[o].map((_, t) => price(s, o, t)).sort((a, b) => a - b); return (l[0] + l[1]) / 2; };
const RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'Joker'];
const START = [(H - 1) * W, W - 1];            // player 0 bottom left, player 1 top right

// MOVE[player][type][cell] and HIT[player][type][cell] are lists of cells. Type 3 is the king.
// Player 1 sits across the table, so their grids are turned around.
const table = marks => [0, 1].map(o => [...[0, 1, 2].map(t => (PAIR[o].pieces[t] || PAIR[o].pieces[0]).grid), PAIR[o].king || KING].map(g => Array.from({ length: N }, (_, c) => {
  const out = [], s = o ? -1 : 1;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (marks.includes(g[y][x])) {
    const X = c % W + s * (x - 2), Y = (c / W | 0) + s * (y - 2);
    if (X >= 0 && X < W && Y >= 0 && Y < H) out.push(Y * W + X);
  }
  return out;
})));
const MOVE = table('o*'), HIT = table('x*');
const DIST = Array.from({ length: N }, (_, a) => Uint8Array.from({ length: N }, (_, b) =>
  Math.max(Math.abs(a % W - b % W), Math.abs((a / W | 0) - (b / W | 0)))));

// KDIST[player][from][to]: how many steps that player's king needs.
const KDIST = [0, 1].map(o => Array.from({ length: N }, (_, a) => {
  const d = new Uint8Array(N).fill(9), q = [a]; d[a] = 0;
  for (const c of q) for (const t of MOVE[o][3][c]) if (d[t] === 9) { d[t] = d[c] + 1; q.push(t); }
  return d;
}));

const RULE = PAIR.map(t => t.rule || ''), PRICE = PAIR.map(t => t.pay);
const lowest = (h, k) => { const l = []; for (let v = 1; v < 15 && l.length < k; v++) for (let j = 0; j < h[v] && l.length < k; j++) l.push(v); return l.length === k ? l : null; };
const toss = (n, o, k, give) => { const l = give || lowest(n.hands[o], k); for (const v of l) n.hands[o][v]--; n.discard = [...n.discard, ...l]; n.sp = true; };
const NEXT = Array.from({ length: N }, (_, c) => [c % W ? c - 1 : -1, c % W < W - 1 ? c + 1 : -1, c - W, c + W].filter(x => x >= 0 && x < N));
const COLUMN = Array.from({ length: N }, (_, c) => Array.from({ length: N }, (_, x) => x).filter(x => x !== c && x % W === c % W));   // the rest of a card's column
const linesOf = L => { const out = []; for (let c = 0; c < N; c++) for (const [x, y] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const X = c % W + (L - 1) * x, Y = (c / W | 0) + (L - 1) * y; if (X >= 0 && X < W && Y < H) { let m = 0; for (let k = 0; k < L; k++) m |= 1 << c + k * (x + y * W); out.push(m); } } return out; };
const LINES = PAIR.map(t => linesOf(t.line || 3));
const rowOf = (s, o) => { let m = 1 << s.kings[o]; for (const q of s.pieces) if (q.o === o) m |= 1 << q.p; return LINES[o].some(l => (m & l) === l); };
// Thick skin: four own pieces (king included) on the corners of a square capture every enemy on it during that player's turn: as the turn starts, and after each thing they do.
const SQUARES = PAIR.map(t => { const out = []; for (let L = 2; L <= (t.square || 0); L++) for (let y = 0; y + L <= H; y++) for (let x = 0; x + L <= W; x++) { let all = 0; for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) all |= 1 << (y + j) * W + x + i; const c = y * W + x, d = L - 1; out.push([1 << c | 1 << c + d | 1 << c + d * W | 1 << c + d * W + d, all]); } return out; });
const zone = (o, now) => { let z = 0; for (const [m, all] of SQUARES[o]) if ((now & m) === m) z |= all; return z; };
// Corners player o can send the other king to: not o's king's card, and not on one of o's squares
const exile = (s, o, k = s.kings[o], z = zone(o, stand(s, o))) => { const l = CORNERS.filter(c => c !== k), f = l.filter(c => !(z >> c & 1)); return f.length ? f : l; };
const stand = (s, o) => { let m = 1 << s.kings[o]; for (const q of s.pieces) if (q.o === o) m |= 1 << q.p; return m; };
// Spice: the face-down cards player o may look under this turn: ones where the only piece, kings included, is o's own. The king's card comes first.
const looks = (s, o) => { if (RULE[o] !== 'spice' || s.looked || s.duel || s.ask || s.winner >= 0) return []; const n = new Uint8Array(N), l = []; n[s.kings[0]]++; n[s.kings[1]]++; for (const q of s.pieces) n[q.p]++;
  for (const c of [s.kings[o], ...s.pieces.filter(q => q.o === o).map(q => q.p)]) if (n[c] === 1 && s.board[c] && !s.up[c] && !(s.known[o] >> c & 1)) l.push(c); return l; };
function rng(seed) {                            // mulberry32
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Rule options: need = how many matching cards win (3 by default);
// cap = most pieces a player can have at once, not counting the king (0 = no limit);
// plant = 1 lets a player plant instead of flipping or harvesting (0 = off).
// low = in sudden death a player with fewer than this many pieces, king included, is out and loses (3 by default). Cards don't matter.
// If both are out, the kings' cards are turned up and the highest wins (jokers highest). On a tie each king moves once
// (duel counts the moves left) and the new cards are compared, until one is higher.
// When the last card leaves the deck, sudden death starts: only planted cards can be harvested, and capturing the king wins.
function newGame(r, opt = {}) {
  const deck = [JOKER, JOKER];
  for (let v = 1; v <= 13; v++) deck.push(v, v, v, v);
  shuffle(deck, r);
  return { board: Uint8Array.from(deck.splice(0, N)), up: new Uint8Array(N), deck, discard: [], kings: [...START], pieces: [], hands: [new Uint8Array(15), new Uint8Array(15)],
    turn: 0, moved: false, used: false, turns: 0, winner: -1, need: opt.need || 3, cap: opt.cap || 0, plant: opt.plant || 0, sudden: false, limit: opt.limit === undefined ? LIMIT : opt.limit, under: {}, low: opt.low || 3, free: opt.free || 0, must: opt.must || 0, credit: 0, duel: 0, known: [0, 0], uses: [0, 0], did: '', mined: false, sp: false, extra: false, ask: 0 };   // winner: -1 playing, 0 or 1, 2 draw
}
const hasRoom = (s, o) => { if (!s.cap) return true; let n = 0; for (const q of s.pieces) if (q.o === o) n++; return n < s.cap; };
const clone = s => ({ ...s, board: s.board.slice(), up: s.up.slice(), kings: s.kings.slice(), hands: [s.hands[0].slice(), s.hands[1].slice()] });

// A turn: one move or capture, up to one flip, harvest or plant, in either order, plus any number of free buys along the way.
// Only the move is required. The player ends the turn by hand. (free = 1 makes the move optional too, and must = 1 makes both
// parts required, as it once was. Only the checks and comparisons use them.)
// A piece is {o: owner, t: type, p: cell}, never changed in place. hands[o][0] counts cards a bot only imagines drawing.
const CORNERS = [0, W - 1, N - W, N - 1];
// In sudden death only planted cards can be harvested: the card they cover comes back, so the deck isn't needed.
const ripe = (s, c) => !s.sudden || !!s.under[c];
const canHarvest = (s, o) => !s.used && ripe(s, s.kings[o]) && s.board[s.kings[o]] > 0 && s.up[s.kings[o]] > 0;   // only a face-up card
// Cards covered by planted ones: under[cell] lists them, newest last, each with its rank, whether it was face up and who had looked at it.
// Taking the card on top uncovers the next one as it was. Returns false if there was nothing underneath.
function uncover(n, x) {
  n.known[0] &= ~(1 << x); n.known[1] &= ~(1 << x);
  const l = n.under[x]; if (!l) { n.up[x] = 0; return false; }
  const t = l[l.length - 1]; n.under = { ...n.under }; if (l.length > 1) n.under[x] = l.slice(0, -1); else delete n.under[x];
  n.board[x] = t.v; n.up[x] = t.up; for (const p of [0, 1]) if (t.k[p]) n.known[p] |= 1 << x; return true;
}
const canFlip = (s, o) => !s.used && s.board[s.kings[o]] > 0 && !s.up[s.kings[o]];
// Each player has this many swirls, half circles and cubes. Once they're all on the board, no more until one is captured.
const LIMIT = [15, 10, 10];
const left = (s, o, t) => { if (!s.limit) return 99; let n = 0; for (const q of s.pieces) if (q.o === o && q.t === t) n++; return Math.max(0, s.limit[t] - n); };
const canPlant = (s, o) => s.plant > 0 && !s.used && count(s.hands[o]) > 0;
// Compare the kings' cards. A bot thinking ahead (no r) can't see a face-down one, so it only gets an estimate (winner 3).
const face = (s, c) => s.up[c] ? s.board[c] : 7.3;
function showdown(n, r) {
  const [a, b] = n.kings; n.spent = true;
  if (r) { n.up[a] = n.up[b] = 1; } else if (!n.up[a] || !n.up[b]) { n.winner = 3; return; }
  if (n.board[a] !== n.board[b]) { n.winner = n.board[a] > n.board[b] ? 0 : 1; n.high = true; } else n.duel = 2;
}
const broke = (s, o) => out(s, o) + 1 < s.low;
const CNT = new Uint8Array(15);
// The most matching face-up cards player o stands on: different cards, king counts, jokers wild.
function matching(s, o) {
  const n = CNT; n.fill(0); let done = 0;
  const add = c => { if (!(done >> c & 1) && s.up[c]) { done |= 1 << c; n[s.board[c]]++; } };
  add(s.kings[o]); for (const q of s.pieces) if (q.o === o) add(q.p);
  let top = 0; for (let v = 1; v <= 13; v++) if (n[v] + n[JOKER] > top) top = n[v] + n[JOKER]; return top;
}
const holdsSet = (s, o) => matching(s, o) >= s.need;
const out = (s, o) => { let n = 0; for (const q of s.pieces) if (q.o === o) n++; return n; };
const worth = pay => { let t = 0; for (let v = 1; v <= 13; v++) t += v * pay[v]; return t; };
const count = h => { let t = 0; for (const x of h) t += x; return t; };
// credit is what's left from cards already spent this turn. It can buy more pieces until the turn ends.
const paysFor = (pay, t, credit = 0, o = 0, cost = COST[o][t]) => pay[JOKER] > 0 || worth(pay) + credit >= cost;

const acted = (n, o) => n.used || !(canFlip(n, o) || canHarvest(n, o) || canPlant(n, o));   // the flip, harvest or plant is done, or can't be
let SECOND = false;   // borrowed time: extra is 1 once paid for, 2 during the second turn
const gone = (n, e, types) => { if (RULE[e] !== 'back' || !types.length) return; const l = n.lost || [[], []]; n.lost = l.map((x, i) => i === e ? [...x, ...types] : x); };
// Preserve: a captured piece of player e can go to their king's card for their lowest card, once a turn. a.keep is a person's answer.
// Bots save it when the card is worth less than the piece.
const spare = (n, e, v, r, keep) => { if (RULE[e] !== 'save' || keep === false || n.saved || v.p === n.kings[e]) return false; const l = lowest(n.hands[e], 1); return !!l && (keep || !r || l[0] < COST[e][v.t]); };
const rescue = (n, e, t, r) => { n.hands[e] = n.hands[e].slice(); const v = lowest(n.hands[e], 1)[0]; n.hands[e][v]--; n.discard = [...n.discard, v]; n.saved = true; n.kept = [e, t, v]; if (r) n.uses[e]++; };
// Who could save which piece if action a goes ahead: [player, type, card], or null.
const saves = (s, a) => PAIR.some((_, o) => RULE[o] === 'save') && apply(s, { ...a, keep: true }).kept || null;
const pass = n => { n.saved = false; n.did = ''; n.mined = n.sp = false; if (n.extra === 1) { n.extra = 2; n.known = [...n.known]; } else { n.extra = 0; n.turn = 1 - n.turn; } n.moved = n.used = n.looked = false; n.dance = -1; n.credit = 0; n.turns++; return n; };

// Actions: m move, a capture and move in (j = -1 captures the king, to = corner the capturing player picks),
// p plant card v from the hand face up under the king (it covers the old card, which shows again once the planted one is harvested),
// f flip, h harvest (all three uproot every piece on that card), b buy, e end the turn (once the player has moved, or can't).
// r is the random source. Without it (a bot thinking ahead) hidden cards stay unknown, so bots can't peek.
// Tried in a bot's head (no r): which choices leave the cards on the board, or both hands, untouched. The other player's hand is only ever replaced whole
const KEEP = { m: 1, a: 1, b: 1, e: 1 }, KEEPX = { shift: 1, promo: 1, borrow: 1, look: 1, back: 1 };
const share = (s, a) => { const hands = 'mafe'.includes(a.k) && a.as == null && !a.mine, board = KEEP[a.k] || a.k === 'x' && KEEPX[a.w];
  return { deck: s.deck, discard: s.discard, pieces: s.pieces, turn: s.turn, moved: s.moved, used: s.used, turns: s.turns, winner: s.winner, need: s.need, cap: s.cap, plant: s.plant, sudden: s.sudden, limit: s.limit, under: s.under, low: s.low, free: s.free, must: s.must, credit: s.credit, duel: s.duel, known: s.known, uses: s.uses, did: s.did, mined: s.mined, sp: s.sp, extra: s.extra, ask: s.ask, warps: s.warps, plan: s.plan, kept: s.kept, sq: s.sq, scout: s.scout, drawn: s.drawn, dance: s.dance, looked: s.looked, saved: s.saved, spent: s.spent, high: s.high, slain: s.slain, joked: s.joked, lost: s.lost, board: board ? s.board : s.board.slice(), up: board ? s.up : s.up.slice(), kings: [s.kings[0], s.kings[1]], hands: hands ? [s.hands[0], s.hands[1]] : s.turn ? [s.hands[0], s.hands[1].slice()] : [s.hands[0].slice(), s.hands[1]] }; };
function apply(s, a, r) {
  const n = r || !a.k || a.k === 'k' ? clone(s) : share(s, a), o = s.turn, c = s.kings[o]; n.warps = a.warp ? [...(s.warps || []), a.i] : null; n.plan = a.warp && !r ? (s.plan || 0) + 1 : 0; n.known = [...s.known]; n.uses = [...s.uses]; if (r && (a.k === 'x' || a.mine || a.as != null || a.at != null || a.warp || a.mate != null)) n.uses[o]++; if (a.as != null) toss(n, o, 1, a.give); if (a.mine) { toss(n, o, 1, a.give); n.mined = true; }
  if (s.duel) { n.kings[o] = a.to; n.turn = 1 - o; n.turns++; if (!--n.duel) showdown(n, r); return n; }
  n.kept = null; n.sq = null; if (n.lost && n.lost[o].length) n.lost = o ? [n.lost[0], []] : [[], n.lost[1]]; if (s.ask) { n.ask = 0; n.kings[1 - o] = a.to; return settle(n, o, r); }
  const go = (q, i, p) => i === a.i || i === a.mate ? { ...q, p } : q;   // mate: the piece Tandem Flight takes along (-1 is the king)
  switch (a.k) {
    case 'x':
      if (a.w === 'spit') {   // every card in reach takes its next step: face down is flipped, face up is harvested
        toss(n, o, PRICE[o], a.give); n.used = true; n.deck = [...s.deck]; let k = 0, f = 0;
        n.pieces = s.pieces.filter(q => !a.z.includes(q.p));
        for (const x of a.z) if (s.up[x]) { n.hands[o][s.board[x]]++; if (!uncover(n, x)) { k++; if (r) n.board[x] = n.deck.pop(); } } else { f++; if (r) n.up[x] = 1; }
        if (!r) { n.deck = s.deck; if (k) n.drawn = 1; if (f) n.scout = (s.scout || 0) + f; } if (k && k === s.deck.length) n.sudden = true;
      }
      if (a.w === 'shift') { toss(n, o, 1, a.give); if (a.to) n.pieces = s.pieces.map((q, i) => q.o === o ? { ...q, p: a.to[i] } : q); else n.pieces = s.pieces.map(q => { if (q.o !== o) return q; const x = q.p % W + a.d; return x < 0 || x >= W ? q : { ...q, p: q.p + a.d }; }); const kx = c % W + a.d; if (PAIR[o].kingShift && kx >= 0 && kx < W && c + a.d !== s.kings[1 - o]) n.kings[o] = c + a.d; }
      if (a.w === 'promo') { toss(n, o, 1, a.give); n.pieces = s.pieces.map((q, i) => i === a.i ? { ...q, t: a.t } : q); }
      if (a.w === 'wind') {   // two cards trade places, with everything on, under and known about them
        const x = a.a, y = a.b, to = c => c === x ? y : c === y ? x : c; toss(n, o, PRICE[o], a.give);
        n.board[x] = s.board[y]; n.board[y] = s.board[x]; n.up[x] = s.up[y]; n.up[y] = s.up[x]; n.kings = s.kings.map(to); n.pieces = s.pieces.map(q => q.p === x || q.p === y ? { ...q, p: to(q.p) } : q);
        if (s.under[x] || s.under[y]) { n.under = { ...s.under }; delete n.under[x]; delete n.under[y]; if (s.under[x]) n.under[y] = s.under[x]; if (s.under[y]) n.under[x] = s.under[y]; }
        n.known = s.known.map(k => k & ~(1 << x | 1 << y) | (k >> x & 1) << y | (k >> y & 1) << x);
      }
      if (a.w === 'back') { toss(n, o, 1, a.give); n.pieces = [...s.pieces, { o, t: a.t, p: c }]; }
      if (a.w === 'look') { n.looked = true; if (r) n.known[o] |= 1 << a.c; }   // a bot thinking ahead can't tell what it would see
      if (a.w === 'borrow') { toss(n, o, PRICE[o], a.give); n.extra = 1; }
      break;
    case 'm': n.moved = true; if (a.i < 0 || a.mate < 0) n.kings[o] = a.to; if (a.i >= 0 || a.mate >= 0) n.pieces = s.pieces.map((q, i) => go(q, i, a.to)); break;
    case 'a':
      n.moved = true;
      if (a.mate < 0) n.kings[o] = a.j < 0 ? s.kings[1 - o] : s.pieces[a.j].p;
      if (a.j < 0 && s.sudden) { n.pieces = s.pieces.map((q, i) => go(q, i, s.kings[1 - o])); n.winner = o; n.slain = true; return n; }
      if (a.j < 0) {
        const e = 1 - o, lost = []; for (let v = 1; v < 15; v++) for (let k = 0; k < s.hands[e][v]; k++) lost.push(v);
        n.pieces = s.pieces.map((q, i) => go(q, i, s.kings[e])); n.hands[e] = new Uint8Array(15); n.kings[e] = a.to;
        if (RULE[o] !== 'preserve') n.discard = [...n.discard, ...lost]; else { if (r) { for (const v of lost) n.hands[o][v]++; if (lost.length) n.uses[o]++; } else n.hands[o][0] += lost.length; }   // a bot thinking ahead can't see which cards
      } else {
        const v = s.pieces[a.j], e = 1 - o; gone(n, e, [v.t]); const kept = spare(n, e, v, r, a.keep); n.pieces = s.pieces.map((q, i) => i === a.j ? (kept ? { ...q, p: n.kings[e] } : q) : go(q, i, v.p)).filter((_, i) => kept || i !== a.j); if (kept) rescue(n, e, v.t, r);
        if (RULE[1 - o] === 'ohana') { const was = n.pieces.length; n.pieces = family(n.pieces, 1 - o, 1 << s.pieces[a.j].t); if (r && n.pieces.length < was) n.uses[1 - o]++; }
      }
      break;
    case 'f': n.used = true; n.did = 'f'; n.pieces = s.pieces.filter(q => q.p !== c); if (r || s.known[o] >> c & 1) n.up[c] = 1; if (!r) n.scout = (s.scout || 0) + 1; break;   // knowing the card doesn't make the flip worth less
    case 'h':
      { const eat = a.i != null, me = eat ? s.pieces[a.i] : null, z = eat ? me.p : c;   // Appetite: piece i harvests, and stays
      n.used = true; n.did = 'h'; n.pieces = s.pieces.filter(q => q.p !== z || q === me); n.hands[o][r || s.up[z] ? s.board[z] : 0]++; if (eat && r) n.uses[o]++;
      if (uncover(n, z)) break;   // the covered card is back, so nothing comes from the deck
      if (r) { n.deck = [...s.deck]; n.board[z] = n.deck.pop(); } else n.drawn = 1;
      if (s.deck.length === 1) n.sudden = true;
      break; }
    case 'p':
      n.used = true;
      n.pieces = s.pieces.filter(q => q.p !== c); n.hands[o][a.v]--; n.under = { ...s.under, [c]: [...(s.under[c] || []), { v: s.board[c], up: s.up[c], k: [s.known[0] >> c & 1, s.known[1] >> c & 1] }] }; n.known[0] &= ~(1 << c); n.known[1] &= ~(1 << c); n.board[c] = a.v; n.up[c] = 1; break;
    case 'b': {
      const back = []; for (let v = 1; v < 15; v++) if (a.pay[v]) { n.hands[o][v] -= a.pay[v]; for (let k = 0; k < a.pay[v]; k++) back.push(v); }
      if (!a.pay[JOKER]) n.credit = s.credit + worth(a.pay) - price(s, o, a.t);
      n.discard = [...s.discard, ...back]; n.pieces = [...s.pieces, { o, t: a.t, p: a.at != null ? a.at : c }]; break;
    }
    case 'e': pass(n); return RULE[n.turn] === 'square' ? squares(n, n.turn, r, a, s.sudden) : n;
  }
  if (RULE[o] === 'dance') {   // dance: which piece may capture once more this turn. Pieces uprooted or captured shift the list, so find it again
    if (a.k !== 'a') n.dance = s.dance >= 0 ? n.pieces.indexOf(s.pieces[s.dance]) : -1;
    else if (s.moved) { n.dance = -1; if (r) n.uses[o]++; } else n.dance = n.pieces.findIndex(q => !s.pieces.includes(q));
  }
  if (RULE[o] === 'rooted' && 'mab'.includes(a.k) && rowOf(n, o) && !rowOf(s, o) && left(n, o, 2)) { n.pieces = [...n.pieces, { o, t: 2, p: n.kings[o] }]; if (r) n.uses[o]++; }
  return squares(n, o, r, a, s.sudden);
}
// Ohana: when a piece of player e is captured, the rest of its type goes too. types is a bit mask.
const family = (ps, e, types) => ps.filter(q => q.o !== e || !(types >> q.t & 1));
// Player o's turn: capture everyone standing on o's squares, then see if anyone has won.
function squares(n, o, r, a, sudden) {
  const z = RULE[o] === 'square' ? zone(o, stand(n, o)) : 0;
  if (z) {
    const e = 1 - o, had = n.pieces.length, king = z >> n.kings[e] & 1 && !(a.k === 'a' && a.j < 0); let types = 0;
    if (RULE[e] === 'save') { const hit = n.pieces.filter(q => q.o === e && z >> q.p & 1).sort((x, y) => POWER[e][y.t] - POWER[e][x.t])[0]; if (hit && !(z >> n.kings[e] & 1) && spare(n, e, hit, r, a.keep)) { n.pieces = n.pieces.map(q => q === hit ? { ...q, p: n.kings[e] } : q); rescue(n, e, hit.t, r); } }
    gone(n, e, n.pieces.filter(q => q.o === e && z >> q.p & 1).map(q => q.t));
    n.pieces = n.pieces.filter(q => { if (q.o === o || !(z >> q.p & 1)) return true; types |= 1 << q.t; return false; }); if (RULE[e] === 'ohana' && types) n.pieces = family(n.pieces, e, types); const got = had - n.pieces.length;
    if (got || king) { n.sq = [o, got, king ? 1 : 0]; if (r) n.uses[o]++; }
    if (king) {
      if (sudden) { n.winner = o; n.slain = true; return n; }
      const lost = []; for (let v = 1; v < 15; v++) for (let k = 0; k < n.hands[e][v]; k++) lost.push(v);
      n.discard = [...n.discard, ...lost]; n.hands[e] = new Uint8Array(15); n.kings[e] = a.kto ?? exile(n, o)[0];
      if (a.k === 'e') { n.ask = 1; return n; }   // it walked in on its own turn: now the square's owner picks the corner
    }
  }
  return settle(n, o, r);
}
// After an action by player o: has anyone won?
function settle(n, o, r) {
  if (holdsSet(n, o)) n.winner = o; else if (holdsSet(n, 1 - o)) n.winner = 1 - o;
  else if (n.sudden) { const a = broke(n, 0), b = broke(n, 1); if (a && b) { showdown(n, r); if (n.duel) { n.turn = 1 - o; n.moved = false; n.used = true; n.turns++; } } else if (a || b) { n.winner = a ? 1 : 0; n.spent = true; } }
  return n;
}

// Sensible ways to pay: no wasted card, and as little overpaying as possible.
function payments(h, t, max, credit = 0, o = 0, full = COST[o][t]) {
  const cost = full - credit, out = []; if (cost <= 0) return [new Uint8Array(15)];
  const rec = (v, left, pay) => {
    if (left <= 0) { for (let u = 1; u < v; u++) if (pay[u] && worth(pay) - u >= cost) return; out.push([worth(pay) + count(pay) * .1, pay.slice()]); return; }
    for (let u = v; u <= 13; u++) if (h[u] > pay[u] && out.length < 60) { pay[u]++; rec(u, left - u, pay); pay[u]--; }
  };
  rec(1, cost, new Uint8Array(15));
  return out.sort((a, b) => a[0] - b[0]).slice(0, max).map(x => x[1]);
}
const jokerPay = () => { const p = new Uint8Array(15); p[JOKER] = 1; return p; };

// all = true lists choices bots skip (promoting to any piece), for a person playing.
function actions(s, buy, all) {
  const o = s.turn, out = [], king = s.kings[o], foe = s.kings[1 - o];
  if (s.ask) return exile(s, o).map(to => ({ k: 'k', to }));
  if (s.duel) return MOVE[o][3][king].filter(c => c !== foe).map(to => ({ k: 'm', i: -1, to }));
  if (canFlip(s, o)) out.push({ k: 'f' });
  if (canHarvest(s, o)) out.push({ k: 'h' });
  const h1 = !s.sp && lowest(s.hands[o], 1), R = RULE[o];
  if (R === 'graze' && !s.used) { const seen = new Set(); s.pieces.forEach((q, i) => { if (q.o !== o || !s.up[q.p] || !s.board[q.p] || !ripe(s, q.p) || seen.has(q.t * N + q.p)) return; seen.add(q.t * N + q.p); out.push({ k: 'h', i }); }); }
  if (R === 'mining' && s.used && !s.mined && h1) { if (s.did === 'f' && ripe(s, king) && s.up[king]) out.push({ k: 'h', mine: 1 }); if (s.did === 'h' && !s.up[king]) out.push({ k: 'f', mine: 1 }); }
  if (R === 'spit' && !s.used && !s.sp && lowest(s.hands[o], PRICE[o])) {   // every card in the king's column. When the deck runs out, only planted cards are harvested
    let left = s.sudden ? 0 : s.deck.length; const z = [king, ...COLUMN[king]].filter(x => s.board[x] && (!s.up[x] || (s.under[x] || left-- > 0)));
    if (z.some(x => x !== king)) out.push({ k: 'x', w: 'spit', z });
  }
  if (R === 'shift' && h1 && (PAIR[o].kingShift || s.pieces.some(q => q.o === o))) out.push({ k: 'x', w: 'shift', d: 1 }, { k: 'x', w: 'shift', d: -1 });
  if (R === 'shift' && PAIR[o].each && h1) {   // each piece picks its own side. All mixes up to 5 pieces, otherwise mixes with one or two pieces going the other way
    const mine = s.pieces.flatMap((q, i) => q.o === o ? [i] : []), n = mine.length, masks = [], seen = new Set(), full = (1 << n) - 1;
    if (n < 6) for (let m = 0; m <= full; m++) masks.push(m); else for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { const m = 1 << i | 1 << j; masks.push(m, full ^ m); }
    const at = m => { const to = s.pieces.map(q => q.p); mine.forEach((i, k) => { const d = m >> k & 1 ? 1 : -1, x = to[i] % W + d; if (x >= 0 && x < W) to[i] += d; }); return to; };
    if (n) { seen.add(at(0).join()); seen.add(at(full).join()); }
    for (const m of masks) { const to = at(m), id = to.join(); if (!seen.has(id)) { seen.add(id); out.push({ k: 'x', w: 'shift', to }); } }
  }
  if (R === 'promo' && h1 && s.pieces.some(q => q.o === o && q.t === 0 && (q.p / W | 0) === (o ? H - 1 : 0))) s.pieces.forEach((q, i) => { if (q.o === o) for (const t of all ? [0, 1, 2] : [2]) if (t !== q.t && left(s, o, t)) out.push({ k: 'x', w: 'promo', i, t }); });
  if (R === 'wind' && all && !s.sp && lowest(s.hands[o], PRICE[o])) for (let x = 0; x < N; x++) for (let y = x + 1; y < N; y++) out.push({ k: 'x', w: 'wind', a: x, b: y });   // bots pick theirs in gusts
  if (R === 'back' && h1 && !s.moved && !s.used && s.lost) for (const t of new Set(s.lost[o])) if (left(s, o, t)) out.push({ k: 'x', w: 'back', t });
  if (R === 'borrow' && !s.extra && !s.sp && lowest(s.hands[o], PRICE[o])) out.push({ k: 'x', w: 'borrow' });
  if (canPlant(s, o)) for (let v = 1; v < 15; v++) if (s.hands[o][v]) out.push({ k: 'p', v });
  if (buy && hasRoom(s, o)) for (let t = 0; t < COST[o].length; t++) if (buy[t] && left(s, o, t)) {
    const p = payments(s.hands[o], t, 1, s.credit, o, price(s, o, t))[0];
    const y = p || (s.hands[o][JOKER] ? jokerPay() : null); if (y) { out.push({ k: 'b', t, pay: y }); if (R === 'spread') for (const at of NEXT[king]) out.push({ k: 'b', t, pay: y, at }); }
  }
  // Wraparound: this turn's move is any number of corner pieces, each to a corner of its choice. warps lists the ones already done;
  // anything else in between closes it. Bots go through pieces in order, so they don't weigh the same plan twice.
  // They also plan only two teleports at a time and treat matching pieces on the same corner as one, which keeps them quick.
  if (R === 'wrap' && (!s.moved || s.warps) && (all || !(s.plan >= 2))) {
    const past = s.warps || [], last = past.length ? past[past.length - 1] : -1, seen = new Set();
    s.pieces.forEach((q, i) => {
      if (q.o !== o || !CORNERS.includes(q.p) || (all ? past.includes(i) : i <= last)) return;
      if (!all) { const id = q.t * N + q.p; if (seen.has(id)) return; seen.add(id); }
      for (const to of CORNERS) if (to !== q.p) out.push({ k: 'm', i, to, warp: 1 });
    });
  }
  const again = R === 'dance' && s.moved && s.dance >= 0;
  if (!s.moved || again) s.pieces.forEach((q, i) => {
      if (q.o !== o || again && i !== s.dance) return; const at = HIT[o][q.t][q.p];
      for (const c of at) s.pieces.forEach((e, j) => { if (e.o !== o && e.p === c) out.push({ k: 'a', i, j }); });
      if (at.includes(foe)) for (const to of s.sudden ? [foe] : CORNERS) if (to !== king) out.push({ k: 'a', i, j: -1, to });
    });
  if (!s.moved) {
    let done = 1 << king | 1 << foe; const go = c => { if (!(done >> c & 1)) { done |= 1 << c; out.push({ k: 'm', i: -1, to: c }); } };
    MOVE[o][3][king].forEach(go); for (const q of s.pieces) if (q.o === o) go(q.p);           // walk, or teleport to an own piece
    s.pieces.forEach((q, i) => { if (q.o === o) for (const c of MOVE[o][q.t][q.p]) out.push({ k: 'm', i, to: c }); });
    if (R === 'cycle' && h1) s.pieces.forEach((q, i) => { if (q.o !== o) return; for (let as = 0; as < 3; as++) if (as !== q.t) {
      const own = HIT[o][q.t][q.p], at = HIT[o][as][q.p].filter(c => !own.includes(c)), go2 = MOVE[o][as][q.p].filter(c => !MOVE[o][q.t][q.p].includes(c));
      for (const c of at) s.pieces.forEach((e, j) => { if (e.o !== o && e.p === c) out.push({ k: 'a', i, j, as }); });
      if (at.includes(foe)) for (const to of s.sudden ? [foe] : CORNERS) if (to !== king) out.push({ k: 'a', i, j: -1, to, as });
      for (const c of go2) out.push({ k: 'm', i, to: c, as }); } });
  }
  if (R === 'tandem' && !s.moved) for (const a of out.slice()) {   // the same move or capture, taking one more piece off the same card. Matching pieces count as one choice
    if (a.k !== 'm' && (a.k !== 'a' || PAIR[o].carry === 'm')) continue;
    const from = a.i < 0 ? king : s.pieces[a.i].p, to = a.k === 'm' ? a.to : a.j < 0 ? foe : s.pieces[a.j].p; let seen = 0;
    s.pieces.forEach((q, i) => { if (q.o === o && q.p === from && i !== a.i && !(seen >> q.t & 1)) { seen |= 1 << q.t; out.push({ ...a, mate: i }); } });
    if (a.i >= 0 && from === king && (a.k === 'a' && a.j < 0 ? s.sudden || a.to !== to : to !== foe)) out.push({ ...a, mate: -1 });   // kings never share a card
  }
  if (s.free || s.moved && (!s.must || acted(s, o)) || !out.some(a => a.k !== 'b')) out.push({ k: 'e' });
  if (R === 'spice' && all) for (const c of looks(s, o)) out.push({ k: 'x', w: 'look', c });   // bots look first thing, in choose
  if (R === 'square' && !s.sudden) {   // a square that catches the other king: kto is the corner it is sent to
    const was = stand(s, o); if (!SQUARES[o].some(([m]) => { const x = m & ~was; return !(x & x - 1); })) return out;   // no square is a step away
    const n = new Uint8Array(N); n[king]++; for (const q of s.pieces) if (q.o === o) n[q.p]++;
    return out.flatMap(a => {
      if (!'mab'.includes(a.k)) return [a];
      const from = a.k === 'b' ? -1 : a.i < 0 ? king : s.pieces[a.i].p, to = a.k === 'b' ? king : a.k === 'a' ? (a.j < 0 ? foe : s.pieces[a.j].p) : a.to, z = zone(o, (from >= 0 && n[from] === 1 ? was & ~(1 << from) : was) | 1 << to), k = a.i < 0 ? to : king;
      if (a.k === 'a' && a.j < 0) return exile(s, o, k, z).includes(a.to) ? [a] : [];
      return z >> foe & 1 ? exile(s, o, k, z).map(kto => ({ ...a, kto })) : [a];
    });
  }
  return out;
}

// STEPS[player][type][from][to]: moves a piece needs, ignoring everything in the way.
const STEPS = MOVE.map((T, o) => T.map((M, t) => Array.from({ length: N }, (_, a) => {
  const d = new Uint8Array(N).fill(30), q = [a]; d[a] = 0;
  for (const c of q) for (const e of RULE[o] === 'wrap' && t < 3 && CORNERS.includes(c) ? [...M[c], ...CORNERS] : M[c]) if (d[e] === 30) { d[e] = d[c] + 1; q.push(e); }
  return d;
})));

// HITS[player][type][cell]: the cells a piece attacks, as a bit mask.
const HITS = HIT.map(T => T.map(M => Int32Array.from(M, l => l.reduce((m, c) => m | 1 << c, 0))));

// Estimated turns for player o to win, as seen by player me. Uses only what me can know: face-up cards, their own hand,
// the size of the other hand, and which cards are still out of sight.
const upAt = Array.from({ length: 15 }, () => []), unseen = new Uint8Array(15);
const money = (s, o, me) => o === me ? worth(s.hands[o]) + 7 * s.hands[o][0] + 6 * s.hands[o][JOKER] : 7.3 * count(s.hands[o]);
const NEAR = { best: 0 };
const SLOT = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => ({ board: null, at: Array.from({ length: 15 }, () => []), un: new Uint8Array(15), miss: new Float64Array(15), left: 0, ver: 0})));
// Every answer so far, under a 52-bit id made from everything the answer depends on. A newer one replaces an older one in the same place
const KEYS = new Float64Array(262144), VALS = new Float64Array(262144), BESTS = new Float64Array(262144), ASK = { n: 0, hit: 0 };
const SIG = new Int32Array(80), HITNOW = new Int32Array(80), REACH = [];
function cards(s, o, me, base) {
  const Z = SLOT[me * 2 + (o === me ? 1 : 0)], hand = s.hands[1 - me], kn = o === me ? s.known[me] : 0; let z;
  for (let i = 0; i < 4; i++) { z = Z[i]; if (z.board === s.board && z.up === s.up && z.hand === hand && z.deck === s.deck && z.under === s.under && z.kn === kn && z.base === base) { if (i) { Z[i] = Z[0]; Z[0] = z; } return z; } }
  z = Z[3]; Z[3] = Z[2]; Z[2] = Z[1]; Z[1] = Z[0]; Z[0] = z;
  z.board = s.board; z.up = s.up; z.hand = hand; z.deck = s.deck; z.under = s.under; z.kn = kn; z.base = base;
  const at = z.at, un = z.un; let left = 0; un.fill(0); for (let v = 0; v < 15; v++) at[v].length = 0;
  for (let c = 0; c < N; c++) if (s.board[c]) { if (s.up[c] || kn >> c & 1) at[s.board[c]].push(c); else { un[s.board[c]]++; left++; } }
  for (const v of s.deck) { un[v]++; left++; }
  for (const c in s.under) for (const u of s.under[c]) if (!u.up) { un[u.v]++; left++; }
  for (let v = 1; v < 15; v++) if (hand[v]) { un[v] += hand[v]; left += hand[v]; }
  let a1 = o * 2 + me + 17, a2 = base * 1000 | 0; const mix = x => { a1 = Math.imul(a1 ^ x, 0x9E3779B1); a1 ^= a1 >>> 15; a2 = Math.imul(a2 + x | 0, 0x85EBCA6B); a2 ^= a2 >>> 13; };
  for (let v = 1; v < 15; v++) { mix(at[v].length * 64 + un[v]); for (const c of at[v]) mix(c * 2 + (s.up[c] ? 1 : 0)); } z.h1 = a1; z.h2 = a2;
  for (let v = 1; v <= 13; v++) { const odds = left ? (un[v] + un[JOKER]) / left : 0; z.miss[v] = odds ? Math.min(20, Math.max(base * .7, base * .11 / odds)) : 40; }
  return z;
}
function eta(s, o, me, b) {
  const z = cards(s, o, me, b.miss || 5), upAt = z.at, low = cheap(s, o), king = s.kings[o], cash = money(s, o, me), own1 = s.hands[o], P = s.pieces; let foes = 1 << s.kings[1 - o], len = 0;
  for (let i = 0; i < P.length; i++) { const q = P[i]; if (q.o === o) SIG[len++] = q.t * 32 + q.p; else foes |= 1 << q.p; }
  const M = Math.min(12, len); for (let j = 0; j < M; j++) HITNOW[j] = HITS[o][SIG[j] >> 5][SIG[j] & 31] & foes;
  let a1 = z.h1, a2 = z.h2; const mix = x => { a1 = Math.imul(a1 ^ x, 0x9E3779B1); a1 ^= a1 >>> 15; a2 = Math.imul(a2 + x | 0, 0x85EBCA6B); a2 ^= a2 >>> 13; };
  mix(len * 4096 + king * 64 + low); mix(cash * 10 + .5 | 0); mix(s.need * 2 + (s.plant ? 1 : 0)); for (let j = 0; j < M; j++) { mix(SIG[j]); mix(HITNOW[j]); }
  if (o === me && s.plant) for (let v = 1; v < 15; v++) mix(own1[v]);
  const id = (a2 >>> 0) * 1048576 + (a1 >>> 0 & 1048575) + 1, at = (a1 >>> 14) & 262143; ASK.n++;
  if (KEYS[at] === id) { ASK.hit++; NEAR.best = BESTS[at]; return VALS[at]; }
  for (let j = 0; j < M; j++) REACH[j] = STEPS[o][SIG[j] >> 5][SIG[j] & 31];
  const KD = KDIST[o][king], wild = upAt[JOKER], wn = wild.length; let sum = 0, best = 99;
  for (let v = 1; v <= 13; v++) {
    const own = upAt[v], on = own.length, n = on + wn, miss = z.miss[v];
    let t = 0, used = 0, took = 0, k = 0, fresh = 0;
    if (n) for (; k < s.need && k < n; k++) {
      let bd = 99, bi = 0, bj = -1;
      for (let i = 0; i < n; i++) if (!(used >> i & 1)) {
        const c = i < on ? own[i] : wild[i - on], up = s.up[c], more = up ? 0 : 2;
        for (let j = 0; j < M; j++) if (!(took >> j & 1)) { let d = REACH[j][c] + more; if (d > 1 && HITNOW[j] >> c & 1) d = 1; if (d < bd) { bd = d; bi = i; bj = j; } }
        if (!(took >> 12 & 1)) { const d = KD[c] + (up ? 0 : 1); if (d < bd) { bd = d; bi = i; bj = 12; } }
        const d = KD[c] + (up ? .6 : 1.6); if (d < bd) { bd = d; bi = i; bj = -1; }
      }
      t += bd; used |= 1 << bi; if (bj >= 0) took |= 1 << bj; else fresh++;
    }
    let sow = 0; if (s.plant && o === me) sow = Math.min(s.need - k, own1[v] + own1[JOKER]);
    const buy = fresh + Math.max(0, s.need - k - (len + 1 - (k - fresh)));
    t += (s.need - k - sow) * miss + sow * 1.3 + Math.max(0, buy * low - cash) / 7;
    if (t < best) best = t; sum += Math.exp(-t / 3);
  }
  KEYS[at] = id; BESTS[at] = NEAR.best = best; return VALS[at] = -3 * Math.log(sum + 1e-12);
}

// Bot settings. buy: [swirl, half circle, cube]. deny: how much the other player's progress matters. value: worth of each piece.
// scout: worth of flipping an unknown card. cash: worth of a card in hand. hunt: how much to go after pieces and kings.
const BOTS = {
  mixed:    { label: 'All-rounder', about: 'Buys any piece, races for the set and gets in your way.', buy: [1, 1, 1], deny: .8, value: [.8, 1.4, 2.4], scout: 1.2, cash: .5, hunt: .6 },
  racer:    { label: 'Racer', about: 'Goes straight for the set and ignores what you are doing.', buy: [1, 1, 1], deny: 0, value: [.8, 1.4, 2.4], scout: 1.2, cash: .5, hunt: 0 },
  breaker:  { label: 'Breaker', about: 'Puts most of its effort into breaking up your sets.', buy: [1, 1, 1], deny: 1.6, value: [.8, 1.4, 2.4], scout: .8, cash: .5, hunt: .8 },
  hunter:   { label: 'Hunter', about: 'Goes after your king and pieces above all.', buy: [1, 1, 1], deny: .6, value: [1.2, 2.2, 3.6], scout: .8, cash: .8, hunt: 1.5 },
  scout:    { label: 'Scout', about: 'Flips almost every turn and harvests only when it is short of cards.', buy: [1, 1, 1], deny: .8, value: [.8, 1.4, 2.4], scout: 3, cash: .3, hunt: .6 },
  banker:   { label: 'Banker', about: 'Harvests first to build up money, then buys an army.', buy: [1, 1, 1], deny: .8, value: [1, 2, 3.2], scout: .3, cash: 1.2, hunt: .6 },
  planter:  { label: 'Planter', about: 'Harvests matching cards, plants them together and buys pieces to stand on them.', buy: [1, 1, 1], deny: .8, value: [.8, 1.4, 2.4], scout: .8, cash: .5, hunt: .6, focus: 1.5, sow: 2 },
  // Found by letting bots play thousands of games against each other (sim/learn.js). kind: worth of each piece next to the usual. fear: how hard it avoids losses
  learned:  { label: 'Learned', about: 'Saves up for its strongest piece, blocks you and guards its king.', buy: [1, 1, 1], deny: 1.013, value: [.8, 1.388, 2.4], scout: 0.6802, cash: 1.777, hunt: 0.7324, focus: 0.6358, sow: 0.04211, miss: 4.978, fear: 1.856, kind: [0.4851, 1, 1.1] },
  roots:    { label: 'Swirls only', about: 'Buys only swirl pieces.', buy: [1, 0, 0], deny: .8, value: [.8, 1.4, 2.4], scout: 1.2, cash: .5, hunt: .6 },
  leaves:   { label: 'Half circles only', about: 'Buys only half-circle pieces.', buy: [0, 1, 0], deny: .8, value: [.8, 1.4, 2.4], scout: 1.2, cash: .5, hunt: .6 },
  seeds:    { label: 'Cubes only', about: 'Buys only cube pieces.', buy: [0, 0, 1], deny: .8, value: [.8, 1.4, 2.4], scout: 1.2, cash: .5, hunt: .6 },
};
// What player o could lose if the other player moves next: their hand with the king, a captured piece, or pieces a king can harvest away.
const kin = (s, o, t) => { let n = 0; for (const q of s.pieces) if (q.o === o && q.t === t) n++; return n; };
function risk(s, o, value, me) {
  const king = s.kings[o], foe = s.kings[1 - o]; let worst = 0, hit = 0;
  for (const q of s.pieces) if (q.o !== o) hit |= HITS[1 - o][q.t][q.p];
  if (hit >> king & 1) worst = .8 + count(s.hands[o]) * .9;
  for (const e of s.pieces) if (e.o === o) {
    if (hit >> e.p & 1) worst = Math.max(worst, (RULE[o] === 'save' || RULE[o] === 'back') && e.p !== king && count(s.hands[o]) ? 1 : .3 + value * POWER[o][e.t] * (RULE[o] === 'ohana' ? kin(s, o, e.t) : 1));
    if (KDIST[1 - o][foe][e.p] <= 1 && e.p !== king) worst = Math.max(worst, .7 * value * POWER[o][e.t]);
  }
  if (RULE[1 - o] === 'graze') for (const e of s.pieces) if (e.o === o && s.up[e.p] && ripe(s, e.p) && s.pieces.some(q => q.o !== o && q.p === e.p)) worst = Math.max(worst, .7 * value * POWER[o][e.t]);
  return worst;
}
// Size of player me's biggest matching group, counting face-up cards on the board and cards in hand. Cards in hand count a little less.
function best4(s, me) {
  const h = s.hands[me]; let top = 0; CNT.fill(0); for (let c = 0; c < N; c++) if (s.up[c]) CNT[s.board[c]]++;
  for (let v = 1; v <= 13; v++) { const b = CNT[v] + CNT[JOKER], t = Math.min(s.need, b + .7 * (h[v] + h[JOKER])); if (t > top) top = t; }
  return top;
}
// A hand in average cards: half for the number of cards, half for what they buy.
const wealth = h => .5 * count(h) + .5 * (worth(h) + 10 * h[JOKER] + 7 * h[0]) / 7;
// The best face-up card player o's king could harvest next turn, in average cards.
function lure(s, o) {
  const k = s.kings[o], val = c => s.up[c] && ripe(s, c) ? .5 + (s.board[c] === JOKER ? 10 : s.board[c]) / 14 : 0; let v = val(k);
  for (const c of MOVE[o][3][k]) v = Math.max(v, .9 * val(c));
  if (RULE[o] === 'graze') for (const q of s.pieces) if (q.o === o) v = Math.max(v, val(q.p), ...MOVE[o][q.t][q.p].map(c => .9 * val(c))); return v;
}
// Can the other player capture one of player o's pieces right now?
function loose(s, o) {
  let hit = 0; for (const q of s.pieces) if (q.o !== o) hit |= HITS[1 - o][q.t][q.p];
  for (const q of s.pieces) if (q.o === o && hit >> q.p & 1) return true; return false;
}
// How exposed player o's king is: 1 if it can be captured now, plus the share of nearby cards under attack (below 1).
function danger(s, o) {
  let hit = 0; for (const q of s.pieces) if (q.o !== o) hit |= HITS[1 - o][q.t][q.p];
  const near = MOVE[o][3][s.kings[o]]; let n = 0; for (const c of near) if (hit >> c & 1) n++;
  return (hit >> s.kings[o] & 1) + n / (near.length + 1);
}
// Getting ready for a special rule, 0 to 1: Ginko's best peasant on its way across, Sage's longest unfinished row, Baobab's fullest unfinished square
const bits = x => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
function setup(s, o) {
  const R = RULE[o]; if (R !== 'promo' && R !== 'rooted' && R !== 'square') return 0; let v = 0;
  if (R === 'promo') { for (const q of s.pieces) if (q.o === o && !q.t) v = Math.max(v, (o ? q.p / W | 0 : H - 1 - (q.p / W | 0)) / (H - 1)); return v * v; }
  const m = stand(s, o); if (R === 'rooted') { for (const l of LINES[o]) { const n = bits(m & l); if (n > 3) return 0; v = Math.max(v, n / 4); } return v * v; }
  for (const [c] of SQUARES[o]) { const n = bits(m & c); if (n < 4) v = Math.max(v, n / 4); } return v * v;
}
function evaluate(s, me, b, next) {
  if (s.winner === me) return 1000 - s.turns; if (s.winner === 1 - me) return -1000 + s.turns; if (s.winner === 2) return 0;
  if (s.winner === 3) return 25 * (face(s, s.kings[me]) - face(s, s.kings[1 - me]));
  if (s.duel) {   // the other king still answers if it has a move left in this round
    let f = face(s, s.kings[1 - me]); if (s.duel === 1 && next !== me) { f = 0; for (const c of MOVE[me][3][s.kings[1 - me]]) if (c !== s.kings[me]) f = Math.max(f, face(s, c)); }
    return 25 * (face(s, s.kings[me]) - f);
  }
  const foe = 1 - me; let v = -(b.focus || 1) * eta(s, me, me, b); if (next === me && NEAR.best <= 1) v += 60;
  if (b.deny) { v += b.deny * eta(s, foe, me, b); if (next === foe && NEAR.best <= 1) v -= 60; }
  for (const q of s.pieces) v += (q.o === me ? 1 : -1) * b.scale * POWER[q.o][q.t] * (b.kind ? b.kind[q.t] : 1);
  v += b.cash * (wealth(s.hands[me]) - (b.deny ? count(s.hands[foe]) : 0)) + b.cash * .5 * lure(s, me) + (s.scout || 0) * b.scout;
  if (s.sudden) {   // a king that can be captured next move is as good as lost
    const mine = danger(s, me), theirs = danger(s, foe);
    if (mine >= 1 && next === foe) v -= 400; if (theirs >= 1 && next === me && !s.moved) v += 400;
    v += 6 * (Math.min(theirs, 1) - Math.min(mine, 1)) + 5 * (theirs % 1 - mine % 1);
  }
  if (s.sudden || s.deck.length < 7) {   // have enough pieces out before the deck runs out, and keep them
    const p = out(s, me), q = out(s, foe), near = s.sudden ? 1 : 1 - s.deck.length / 8;
    v += near * (2 * (Math.min(p, 6) - Math.min(q, 6)) - 5 * (Math.max(0, s.low - 1 - p) - Math.max(0, s.low - 1 - q)));
    if (s.sudden && next === foe && p + 1 === s.low && loose(s, me)) v -= 300;
  }
  if (b.small && !s.sudden) { const h = s.hands[me]; v += b.small * Math.min(3, h[1] + h[2] + h[3] + h[4]); }   // low cards pay for special rules and cheap seedlings
  if (b.setup && !s.sudden) v += b.setup * (setup(s, me) - .5 * setup(s, foe));
  if (b.sow && s.plant) v += b.sow * best4(s, me);
  v -= (b.fear || 1) * risk(s, me, b.scale, me) * (next === foe ? .8 : .2); if (b.hunt) v += b.hunt * risk(s, foe, b.scale, me) * (next === foe ? .25 : .9);
  return v;
}
// Best way to finish this turn. With depth 2, also expect the other player's best single move in reply.
function finish(s, me, b, depth, buys) {
  if (s.winner >= 0) return evaluate(s, me, b, me);
  if (s.ask) return Math.min(...actions(s).map(a => finish(apply(s, a), me, b, depth, buys)));
  if (s.extra === 2 && !SECOND) return evaluate(s, me, b, me);
  if (s.turn !== me) {
    let v = evaluate(s, me, b, 1 - me);
    if (depth > 1) for (const a of actions(s, null)) if (a.k === 'm' || a.k === 'a') { const n = apply(s, a), w = evaluate(n, me, b, me); if (w < v) v = w; }
    return v;
  }
  let best = -1e9;
  for (const a of actions(s, buys ? b.buy : null)) { const v = finish(apply(s, a), me, b, depth, a.k === 'b' ? buys - 1 : buys) + (s.moved || a.k !== 'f' ? 0 : .15); if (v > best) best = v; }
  return best;
}
// Wind for bots: score every swap that changes something at a glance, and give the best few a full look.
function gusts(s, b, me) {
  if (RULE[me] !== 'wind' || s.sp || s.duel || s.ask || !lowest(s.hands[me], PRICE[me])) return [];
  const on = 1 << s.kings[0] | 1 << s.kings[1] | s.pieces.reduce((m, q) => m | 1 << q.p, 0), l = [], next = s.moved ? 1 - me : me;
  for (let x = 0; x < N; x++) for (let y = x + 1; y < N; y++) if ((on >> x | on >> y) & 1 || s.up[x] || s.up[y]) { const a = { k: 'x', w: 'wind', a: x, b: y }; l.push([evaluate(apply(s, a), me, b, next), a]); }
  return l.sort((p, q) => q[0] - p[0]).slice(0, 4).map(p => p[1]);
}
// seen (optional): how often each position has come up at the end of a turn, so bots try not to go in circles.
function choose(s, b, depth, r, seen) {
  SECOND = s.extra === 2; const me = s.turn, spy = looks(s, me); let best = null, bv = -1e9; if (spy.length) return { k: 'x', w: 'look', c: spy[0] };   // looking is free
  for (const a of actions(s, b.buy).concat(gusts(s, b, me))) {
    const n = apply(s, a); let v = (s.ask ? evaluate(n, me, b, me) : finish(n, me, b, depth, a.k === 'b' ? 1 : 0)) + r() * .1;
    if (a.k === 'f' && !s.moved) v += .15;
    if (seen && (a.k === 'm' || a.k === 'a' || a.k === 'e')) v -= 1.5 * (seen.get(key(n)) || 0);
    if (v > bv) { bv = v; best = a; }
  }
  return best;
}

// The cards player me can't see (face down, in the deck, in the other hand, covered unseen), dealt out again at random. Keeps ponder honest.
function guess(s, me, r) {
  const n = clone(s), foe = 1 - me, hid = [], pool = []; n.under = {}; n.deck = s.deck.slice();
  for (let c = 0; c < N; c++) if (s.board[c] && !s.up[c] && !(s.known[me] >> c & 1)) { hid.push(c); pool.push(s.board[c]); }
  for (const v of s.deck) pool.push(v);
  
  const cov = []; for (const c in s.under) n.under[c] = s.under[c].map(u => { const w = { ...u }; if (!u.up && !(u.k && u.k[me])) { cov.push(w); pool.push(u.v); } return w; });
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
  for (const c of hid) n.board[c] = pool.pop(); for (const w of cov) w.v = pool.pop();
  
  n.deck = pool; return n;
}
// The strongest player: takes its best few choices and plays each one out many times, a few turns ahead, until the time (ms) is up.
let STYLE = []; const setFoe = (...x) => { STYLE = x; BOOK.clear(); }; const AHEAD = 5, clock = () => typeof performance === 'undefined' ? Date.now() : performance.now();
function ponder(s, b, r, seen, ms, tries = 1e9) {
  if (s.duel || s.ask || looks(s, s.turn).length) return choose(s, b, 1, r, seen);
  const end = clock() + ms, late = end + ms / 2, me = s.turn; SECOND = s.extra === 2;
  let l = actions(s, b.buy).concat(gusts(s, b, me)).map(a => { const n = apply(s, a); let v = finish(n, me, b, 1, a.k === 'b' ? 1 : 0); if (a.k === 'f' && !s.moved) v += .15; if (seen && 'mae'.includes(a.k)) v -= 1.5 * (seen.get(key(n)) || 0); return { a, v, t: 0, n: 0 }; }).sort((x, y) => y.v - x.v);
  const top = l[0].v; if (l.length < 2 || top > 500) return l[0].a;
  l = l.filter(x => x.v > top - 8).slice(0, 6); if (l.length < 2) return l[0].a;
  const foe = BOTS.mixed;
  for (let k = 1; k <= tries && clock() < end; k++) {
    const seed = Math.floor(r() * 2 ** 31), w = guess(s, me, r);
    for (const x of l) {
      const q = rng(seed); let g = apply(w, x.a, q), c = 0; const stop = s.turns + AHEAD;
      while (g.winner < 0 && g.turns < stop && c++ < 40 && clock() < late) g = apply(g, choose(g, g.turn === me ? b : foe, 1, q), q);
      if (x.n && clock() >= late) break;   // out of time: leave this one out
      x.t += g.winner === me ? 1 : g.winner === 1 - me ? -1 : g.winner >= 0 ? 0 : .9 * Math.tanh(evaluate(g, me, foe, g.turn) / 14); x.n++;
    }
    if (k % 6 === 0 && l.length > 2) { l.sort((x, y) => y.t / y.n - x.t / x.n); l.pop(); }   // spend the rest of the time on the better ones
  }
  const score = x => (x.n ? x.t / x.n : -1) + .004 * (x.v - top); return l.reduce((p, x) => score(x) > score(p) ? x : p).a;
}

// choose, but a share of the time (slip) the bot makes a random legal choice instead, the way a beginner might.
function play(s, b, depth, r, seen, slip = 0, ms = 0) {
  if (slip && r() < slip) { const l = actions(s, b.buy); return l[Math.floor(r() * l.length)]; }
  return ms ? ponder(s, b, r, seen, ms) : choose(s, b, depth, r, seen);
}


const SHARE = 1; let NODES = 0; const nodes = () => NODES;
// Style settings that can be learned by matchup: see = always weigh up the best turn that uses the tribe's special rule, keep = never buy below this many cards in hand
const special = (g, a, n, me) => { switch (RULE[me]) {
  case 'spit': case 'shift': case 'promo': case 'borrow': case 'back': case 'wind': return a.k === 'x' && a.w !== 'look';
  case 'wrap': return !!a.warp; case 'cycle': return a.as != null; case 'tandem': return a.mate != null; case 'graze': return a.k === 'h' && a.i != null && g.pieces[a.i].p !== g.kings[me];
  case 'spread': return a.k === 'b' && a.at != null && a.at !== g.kings[me]; case 'rooted': case 'square': case 'dance': return n.uses[me] > g.uses[me]; } return false; };
// The w best whole turns for the player to move: [value, actions, end state as far as that player can tell]
function plans(s, b, w, windy, seen) {
  const me = s.turn, see = b.see && windy; let trick = null; const tricks = new Set(), done = [], ids = new Set(); let beam = [[0, [], s]]; const spy = looks(s, me);
  if (spy.length) return [[0, [{ k: 'x', w: 'look', c: spy[0] }], null]];
  for (let step = 0; beam.length && step < 9; step++) {
    const next = [];
    for (const [, l, g] of beam) { const list = actions(g, step > 5 ? null : b.buy); if (windy && RULE[me] === 'wind') list.push(...gusts(g, b, me));
      for (const a of list) {
        const n = apply(g, a); if (b.keep && a.k === 'b' && count(n.hands[me]) < b.keep) continue; const over = n.winner >= 0 || n.turns !== g.turns && !n.ask || n.ask, v = evaluate(n, me, b, 1 - me) + (n.scout > (s.scout || 0) ? .15 : 0) - (over && seen ? 1.5 * (seen.get(key(n)) || 0) : 0);
        if (see && special(g, a, n, me)) { tricks.add(a); if (!trick || v > trick[0]) trick = [v, [...l, a], n, over]; }
        (over ? done : next).push([v, l, a, n]);
      } }
    next.sort((x, y) => y[0] - x[0]); beam = []; const met = new Set();
    for (const [v, l, a, n] of next) { if (beam.length >= w + 1) break; const id = Math.round(v * 1e4) * 1000 + n.pieces.length * 4 + (n.moved ? 2 : 0) + (n.used ? 1 : 0); if (met.has(id)) continue; met.add(id); beam.push([v, [...l, a], n]); }
  }
  done.sort((x, y) => y[0] - x[0]); const out = [];
  for (const [v, l, a, n] of done) { const id = Math.round(v * 1e4); if (ids.has(id)) continue; ids.add(id); out.push([v, [...l, a], n]); if (out.length >= w || v > 500) break; }
  if (see && !(out[0] && out[0][0] > 500)) {
    // Spitfire hits the gardener's column, so also try it after each gardener move, which the search above rarely gets to
    if (RULE[me] === 'spit' && !s.used && !s.sp && !s.moved) for (const a of actions(s, null)) if (a.k === 'm' && a.i < 0) { const n = apply(s, a); if (n.winner < 0 && n.turns === s.turns) for (const x of actions(n, null)) if (x.w === 'spit') { const z = apply(n, x), v = evaluate(z, me, b, 1 - me); tricks.add(x); if (!trick || v > trick[0]) trick = [v, [a, x], z, z.winner >= 0 || z.turns !== s.turns || z.ask]; } }
    if (trick && !out.some(x => x[1].some(a => tricks.has(a)))) { const p = trick[3] ? [[trick[0], [], trick[2]]] : plans(trick[2], { ...b, see: 0 }, 1, false); if (p.length) out.push([p[0][0], [...trick[1], ...p[0][1]], p[0][2]]); }
  }
  return out;
}
// Low and high: instead of three random deals, one future where every card turned up is the lowest it could be, and one where it is the highest,
// never one that makes three matching face-up cards (jokers count) and never a joker, except in mode 'joker' (see wildly). The card trades places with wherever it was hiding, so no card is made up.
let ENDS = 0, EYES = 0, MODE = 'random'; const setMode = x => { MODE = x; };   // ENDS: 1 lowest, 2 highest, 0 as dealt
function turnUp(g, a) {
  const o = g.turn, cells = a.k === 'f' ? [g.kings[o]] : a.k === 'x' && a.w === 'spit' ? a.z.filter(x => !g.up[x]) : a.k === 'x' && a.w === 'look' ? [a.c] : []; if (!cells.length) return g;
  const n = { ...g, board: g.board.slice(), deck: g.deck.slice() }, up = new Uint8Array(15), set = new Set(cells); for (let c = 0; c < N; c++) if (n.up[c]) up[n.board[c]]++;
  for (const c of cells) {
    if (n.known[EYES] >> c & 1) { up[n.board[c]]++; continue; }   // this one it has really seen
    let best = 0, at = -1; const wildly = MODE === 'joker' && ENDS === 2 && !n.joked && n.deck.length < 7;   // near the end of the deck, a joker nobody has seen may be the high card, once in a future
    const fits = v => v === JOKER ? wildly : v && best !== JOKER && up[v] + 1 + up[JOKER] < n.need && (!best || (ENDS === 1 ? v < best : v > best));
    for (let x = 0; x < N; x++) if (n.board[x] && !n.up[x] && !(n.known[EYES] >> x & 1) && (x === c || !set.has(x) || cells.indexOf(x) > cells.indexOf(c)) && fits(n.board[x])) { best = n.board[x]; at = x; }
    n.deck.forEach((v, i) => { if (fits(v)) { best = v; at = N + i; } });
    if (at >= 0 && at !== c) { const was = n.board[c]; n.board[c] = best; if (at < N) n.board[at] = was; else n.deck[at - N] = was; }
    if (n.board[c] === JOKER && wildly) n.joked = 1; up[n.board[c]]++;
  }
  return n;
}
// Carry out a planned turn with the guessed cards. If something turned out differently, finish the turn with the best single steps.
function carry(g, l, b, q) {
  const me = g.turn, t0 = g.turns; for (const a of l) { if (g.winner >= 0 || g.turns !== t0) return g;
    if (a.i >= 0 && !(g.pieces[a.i] && g.pieces[a.i].o === me) || a.j >= 0 && !(g.pieces[a.j] && g.pieces[a.j].o !== me)) break; if (ENDS) g = turnUp(g, a); g = apply(g, a, q); }
  for (let c = 0; c < 12 && g.winner < 0 && (g.turns === t0 || g.ask); c++) { const p = plans(g, b, 1, false); if (!p.length) break; if (ENDS) g = turnUp(g, p[0][1][0]); g = apply(g, p[0][1][0], q); }
  return g;
}
// Turns already worked out in this game, by either player, in any guess or earlier decision. The id holds only what the player to move can tell,
// plus how many of each card are out of sight, so nothing leaks between players.
const BOOK = new Map(), TALLY = { hit: 0, miss: 0 }; const forget = () => BOOK.clear(), tally = () => TALLY, UN = new Uint8Array(15);
function sight(s, w, windy) {
  const me = s.turn; UN.fill(0); let t = me * 8 + (s.moved ? 4 : 0) + (s.used ? 2 : 0) + (windy ? 1 : 0) + ',' + w + ',' + s.extra + s.sp + s.looked + s.sudden + s.saved + s.mined + s.did + ',' + s.duel + ',' + s.ask + ',' + s.dance + ',' + s.credit + ',' + s.plan + ',' + (s.warps || '') + ',' + s.deck.length + ',' + s.kings + ',' + s.known[me] + ',' + (s.lost ? s.lost.join('/') : '') + ';';
  for (let c = 0; c < N; c++) { const v = s.board[c]; if (!v) t += '-'; else if (s.up[c]) t += String.fromCharCode(64 + v); else { UN[v]++; t += s.known[me] >> c & 1 ? String.fromCharCode(96 + v) : '?'; } }
  for (const v of s.deck) UN[v]++; for (const c in s.under) { t += ';' + c; for (const u of s.under[c]) { if (!u.up) UN[u.v]++; t += u.up ? 'u' + u.v : u.k && u.k[me] ? 'k' + u.v : 'x'; } }
  t += ';' + s.hands[0] + ';' + s.hands[1] + ';' + UN + ';'; for (const q of s.pieces) t += String.fromCharCode(40 + (q.o * 3 + q.t) * 32 + q.p); return t;
}
function known(s, b, w, windy) {
  const id = sight(s, w, windy); let l = BOOK.get(id); if (l) { TALLY.hit++; return l; } TALLY.miss++; l = plans(s, b, w, windy).map(p => [p[0], p[1]]); if (BOOK.size > 60000) BOOK.clear(); BOOK.set(id, l); return l;
}
const leaf = (g, me) => g.winner === me ? 1 : g.winner === 1 - me ? -1 : g.winner >= 0 ? 0 : .9 * Math.tanh(evaluate(g, me, BOTS.mixed, g.turn) / 14);
function look(g, me, stop, lo, hi, w, q, deep) {
  NODES++; if (g.winner >= 0 || g.turns >= stop) return leaf(g, me); const o = g.turn, b = STYLE[o]; let best = o === me ? -2 : 2;
  for (const [, l] of (SHARE ? known : plans)(g, b, w, deep < 2)) { const v = look(carry(g, l, b, q), me, stop, lo, hi, w, q, deep + 1);
    if (o === me) { if (v > best) best = v; if (best > lo) lo = best; } else { if (v < best) best = v; if (best < hi) hi = best; } if (lo >= hi) break; }
  return best;
}
function tree(s, seen, r, guesses, w = 3, depth = 5) {
  LAST = null; SCORES = null; const me = s.turn, b = STYLE[me]; if (s.duel || s.ask || s.extra === 2 && false) return choose(s, b, 1, r, seen);
  const l = plans(s, b, w, true, seen); LAST = l.map(x => x[1]); if (l.length < 2 || l[0][0] > 500 && l[0][2].winner === me) return l[0][1][0]; if (l.every(x => x[1][0] === l[0][1][0])) return l[0][1][0];
  const t = l.map(() => 0), stop = s.turns + depth;
  for (let k = 0; k < guesses; k++) { const seed = Math.floor(r() * 2 ** 31), W = guess(s, me, r); ENDS = MODE === 'random' ? 0 : 1 + k % 2; EYES = me; l.forEach((x, i) => { const q = rng(seed); t[i] += look(carry(W, x[1], b, q), me, stop, -2, 2, w, q, 1); }); }
  let bi = 0, bv = -9; l.forEach((x, i) => { let v = t[i] / guesses; if (seen && x[2] && (seen.get(key(x[2])) || 0) > 1) v = Math.min(v, 0); v += .004 * (x[0] - l[0][0]); if (v > bv) { bv = v; bi = i; } });
  LAST = [l[bi][1]]; SCORES = l.map((x, i) => [x[1], t[i] / guesses, i === bi]); return l[bi][1][0];
}
// Like tree, but gives every step up to the next surprise (a flip, harvest or look), so a settled turn isn't thought through again at each step
let LAST = null, SCORES = null; const scores = () => SCORES;
function steps(s, seen, r, guesses, w, depth) {
  const a = tree(s, seen, r, guesses, w, depth); if (RULE[1 - s.turn] === 'save') return [a];   // Preserve may bring a captured seedling back or not, so look again after every step
  const l = LAST && LAST.find(x => x[0] === a) || [a], i = l.findIndex(x => x.k === 'f' || x.k === 'h' || x.k === 'x' && x.w !== 'shift' && x.w !== 'promo' && x.w !== 'borrow' && x.w !== 'back'); return i < 0 ? l : l.slice(0, i + 1);
}
// Same position, same player to move. Seen three times at the start of a turn, the game is a draw.
const key = s => (s.turn ^ (s.moved ? 1 : 0)) + '|' + s.board.join() + '|' + s.up.join() + '|' + JSON.stringify(s.under) + '|' + s.kings + '|' + s.hands[0].join() + '|' + s.hands[1].join() + '|' + s.pieces.map(q => (q.o * 3 + q.t) * 30 + q.p).sort((a, b) => a - b);

// Play one full game between two bots and report what happened.
function playGame(seed, bots, opt, depth, limit = 160) {
  const r = rng(seed), pick = rng(seed ^ 0x9E3779B9); let s = newGame(r, opt), loop = false;
  const st = { buys: [[0, 0, 0], [0, 0, 0]], hits: [0, 0], kinghits: [0, 0], smashed: [0, 0], harvests: [0, 0], flips: [0, 0], plants: [0, 0], sown: [0, 0], jumps: [0, 0], passes: [0, 0] };
  const seen = new Map([[key(s), 1]]);
  while (s.winner < 0 && s.turns < limit) {
    const o = s.turn, a = choose(s, bots[o], depth, pick, seen);
    if (a.k === 'h' || a.k === 'f' || a.k === 'p') { if (a.k !== 'p') st[a.k === 'h' ? 'harvests' : 'flips'][o]++; st.smashed[o] += s.pieces.filter(q => q.o !== o && q.p === s.kings[o]).length; }
    if (a.k === 'a') st[a.j < 0 ? 'kinghits' : 'hits'][o]++; if (a.k === 'p') st.plants[o]++; if (a.k === 'b') st.buys[o][a.t]++;
    if (a.k === 'm' && a.i < 0 && KDIST[o][s.kings[o]][a.to] > 1) st.jumps[o]++; if (a.k === 'e' && !s.moved) st.passes[o]++;
    s = apply(s, a, r); if (s.winner === o && a.k === 'p') st.sown[o] = 1; if (a.k === 'h' && s.sudden && (s.winner >= 0 || s.duel)) st.instant = true;   // won by planting
    if (s.turn !== o && s.winner < 0 && !s.duel && !s.ask && a.k !== 'k') { const id = key(s), t = (seen.get(id) || 0) + 1; seen.set(id, t); if (t === 3) { loop = true; break; } }
  }
  return { ...st, winner: s.winner < 0 ? 2 : s.winner, timeout: s.winner < 0 && !loop, loop, end: s, over: s.sudden, slain: !!s.slain, spent: !!s.spent, high: !!s.high, turns: s.turns };
}

for (const b of Object.values(BOTS)) b.scale = b.value[1] / 1.4;
const api = { setFoe, scores, ends: (e, p) => { ENDS = e; EYES = p; }, setMode, turnUp, forget, tally, tree, steps, nodes, plans, saves, price, W, H, N, JOKER, KING, TRIBE, RANK, MOVE, HIT, DIST, CORNERS, BOTS, rng, newGame, apply, actions, payments, jokerPay, canHarvest, canFlip, canPlant, left, LIMIT, hasRoom, holdsSet, matching, rowOf, lowest, NEXT, PAIR, out, worth, count, paysFor, eta, evaluate, key, choose, ponder, guess, play, playGame };
return api;
}
// On its own the engine is Basil against Basil with no special rule, which is what the older checks and play style tests use.
const PLAIN = { name: 'Basil', pieces: TRIBES.Basil.pieces }, main = { ...build(PLAIN, PLAIN), build, TRIBES };
if (typeof module !== 'undefined' && module.exports) module.exports = main; else root.Engine = main;
})(typeof self !== 'undefined' ? self : globalThis);

return module.exports; })();
const S = {"Basil":"breaker","Mint":"breaker","Venus Flytrap":"breaker","Chili":"breaker","Ginko":"banker","Yucca":"breaker","Coffee":"banker","Corkscrew Hazel":"breaker","Rose":"banker","Baobab":"breaker","Willow":"banker","Oolong":"breaker","Thyme":"banker","Sage":"hunter","Sycamore":"learned","Pando":"learned"}, FOCUS = {"Basil":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Chili":{"Basil":0.15,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":0.15,"Mint":0.15,"Oolong":1.5,"Sage":0.15,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Coffee":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Corkscrew Hazel":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Venus Flytrap":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Ginko":{"Basil":0.15,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":0.15,"Mint":0.15,"Oolong":1.5,"Sage":0.15,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":0.15,"Yucca":1.5},"Mint":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Oolong":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Sage":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Thyme":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Baobab":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Sycamore":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Pando":{"Basil":0.15,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":0.15,"Mint":0.15,"Oolong":1.5,"Sage":0.15,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":0.15,"Yucca":1.5},"Willow":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Rose":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5},"Yucca":{"Basil":1.5,"Chili":1.5,"Coffee":1.5,"Corkscrew Hazel":1.5,"Venus Flytrap":1.5,"Ginko":1.5,"Mint":1.5,"Oolong":1.5,"Sage":1.5,"Thyme":1.5,"Baobab":1.5,"Sycamore":1.5,"Pando":1.5,"Willow":1.5,"Rose":1.5,"Yucca":1.5}}, WAYS = {"Basil":{"Basil":0,"Chili":0,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":1,"Mint":1,"Oolong":1,"Sage":1,"Thyme":1,"Baobab":1,"Sycamore":0,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Chili":{"Basil":2,"Chili":2,"Coffee":2,"Corkscrew Hazel":2,"Venus Flytrap":2,"Ginko":2,"Mint":2,"Oolong":1,"Sage":2,"Thyme":2,"Baobab":1,"Sycamore":2,"Pando":2,"Willow":2,"Rose":2,"Yucca":2},"Coffee":{"Basil":2,"Chili":2,"Coffee":2,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":2,"Mint":2,"Oolong":1,"Sage":2,"Thyme":2,"Baobab":1,"Sycamore":2,"Pando":2,"Willow":1,"Rose":2,"Yucca":2},"Corkscrew Hazel":{"Basil":1,"Chili":1,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":1,"Mint":1,"Oolong":1,"Sage":1,"Thyme":1,"Baobab":1,"Sycamore":1,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Venus Flytrap":{"Basil":1,"Chili":1,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":1,"Mint":1,"Oolong":1,"Sage":1,"Thyme":1,"Baobab":1,"Sycamore":1,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Ginko":{"Basil":1,"Chili":1,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":1,"Mint":1,"Oolong":1,"Sage":1,"Thyme":1,"Baobab":1,"Sycamore":1,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Mint":{"Basil":0,"Chili":1,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":1,"Mint":1,"Oolong":1,"Sage":1,"Thyme":1,"Baobab":1,"Sycamore":0,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Oolong":{"Basil":2,"Chili":2,"Coffee":2,"Corkscrew Hazel":2,"Venus Flytrap":2,"Ginko":2,"Mint":2,"Oolong":1,"Sage":2,"Thyme":2,"Baobab":1,"Sycamore":2,"Pando":2,"Willow":2,"Rose":2,"Yucca":2},"Sage":{"Basil":1,"Chili":1,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":1,"Mint":1,"Oolong":1,"Sage":1,"Thyme":1,"Baobab":1,"Sycamore":0,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Thyme":{"Basil":2,"Chili":2,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":2,"Mint":2,"Oolong":1,"Sage":2,"Thyme":1,"Baobab":1,"Sycamore":2,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Baobab":{"Basil":1,"Chili":1,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":1,"Mint":1,"Oolong":1,"Sage":1,"Thyme":1,"Baobab":1,"Sycamore":1,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Sycamore":{"Basil":1,"Chili":1,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":1,"Mint":1,"Oolong":1,"Sage":1,"Thyme":1,"Baobab":1,"Sycamore":1,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Pando":{"Basil":0,"Chili":0,"Coffee":0,"Corkscrew Hazel":0,"Venus Flytrap":0,"Ginko":0,"Mint":0,"Oolong":0,"Sage":0,"Thyme":0,"Baobab":0,"Sycamore":0,"Pando":0,"Willow":0,"Rose":0,"Yucca":0},"Willow":{"Basil":2,"Chili":2,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":2,"Mint":2,"Oolong":1,"Sage":2,"Thyme":1,"Baobab":1,"Sycamore":2,"Pando":2,"Willow":1,"Rose":1,"Yucca":2},"Rose":{"Basil":1,"Chili":1,"Coffee":1,"Corkscrew Hazel":1,"Venus Flytrap":1,"Ginko":1,"Mint":1,"Oolong":1,"Sage":1,"Thyme":1,"Baobab":1,"Sycamore":0,"Pando":1,"Willow":1,"Rose":1,"Yucca":1},"Yucca":{"Basil":2,"Chili":2,"Coffee":2,"Corkscrew Hazel":2,"Venus Flytrap":2,"Ginko":2,"Mint":2,"Oolong":2,"Sage":2,"Thyme":2,"Baobab":2,"Sycamore":2,"Pando":2,"Willow":2,"Rose":2,"Yucca":2}}, SCORE = {"Basil":{"Basil":[1,0,0,2,0,1],"Chili":[1,0,0,2,0,2],"Coffee":[0,2,1,2,0,0],"Corkscrew Hazel":[0,0,2,2,0,2],"Venus Flytrap":[0,1,1,2,0,2],"Ginko":[1,0,0,2,0,2],"Mint":[1,0,0,2,0,2],"Oolong":[0,0,1,2,0,1],"Sage":[1,0,0,2,0,2],"Thyme":[1,0,2,2,0,2],"Baobab":[0,0,2,2,0,2],"Sycamore":[1,0,2,2,0,1],"Pando":[1,0,2,2,0,2],"Willow":[1,0,2,2,0,2],"Rose":[0,0,2,2,0,1],"Yucca":[1,0,2,2,0,2]},"Chili":{"Basil":[2,2,0,2,2,2],"Chili":[1,2,0,2,2,2],"Coffee":[1,2,1,2,2,2],"Corkscrew Hazel":[1,2,2,2,2,2],"Venus Flytrap":[1,1,1,2,0,2],"Ginko":[2,2,0,2,1,2],"Mint":[2,2,0,2,1,2],"Oolong":[1,2,1,2,2,2],"Sage":[2,2,0,2,2,2],"Thyme":[1,2,2,1,2,2],"Baobab":[1,2,0,2,2,2],"Sycamore":[1,1,1,2,1,2],"Pando":[2,2,1,2,1,2],"Willow":[2,2,0,1,2,2],"Rose":[2,2,1,2,2,2],"Yucca":[2,2,2,2,2,2]},"Coffee":{"Basil":[2,2,0,2,2,2],"Chili":[1,2,0,2,2,2],"Coffee":[1,2,0,2,2,2],"Corkscrew Hazel":[1,2,0,2,2,2],"Venus Flytrap":[1,2,0,2,2,2],"Ginko":[2,2,0,2,2,2],"Mint":[2,2,0,2,2,2],"Oolong":[1,2,0,2,2,2],"Sage":[2,2,0,2,2,2],"Thyme":[1,2,0,2,2,2],"Baobab":[1,2,0,2,2,2],"Sycamore":[1,0,0,2,2,2],"Pando":[1,2,0,2,2,2],"Willow":[2,2,0,2,2,2],"Rose":[1,2,0,2,2,2],"Yucca":[2,2,0,2,2,2]},"Corkscrew Hazel":{"Basil":[2,1,1,2,2,1],"Chili":[1,1,1,2,2,1],"Coffee":[1,2,1,2,2,1],"Corkscrew Hazel":[1,1,1,2,2,1],"Venus Flytrap":[1,1,1,2,2,1],"Ginko":[2,1,1,2,2,1],"Mint":[2,2,0,2,2,1],"Oolong":[1,1,1,2,2,1],"Sage":[2,1,1,2,2,1],"Thyme":[1,1,1,2,2,1],"Baobab":[1,1,1,2,2,1],"Sycamore":[1,1,1,2,2,1],"Pando":[2,1,1,2,2,1],"Willow":[2,0,1,2,2,1],"Rose":[1,1,1,2,2,1],"Yucca":[2,1,1,2,2,1]},"Venus Flytrap":{"Basil":[2,2,2,2,2,1],"Chili":[0,2,2,2,1,2],"Coffee":[0,2,2,2,2,1],"Corkscrew Hazel":[0,0,2,2,2,2],"Venus Flytrap":[0,1,2,2,1,2],"Ginko":[0,0,2,2,1,2],"Mint":[2,2,0,2,1,1],"Oolong":[0,0,2,2,1,1],"Sage":[2,2,2,2,2,1],"Thyme":[0,0,2,2,2,1],"Baobab":[0,2,2,2,2,2],"Sycamore":[0,0,2,2,1,1],"Pando":[0,0,2,2,1,1],"Willow":[0,0,2,2,2,2],"Rose":[0,0,2,2,2,1],"Yucca":[0,2,2,2,2,1]},"Ginko":{"Basil":[1,0,1,2,2,2],"Chili":[1,0,1,2,1,2],"Coffee":[1,0,1,2,2,2],"Corkscrew Hazel":[1,0,1,2,1,2],"Venus Flytrap":[1,0,1,2,1,2],"Ginko":[1,0,1,2,1,2],"Mint":[1,0,1,2,1,2],"Oolong":[1,0,1,2,1,2],"Sage":[1,0,1,2,1,2],"Thyme":[1,0,1,2,2,2],"Baobab":[1,0,1,2,2,2],"Sycamore":[1,0,1,2,1,2],"Pando":[1,0,1,2,1,2],"Willow":[1,0,1,2,2,2],"Rose":[1,0,1,2,2,2],"Yucca":[1,0,1,2,2,2]},"Mint":{"Basil":[2,1,1,2,1,2],"Chili":[1,1,1,2,1,2],"Coffee":[0,1,1,2,1,2],"Corkscrew Hazel":[1,1,1,2,1,2],"Venus Flytrap":[1,1,1,2,1,2],"Ginko":[2,1,1,2,1,2],"Mint":[2,1,1,2,1,2],"Oolong":[1,1,1,2,1,2],"Sage":[2,1,1,2,1,2],"Thyme":[1,1,1,1,1,2],"Baobab":[1,1,1,2,1,2],"Sycamore":[1,1,1,1,1,2],"Pando":[1,1,1,2,1,2],"Willow":[2,1,1,1,1,2],"Rose":[1,1,1,2,1,2],"Yucca":[1,1,1,2,1,2]},"Oolong":{"Basil":[1,2,0,2,2,1],"Chili":[0,2,1,2,1,1],"Coffee":[0,2,1,2,2,1],"Corkscrew Hazel":[0,0,1,2,2,2],"Venus Flytrap":[0,1,1,2,0,1],"Ginko":[1,0,0,2,1,1],"Mint":[2,0,0,2,1,1],"Oolong":[0,0,1,2,1,1],"Sage":[2,2,0,2,0,1],"Thyme":[1,0,1,2,2,1],"Baobab":[0,2,1,2,2,1],"Sycamore":[1,0,1,2,1,1],"Pando":[1,0,1,2,1,1],"Willow":[2,0,0,2,2,1],"Rose":[0,0,1,2,2,1],"Yucca":[0,0,1,2,0,1]},"Sage":{"Basil":[1,2,1,2,2,2],"Chili":[1,2,1,2,2,2],"Coffee":[1,2,1,2,2,2],"Corkscrew Hazel":[1,2,1,2,2,2],"Venus Flytrap":[1,2,1,2,0,2],"Ginko":[1,2,1,2,1,2],"Mint":[1,2,1,2,1,2],"Oolong":[1,2,1,2,2,2],"Sage":[1,2,1,2,2,2],"Thyme":[1,2,1,2,2,2],"Baobab":[1,2,1,2,2,2],"Sycamore":[1,2,1,2,1,2],"Pando":[1,2,1,2,1,2],"Willow":[1,2,1,2,2,2],"Rose":[1,2,1,2,2,2],"Yucca":[1,2,1,2,2,2]},"Thyme":{"Basil":[2,2,0,2,2,1],"Chili":[1,2,0,2,2,2],"Coffee":[0,2,0,2,2,1],"Corkscrew Hazel":[0,2,1,2,2,2],"Venus Flytrap":[0,2,1,2,2,2],"Ginko":[2,2,0,2,2,2],"Mint":[2,2,0,2,2,2],"Oolong":[1,2,1,2,2,1],"Sage":[2,2,0,2,2,2],"Thyme":[1,2,1,2,2,1],"Baobab":[0,2,0,2,2,2],"Sycamore":[1,2,0,2,2,1],"Pando":[1,2,0,2,2,2],"Willow":[2,2,0,2,2,2],"Rose":[0,2,0,2,2,1],"Yucca":[2,2,0,2,2,1]},"Baobab":{"Basil":[2,2,1,2,2,1],"Chili":[1,2,1,2,2,2],"Coffee":[0,2,1,1,2,1],"Corkscrew Hazel":[0,2,1,2,2,2],"Venus Flytrap":[0,1,1,1,1,2],"Ginko":[2,2,1,2,1,2],"Mint":[2,2,0,2,1,2],"Oolong":[0,2,1,1,2,1],"Sage":[2,2,1,1,2,2],"Thyme":[1,2,1,1,2,1],"Baobab":[0,2,1,1,2,2],"Sycamore":[1,1,1,1,1,1],"Pando":[2,2,1,2,1,2],"Willow":[2,2,1,1,2,2],"Rose":[0,2,1,2,2,1],"Yucca":[2,2,1,1,2,1]},"Sycamore":{"Basil":[2,2,1,2,2,1],"Chili":[1,2,1,2,2,2],"Coffee":[0,2,1,2,2,2],"Corkscrew Hazel":[1,2,2,2,2,2],"Venus Flytrap":[0,2,1,2,0,2],"Ginko":[2,2,1,2,0,2],"Mint":[2,2,0,2,2,2],"Oolong":[1,2,1,2,2,2],"Sage":[2,2,1,2,2,2],"Thyme":[1,2,2,2,2,2],"Baobab":[1,2,2,2,2,2],"Sycamore":[2,2,2,2,0,2],"Pando":[2,2,2,2,2,2],"Willow":[2,2,2,2,2,2],"Rose":[2,2,2,2,2,1],"Yucca":[2,2,2,2,2,2]},"Pando":{"Basil":[1,2,2,2,2,2],"Chili":[1,2,2,2,2,2],"Coffee":[0,2,2,2,2,2],"Corkscrew Hazel":[1,2,2,2,2,2],"Venus Flytrap":[1,1,2,2,2,2],"Ginko":[1,2,2,2,2,2],"Mint":[1,2,2,2,2,2],"Oolong":[1,2,2,2,2,2],"Sage":[1,2,2,2,2,2],"Thyme":[1,2,2,1,2,2],"Baobab":[1,2,2,2,2,2],"Sycamore":[1,1,2,2,2,2],"Pando":[1,2,2,2,2,2],"Willow":[1,2,2,1,2,2],"Rose":[1,2,2,2,2,2],"Yucca":[1,2,2,2,2,2]},"Willow":{"Basil":[1,2,0,2,1,1],"Chili":[1,2,0,2,1,1],"Coffee":[0,2,1,2,2,1],"Corkscrew Hazel":[1,2,1,2,1,2],"Venus Flytrap":[1,1,1,2,1,1],"Ginko":[1,2,0,2,1,1],"Mint":[1,2,0,2,1,1],"Oolong":[1,2,1,2,1,1],"Sage":[1,2,0,2,1,1],"Thyme":[1,1,1,2,2,1],"Baobab":[1,2,0,2,2,1],"Sycamore":[1,1,1,2,1,1],"Pando":[1,2,1,2,1,1],"Willow":[1,0,0,2,2,1],"Rose":[1,2,0,2,1,1],"Yucca":[1,2,1,2,1,1]},"Rose":{"Basil":[2,2,0,1,2,2],"Chili":[1,2,1,1,2,2],"Coffee":[1,2,1,1,2,2],"Corkscrew Hazel":[1,2,1,1,2,2],"Venus Flytrap":[1,2,1,1,2,2],"Ginko":[2,2,1,1,1,2],"Mint":[2,2,0,2,1,2],"Oolong":[1,2,1,1,2,2],"Sage":[2,2,1,1,2,2],"Thyme":[1,2,1,1,2,2],"Baobab":[1,2,1,1,2,2],"Sycamore":[1,2,1,1,1,2],"Pando":[2,2,1,1,1,2],"Willow":[2,2,1,1,2,2],"Rose":[2,2,1,1,2,2],"Yucca":[2,2,1,1,2,2]},"Yucca":{"Basil":[1,2,1,2,2,2],"Chili":[1,2,1,2,1,2],"Coffee":[1,2,1,2,2,2],"Corkscrew Hazel":[1,2,1,2,1,2],"Venus Flytrap":[1,1,1,2,1,2],"Ginko":[1,2,1,2,1,2],"Mint":[1,2,1,2,1,2],"Oolong":[1,2,1,2,1,2],"Sage":[1,2,1,2,0,2],"Thyme":[1,2,1,2,2,2],"Baobab":[1,2,1,2,2,2],"Sycamore":[1,1,1,2,1,2],"Pando":[1,2,1,2,1,2],"Willow":[1,0,1,1,2,2],"Rose":[1,2,1,2,1,2],"Yucca":[1,2,1,2,0,2]}};
const PAYS = { Chili: 2, Coffee: 1, Ginko: 1, Oolong: 1, Thyme: 1, Willow: 1, Yucca: 1 }, MU = [.6, 1, 1.6];
const way = (n, l) => l ? { see: 1, ...(l > 1 ? { keep: l === 2 ? PAYS[n] : PAYS[n] + 2 } : {}) } : {};
const tune = (b, m) => m ? { ...b, deny: (b.deny || 1) * MU[m[0]], hunt: (b.hunt || 0) * MU[m[1]] + (b.hunt ? 0 : [0, 0, .5][m[1]]), scale: b.scale * MU[m[2]], cash: (b.cash || 0) * MU[m[3]], setup: [0, 1.5, 4][m[4] || 0], small: [0, .4, 1][m[5] || 0] } : b;
const style = (E, n, m) => n === m ? E.BOTS[S[n]] : { ...tune(E.BOTS[S[n]], SCORE[n][m]), focus: FOCUS[n][m], ...way(n, WAYS[n][m]) };
const made = {}, same = s => JSON.stringify([s.turn, s.turns, s.moved, s.used, s.kings, s.pieces, s.up, s.hands, s.credit, s.deck.length], (k, v) => v && v.buffer ? [...v] : v);
let rest = [], due = '', depth = 5;
// Plans up to the next surprise, then plays that plan out step by step
function play(pair, s, seen, r = Math.random) {
  const id = pair.join('/'); let E = made[id]; if (!E) { E = made[id] = E0.build(E0.TRIBES[pair[0]], E0.TRIBES[pair[1]]); E.setFoe(style(E, pair[0], pair[1]), style(E, pair[1], pair[0])); E.setMode('joker'); }
  if (!(rest.length && due === id + same(s))) { const t = Date.now(); rest = [...E.steps(s, seen, r, 2, 3, depth)]; if (Date.now() - t > 4000 && depth > 3) depth--; }   // a slow device looks one turn less far ahead
  const a = rest.shift(); due = rest.length ? id + same(E.apply(s, a)) : ''; return a;
}
root.Deep = { play, far: () => depth };
if (typeof module !== 'undefined' && module.exports) module.exports = root.Deep;
})(typeof self !== 'undefined' ? self : globalThis);
