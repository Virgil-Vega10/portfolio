// The cards of Miracle Poker: blue and gold, with a dreidel, a jug of oil and a menorah on the jacks, queens and kings.
(() => {
  const BLUE = '#1c3f9e', NAVY = '#0d2260', GOLD = '#d99b1f', LIGHT = '#f2c14b';
  const arms = [14, 27, 40, 53].map((r) => `M${60 - r} 46V52A${r} ${r} 0 0 0 ${60 + r} 52V46`).join('');
  const flame = (x, y) => `<path d="M${x} ${y - 19}C${x + 7} ${y - 9} ${x + 6} ${y} ${x} ${y}C${x - 6} ${y} ${x - 7} ${y - 9} ${x} ${y - 19}Z"/>`;
  Cards.dress({
    dark: NAVY, light: '#b07a0c', joker: BLUE, field: '#e6edfc',
    pictures: {
      J: `<rect x="53" y="6" width="14" height="32" rx="5" fill="${GOLD}"/><path d="M24 42Q24 34 32 34H88Q96 34 96 42V88L60 132L24 88Z" fill="${BLUE}"/><path d="M24 88H96L60 132Z" fill="${NAVY}"/><path d="M43 47V64Q43 76 55 76H77V47M60 47V74" fill="none" stroke="${LIGHT}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
      Q: `<path d="M74 40C112 34 116 76 90 86" fill="none" stroke="${GOLD}" stroke-width="9" stroke-linecap="round"/><path d="M42 34H74C72 54 98 64 98 94C98 120 82 132 58 132C34 132 18 120 18 94C18 64 44 54 42 34Z" fill="${GOLD}"/><rect x="34" y="22" width="48" height="14" rx="6" fill="${BLUE}"/><path d="M58 66C74 86 76 94 76 100A18 18 0 0 1 40 100C40 94 42 86 58 66Z" fill="${BLUE}"/>`,
      K: `<path d="${arms}M60 36V122" fill="none" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/><path d="M32 132Q34 118 60 118Q86 118 88 132Z" fill="${GOLD}"/><g fill="${BLUE}">${[7, 20, 33, 46, 74, 87, 100, 113].map((x) => flame(x, 39)).join('')}${flame(60, 29)}</g>`,
    },
  });
  Cards.back('#1c3f9e', '#4468c6', '#0d2260', '#f2c14b');
})();
