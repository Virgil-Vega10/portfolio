// Miracle Poker: the rules, and the computer players. The page (fun/src/games/miracle-poker.html) draws it.
// A card is {r, s}: r is 2 to 14 (ace), or 0 for a joker. A spot is {c: card, wild} or null.
(root => {
const WORTH = [1, 1, 1, 1.5], POWERS = ['Number', 'Jack', 'Queen', 'King', 'Ace', 'Joker'];
const powerOf = c => c.r === 0 ? 'Joker' : { 11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace' }[c.r] || 'Number';
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const allCards = () => [...'hdsc'].flatMap(s => Array.from({ length: 13 }, (_, i) => ({ r: i + 2, s }))).concat({ r: 0, s: 'j', n: 1 }, { r: 0, s: 'j', n: 2 });

// Who wins a spot: the highest card that matches the suit, or the highest card if none does. -1 for nobody.
// Jokers match any suit but rank lowest. A real card beats a wild one of the same rank. Other ties score nothing.
const matches = (x, pub) => x.wild || x.c.r === 0 || x.c.s === pub.s;
function spotWinner(row, pub) {
  const there = row.map((x, p) => ({ x, p })).filter(e => e.x), same = there.filter(e => matches(e.x, pub)), pool = same.length ? same : there;
  if (!pool.length) return -1;
  const top = Math.max(...pool.map(e => e.x.c.r)), best = pool.filter(e => e.x.c.r === top);
  if (best.length === 1) return best[0].p;
  const real = best.filter(e => !e.x.wild && e.x.c.r > 0);
  return same.length && real.length === 1 ? real[0].p : -1;
}
function score(players, pub) {
  const winners = WORTH.map((_, i) => spotWinner(players.map(p => p.folded ? null : p.spots[i]), pub[i]));
  return { winners, points: players.map((_, p) => winners.reduce((t, w, i) => t + (w === p ? WORTH[i] : 0), 0)) };
}

// One hand. Each player has an agent that answers questions. on(event, data) tells the page what happened, and can wait.
// table: {names, chips, dealer}. Betting is no limit.
async function playHand(table, agents, on, { small = 5, big = 10, deck, peek } = {}) {
  const n = agents.length, left = k => (k + n) % n;
  const g = { n, dealer: table.dealer, deck: deck || shuffle(allCards()), discard: [], pub: [], stage: 'deal', turn: -1, high: 0, out: [], // out: played power cards and jokers on cards
    pl: table.chips.map((chips, i) => ({ name: table.names[i], chips, bet: 0, put: 0, folded: chips <= 0, sat: chips > 0, hole: [], spots: [null, null, null, null], held: [], did: '' })) };
  peek?.(g); // the page draws from this
  g.seen = []; // cards that everyone saw
  const live = () => g.pl.map((p, i) => i).filter(i => !g.pl[i].folded), pot = () => g.pl.reduce((t, p) => t + p.put, 0);
  const draw = () => { if (!g.deck.length) { g.deck = shuffle(g.discard); g.discard = []; } return g.deck.pop(); };
  const after = (from, test) => { for (let k = 1; k <= n; k++) if (test(left(from + k))) return left(from + k); return -1; };
  const view = i => ({ me: i, g, p: g.pl[i], k: live().length - 1, pot: pot() });
  const pay = (i, amount) => { const p = g.pl[i]; amount = Math.min(amount, p.chips); p.chips -= amount; p.bet += amount; p.put += amount; return amount; };
  const fold = (i, did = 'Fold') => { const p = g.pl[i]; p.folded = true; p.did = did; g.discard.push(...p.hole, ...p.spots.filter(Boolean).map(x => x.c), ...p.held.map(h => h.c)); p.hole = []; p.spots = [null, null, null, null]; p.held = []; };
  g.pot = pot;

  async function betting(first, blind) {
    if (!blind) { g.pl.forEach(p => { p.bet = 0; if (!p.folded) p.did = p.chips ? '' : 'All in'; }); g.high = 0; }
    let least = big, raises = 0, i = left(first - 1);
    const todo = new Set(live().filter(k => g.pl[k].chips > 0));
    while (todo.size && live().length > 1) {
      i = after(i, k => todo.has(k)); const p = g.pl[i], need = Math.min(g.high - p.bet, p.chips);
      if (need <= 0 && live().filter(k => g.pl[k].chips > 0).length < 2) break; // nobody left to bet against
      g.turn = i; await on('turn', { i });
      const canRaise = raises < 4 && p.chips > need && live().some(k => k !== i && g.pl[k].chips > 0);
      const a = await agents[i].bet({ ...view(i), need, canRaise, high: g.high, min: Math.min(g.high + least, p.bet + p.chips), max: p.bet + p.chips, raises });
      todo.delete(i);
      if (a.fold && need > 0) { fold(i); await on('fold', { i }); continue; }
      const to = a.to && canRaise ? Math.min(p.bet + p.chips, Math.max(a.to, g.high + least)) : 0;
      if (to > g.high) {
        const opens = g.high === 0; pay(i, to - p.bet); raises++; least = Math.max(least, to - g.high); g.high = to;
        p.did = p.chips ? `${opens ? 'Bet' : 'Raise to'} ${to}` : `All in, ${to}`;
        for (const k of live()) if (k !== i && g.pl[k].chips > 0) todo.add(k);
        await on('raise', { i, to, opens });
      } else if (need > 0) { pay(i, need); p.did = p.chips ? `Call ${need}` : 'All in'; await on('call', { i, need }); }
      else { p.did = 'Check'; await on('check', { i }); }
    }
    g.turn = -1;
  }
  const flipPublic = async count => {
    for (let k = 0; k < count; k++) { let c = draw(); while (c.r === 0) { g.deck.splice(Math.floor(Math.random() * (g.deck.length + 1)), 0, c); c = draw(); } g.pub.push(c); g.seen.push(c); }
    await on('public', { count });
  };

  // The card in a place: {z: 'spots' or 'held', i}. A held card that changes goes face down.
  const read = (p, at) => at.z === 'spots' ? p.spots[at.i] : p.held[at.i];
  const write = (p, at, x) => { if (at.z === 'spots') p.spots[at.i] = x && { c: x.c, wild: !!x.wild }; else p.held[at.i] = { c: x.c }; };
  const places = p => [...p.spots.flatMap((x, i) => x ? [{ z: 'spots', i }] : []), ...p.held.map((_, i) => ({ z: 'held', i }))];
  const replace = (p, at, c) => { g.discard.push(read(p, at).c); write(p, at, { c }); };
  async function use(i, power) {
    const p = g.pl[i], agent = agents[i], options = places(p), v = () => ({ ...view(i), options }); let changed = [];
    if (power === 'Joker') { const spots = p.spots.flatMap((x, k) => x ? [{ z: 'spots', i: k }] : []); if (spots.length) { const at = await agent.target(power, { ...view(i), options: spots }); p.spots[at.i].wild = true; changed = [at]; } }
    else if (power === 'Number') { if (options.length) { const at = await agent.target(power, v()), c = draw(); if (c) { replace(p, at, c); changed = [at]; } } }
    else if (power === 'Queen') { if (options.length > 1) { const [a, b] = await agent.swap(v()), x = read(p, a), y = read(p, b); write(p, a, y); write(p, b, x); changed = [a, b]; } }
    else if (power === 'Ace') {
      const all = [...[0, 1, 2, 3].map(k => ({ z: 'spots', i: k })), ...p.held.map((_, k) => ({ z: 'held', i: k }))], before = all.map(at => read(p, at));
      const order = await agent.arrange({ ...v(), all }); // order[k]: the place whose card goes to place k
      all.forEach((at, k) => { if (order[k] !== k) { write(p, at, before[order[k]]); changed.push(at); } });
    } else { // jack or king
      const cards = [draw()]; if (power === 'King') cards.push(draw());
      const got = cards.filter(Boolean), puts = options.length ? await agent.drawn(got, v()) : []; // [{k: which card, at}]
      for (const { k, at } of puts) { replace(p, at, got[k]); changed.push(at); }
      got.forEach((c, k) => { if (!puts.some(x => x.k === k)) g.discard.push(c); });
    }
    await on('used', { i, power, changed });
  }
  async function powers() {
    let i = g.dealer;
    while (live().length > 1) {
      i = after(i, k => !g.pl[k].folded && g.pl[k].held.length); if (i < 0) break;
      const p = g.pl[i]; g.turn = i; p.did = ''; await on('turn', { i });
      const a = await agents[i].power(view(i)), card = p.held.splice(a.i, 1)[0];
      if (!a.claim) { g.discard.push(card.c); p.did = 'Discards'; await on('toss', { i }); continue; }
      const claim = card.open ? powerOf(card.c) : a.claim, honest = claim === powerOf(card.c);
      p.did = `Plays ${claim}`; await on('claim', { i, claim, open: card.open });
      let caller = -1;
      if (!card.open) for (let k = 1; k < n && caller < 0; k++) { const q = left(i + k); if (!g.pl[q].folded && await agents[q].challenge({ ...view(q), who: i, claim })) caller = q; }
      if (caller < 0) { g.out.push(card.c); await use(i, claim); continue; }
      g.pl[caller].did = 'Calls BS'; g.seen.push(card.c);
      await on('call-bs', { i, caller, claim, card: card.c, honest });
      if (!honest) { fold(i, 'Caught'); g.pl[caller].held.push({ c: card.c, open: true }); await on('caught', { i, caller, card: card.c }); continue; }
      g.out.push(card.c);
      const open = [0, 1, 2].filter(k => g.pl[caller].spots[k]);
      if (open.length) { const k = await agents[i].strip({ ...view(i), caller, open }); g.discard.push(g.pl[caller].spots[k].c); g.pl[caller].spots[k] = null; await on('strip', { i, caller, k }); }
      await use(i, claim);
    }
    g.turn = -1;
  }

  // ---- the hand
  const first = after(g.dealer, k => g.pl[k].sat), second = after(first, k => g.pl[k].sat);
  for (const p of g.pl) if (p.sat) for (let k = 0; k < 6; k++) p.hole.push(g.deck.pop());
  pay(first, small); pay(second, big); g.pl[first].did = `Small blind ${small}`; g.pl[second].did = `Big blind ${big}`; g.high = big;
  g.stage = 'bet1'; await on('deal', { first, second });
  await betting(left(second + 1), true);
  if (live().length > 1) {
    g.stage = 'set'; g.pl.forEach(p => { p.bet = 0; }); await flipPublic(2);
    await Promise.all(live().map(async i => {
      const p = g.pl[i], order = await agents[i].place(view(i)), hole = p.hole; // six numbers: four spots, then the two power cards
      p.hole = []; p.spots = order.slice(0, 4).map(k => ({ c: hole[k], wild: false })); p.held = order.slice(4).map(k => ({ c: hole[k] }));
    }));
    await on('placed', {}); await flipPublic(1); await flipPublic(1);
    g.stage = 'bet2'; await on('stage', {}); await betting(left(g.dealer + 1));
  }
  if (live().length > 1) { g.stage = 'power'; g.pl.forEach(p => { p.bet = 0; }); await on('stage', {}); await powers(); }
  if (live().length > 1) { g.stage = 'bet3'; await on('stage', {}); await betting(left(g.dealer + 1)); }

  // ---- the pot. With an all in there can be side pots, each for the players who paid into it.
  const won = Array(n).fill(0), total = pot(); let result = null;
  if (live().length === 1) won[live()[0]] = total;
  else {
    result = score(g.pl, g.pub);
    let from = 0; const levels = [...new Set(live().map(i => g.pl[i].put))].sort((a, b) => a - b);
    levels.forEach((to, k) => {
      const end = k === levels.length - 1 ? Infinity : to, share = g.pl.reduce((t, p) => t + Math.max(0, Math.min(p.put, end) - from), 0);
      const may = live().filter(i => g.pl[i].put >= to), most = Math.max(...may.map(i => result.points[i])), best = may.filter(i => result.points[i] === most);
      best.forEach((i, m) => { won[i] += Math.floor(share / best.length) + (m < share % best.length ? 1 : 0); }); from = to;
    });
  }
  g.pl.forEach((p, i) => { p.chips += won[i]; }); g.stage = 'over'; g.turn = -1; g.won = won; g.result = result;
  await on('over', { won, result, total });
  return g;
}

// ---------- the computer players ----------
const key = c => c.r + c.s + (c.n || '');
// The cards that a player can't account for.
function unseen({ g, p }) {
  const known = new Set([...g.seen, ...p.hole, ...p.spots.filter(Boolean).map(x => x.c), ...p.held.map(h => h.c)].map(key));
  return allCards().filter(c => !known.has(key(c)));
}
// About how likely a card is to win each spot against k players, who have a matching card there with chance m.
function worthTable(v, rest, late) {
  const k = Math.max(1, v.k), bySuit = {}; for (const c of rest) (bySuit[c.s] ??= []).push(c.r);
  const one = (c, wild, s, m) => {
    const suit = bySuit[s] || [], over = suit.filter(r => r > c.r).length / Math.max(1, suit.length);
    if (wild || c.r === 0 || c.s === s) return Math.pow(1 - m * Math.min(1, over * 1.25), k) * (c.r ? 1 : 0.9);
    return Math.pow(1 - m, k) * Math.pow((c.r - 1) / 13, k);
  };
  const memo = {};
  return (c, i, wild) => memo[key(c) + i + !!wild] ??= WORTH[i] * (v.g.pub[i] ? one(c, wild, v.g.pub[i].s, late ? 0.6 : 0.5) : [...'hdsc'].reduce((t, s) => t + one(c, wild, s, 0.4), 0) / 4);
}
const KEEP = { Joker: 0.75, Ace: 0.42, King: 0.4, Queen: 0.3, Jack: 0.2, Number: 0.14 }; // what a power card is worth in the hand
function bestPlacing(hole, worth, keep = 1) {
  const n = hole.length, w = hole.map(c => [0, 1, 2, 3].map(i => worth(c, i))), save = hole.map(c => KEEP[powerOf(c)] * keep); let best = -1, order;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (b !== a) for (let c = 0; c < n; c++) if (c !== a && c !== b) for (let d = 0; d < n; d++) if (d !== a && d !== b && d !== c) {
    let t = w[a][0] + w[b][1] + w[c][2] + w[d][3]; for (let e = 0; e < n; e++) if (e !== a && e !== b && e !== c && e !== d) t += save[e];
    if (t > best) { best = t; order = [a, b, c, d]; }
  }
  return [...order, ...hole.map((_, e) => e).filter(e => !order.includes(e))];
}
// The share of the pot to expect at a showdown, from made-up hands for the others.
function equity(v, rounds = 60) {
  const rest = unseen(v), late = v.g.stage === 'bet3', worth = worthTable({ ...v, k: v.k }, rest, late), others = v.g.pl.filter((p, i) => i !== v.me && !p.folded); let sum = 0;
  for (let t = 0; t < rounds; t++) {
    const deck = shuffle([...rest]), rows = others.map(p => { const size = Math.min(late ? 7 : 6, deck.length), hole = deck.splice(0, size), o = bestPlacing(hole, worth, late ? 0 : 1); return { folded: false, spots: p.spots.map((x, i) => x && hole[o[i]] ? { c: hole[o[i]] } : null) }; });
    const { points } = score([{ folded: false, spots: v.p.spots }, ...rows], v.g.pub), top = Math.max(...points);
    if (points[0] === top) sum += 1 / points.filter(x => x === top).length;
  }
  return sum / rounds;
}
// How good six cards are before anything is shown, as a share of all hands that are worse.
const raw = hole => hole.map(c => c.r === 0 ? 3.4 : c.r === 14 ? 3 : c.r === 13 ? 2.2 : c.r === 12 ? 1.5 : c.r === 11 ? 0.9 : c.r / 25).sort((a, b) => b - a).reduce((t, x, i) => t + x * (i < 5 ? 1 : 0.4), 0);
let scale; const rank = hole => { scale ??= Array.from({ length: 1500 }, () => raw(shuffle(allCards()).slice(0, 6))).sort((a, b) => a - b); const x = raw(hole); return scale.filter(y => y < x).length / scale.length; };

// what each kind of power would add, and how to use it
function plans(v, skip) { // skip: the held card that is being played
  const rest = unseen(v), worth = worthTable(v, rest, true), p = v.p, held = p.held.filter((_, i) => i !== skip);
  const all = [...p.spots.map((x, i) => ({ at: { z: 'spots', i }, x })), ...held.map((h, i) => ({ at: { z: 'held', i }, x: h }))];
  const val = (x, at) => !x ? 0 : at.z === 'spots' ? worth(x.c, at.i, x.wild) : KEEP[powerOf(x.c)] * 0.6, now = all.map(e => val(e.x, e.at)), real = all.map((e, i) => i).filter(i => all[i].x);
  const gainOf = (c, i) => val({ c }, all[i].at) - now[i];
  const out = {};
  let b = { gain: -9 }; for (const i of real) { const gain = rest.reduce((t, c) => t + gainOf(c, i), 0) / rest.length; if (gain > b.gain) b = { gain, at: all[i].at }; } out.Number = b;
  const one = c => Math.max(0, ...real.map(i => gainOf(c, i)));
  out.Jack = { gain: rest.reduce((t, c) => t + one(c), 0) / rest.length };
  out.King = { gain: Array.from({ length: 40 }, () => { const [a, c] = [0, 0].map(() => rest[Math.floor(Math.random() * rest.length)]), x = one(a), y = one(c); return Math.max(x, y) + Math.min(x, y) * 0.6; }).reduce((t, x) => t + x, 0) / 40 };
  b = { gain: -9 }; for (const i of real) for (const j of real) if (i < j) { const gain = val(all[j].x, all[i].at) + val(all[i].x, all[j].at) - now[i] - now[j]; if (gain > b.gain) b = { gain, pair: [all[i].at, all[j].at] }; } out.Queen = b;
  let best = now.reduce((t, x) => t + x, 0), order = all.map((_, i) => i); const start = best;
  (function go(k, used, t, pick) { if (k === all.length) { if (t > best + 1e-9) { best = t; order = [...pick]; } return; } for (let i = 0; i < all.length; i++) if (!used[i] && (all[i].x || all[k].at.z === 'spots')) { used[i] = 1; pick.push(i); go(k + 1, used, t + val(all[i].x, all[k].at), pick); pick.pop(); used[i] = 0; } })(0, [], 0, []);
  out.Ace = { gain: best - start, order };
  b = { gain: -9 }; for (const i of real) if (all[i].at.z === 'spots') { const gain = worth(all[i].x.c, all[i].at.i, true) - now[i]; if (gain > b.gain) b = { gain, at: all[i].at }; } out.Joker = b;
  return { out, gainOf, all, real };
}
// loose: plays more hands. bold: bets more. lies and doubts: how often. memory[player] counts claims across hands.
function bot({ loose = 0, bold = 0.5, lies = 0.12, doubts = 0.04 } = {}, memory = []) {
  const dice = x => Math.random() < x;
  return {
    async bet(v) {
      const { need, canRaise, high, min, max, pot } = v, raiseTo = part => Math.min(max, Math.max(min, Math.round((high + (pot + need) * part) / 5) * 5));
      if (v.g.stage === 'bet1') {
        const q = rank(v.p.hole) + loose, price = need / 10;
        if (need > 0 && q < 0.62 + Math.min(0.3, 0.035 * Math.max(0, price - 1)) + (price > 20 ? 0.08 : 0) && !(need <= 5 && q > 0.35)) return { fold: true };
        return canRaise && q > 0.84 + v.raises * 0.05 && dice(0.45 + bold * 0.5) ? { to: raiseTo(0.8) } : {};
      }
      const e = equity(v) * Math.pow(0.86, v.raises), fair = 1 / (v.k + 1);
      if (canRaise && e > Math.min(0.85, fair * 1.55 + 0.06) && v.raises < 3 && dice(0.55 + bold * 0.45)) return { to: raiseTo(e > 0.8 ? 1 : 0.6) };
      if (canRaise && !v.raises && v.k < 3 && dice(0.1 * bold)) return { to: raiseTo(0.6) }; // a bluff
      if (need > 0 && e < need / (pot + need) + 0.03 - loose * 0.3) return { fold: true };
      return {};
    },
    async place(v) { return bestPlacing(v.p.hole, worthTable(v, unseen(v), false)); },
    async power(v) {
      const choices = v.p.held.map((h, i) => { const { out } = plans(v, i), truth = powerOf(h.c); return { i, h, out, truth, gain: out[truth].gain }; }).sort((a, b) => b.gain - a.gain);
      // Lie with the weakest card, when another power would help a lot more.
      const weak = choices.at(-1), claim = Object.keys(weak.out).filter(k => k !== weak.truth).sort((a, b) => weak.out[b].gain - weak.out[a].gain)[0];
      if (!weak.h.open && weak.out[claim].gain > weak.gain + 0.3 && dice(lies * (v.k === 1 ? 1.3 : 1))) return { i: weak.i, claim };
      const pick = choices[0]; return pick.gain > 0.01 ? { i: pick.i, claim: pick.truth } : { i: weak.i };
    },
    async target(power, v) { return plans(v).out[power].at; },
    async swap(v) { return plans(v).out.Queen.pair; },
    async arrange(v) { return plans(v).out.Ace.order; },
    async drawn(cards, v) {
      const { gainOf, all, real } = plans(v), puts = [], taken = new Set();
      for (const k of cards.map((_, k) => k).sort((a, b) => cards[b].r - cards[a].r)) { const i = real.filter(x => !taken.has(x)).sort((a, b) => gainOf(cards[k], b) - gainOf(cards[k], a))[0]; if (i !== undefined && gainOf(cards[k], i) > 0) { taken.add(i); puts.push({ k, at: all[i].at }); } }
      return puts;
    },
    async challenge(v) {
      const need = { Joker: 0, Ace: 14, King: 13, Queen: 12, Jack: 11 }[v.claim];
      if (need === undefined) return false;
      if (!unseen(v).some(c => c.r === need)) return dice(0.95); // all of them are accounted for
      const m = memory[v.who] || { claims: 0, high: 0, caught: 0 }, high = v.claim === 'Ace' || v.claim === 'Joker', often = (m.high + 1.5) / (m.claims + 6);
      return dice(high ? doubts + Math.max(0, often - 0.36) * 0.9 + Math.min(0.2, m.caught * 0.04) : doubts * 0.25);
    },
    async strip(v) { return [...v.open].sort((a, b) => v.g.pub[b] && v.g.pub[a] ? b - a : 0)[Math.floor(Math.random() * v.open.length)]; },
  };
}
root.Miracle = { WORTH, POWERS, powerOf, allCards, shuffle, spotWinner, score, playHand, bot, matches, rank };
})(typeof window === 'undefined' ? globalThis : window);
