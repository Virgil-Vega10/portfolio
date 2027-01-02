// Runs bot thinking off the main thread.
importScripts('rules31.js');
const T = self.Engine.TRIBES, made = {};
const game = p => made[p] ??= self.Engine.build(T[p[0]], T[p[1]]);
// The page still sends type: 'choose', so an older cached copy of this file keeps working too.
const LATE = 'deep31.js';   // only fetched for level 7
let tried = 0;
onmessage = ({ data: m }) => {
  if (m.deep && !tried++) try { importScripts(LATE); } catch {}
  if (m.deep && self.Deep) return postMessage({ id: m.id, action: self.Deep.play(m.pair, m.s, new Map(Object.entries(m.seen || {}))) });
  const E = game(m.pair);
  postMessage({ id: m.id, action: E.play(m.s, E.BOTS[m.bot], m.depth, Math.random, new Map(Object.entries(m.seen || {})), m.slip, m.ms) });
};
