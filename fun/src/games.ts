// The games with a page of their own. Each is one file of HTML, with its styles and script inside.
import basilBrawl from './games/basil-brawl.html?raw';
import queenOfHearts from './games/queen-of-hearts.html?raw';
import miraclePoker from './games/miracle-poker.html?raw';
import jumpUltimateStars from './games/jump-ultimate-stars.html?raw';
import suggestATribe from './games/suggest-a-tribe.html?raw';

interface Game { id: string; title: string; text: string; html: string }
export const games: Game[] = [
  { id: 'basil-brawl', title: 'Basil Brawl', text: 'Lead a tribe of plants across a board of cards. Play against the computer or a friend.', html: basilBrawl },
  { id: 'queen-of-hearts', title: 'Queen of Hearts', text: 'Plant a heart in all five of your columns. A card game for two, or against the computer.', html: queenOfHearts },
  { id: 'miracle-poker', title: 'Miracle Poker', text: 'Poker with power cards. Match the four shared cards, or bluff.', html: miraclePoker },
  { id: 'jump-ultimate-stars', title: 'Jump Ultimate Stars', text: 'Build a balanced team for the Nintendo DS game, and find people to play.', html: jumpUltimateStars },
  { id: 'suggest-a-tribe', title: 'Suggest a tribe', text: 'Make up a plant for Basil Brawl, with its own rule and seedlings, and send it to me.', html: suggestATribe },
];
