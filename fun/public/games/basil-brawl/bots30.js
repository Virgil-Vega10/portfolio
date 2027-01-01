// Runs bot thinking off the main thread.
importScripts('rules30.js');
const T = self.Engine.TRIBES, made = {};
const game = p => made[p] ??= self.Engine.build(T[p[0]], T[p[1]]);
// The page still sends type: 'choose', so an older cached copy of this file keeps working too.
onmessage = ({ data: m }) => {
  const E = game(m.pair);
  postMessage({ id: m.id, action: E.play(m.s, E.BOTS[m.bot], m.depth, Math.random, new Map(Object.entries(m.seen || {})), m.slip, m.ms) });
};
