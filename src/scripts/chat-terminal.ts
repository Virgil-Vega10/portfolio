// Plays the chat once when it comes into view, then turns it into a terminal. Without
// this script, or with reduced motion, the finished terminal shows.
const MORPH = 2800; // keep in step with --length in chat.css
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Letter { element: HTMLElement; code: string }

/** Shows the chat's words, one element per letter. Each remembers the terminal letter
    it turns into; the shorter of the two lines is padded with empty letters. */
function split(line: HTMLElement): Letter[] {
  const chat = [...(line.dataset.chat ?? '')];
  const code = [...(line.textContent ?? '')];
  const letters = Array.from({ length: Math.max(chat.length, code.length) }, (_, index) => {
    const element = document.createElement('span');
    element.className = 'c-chat__letter';
    element.textContent = chat[index] ?? '';
    return { element, code: code[index] ?? '' };
  });
  line.replaceChildren(...letters.map(({ element }) => element));
  return letters;
}

export function enableChat(chat: HTMLElement): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const messages = [...chat.querySelectorAll<HTMLElement>('.js-chat-message')];
  const letters = messages.map((message) => split(message.querySelector<HTMLElement>('.js-chat-text')!));
  const command = chat.querySelector<HTMLElement>('.js-chat-command')!;
  const text = command.dataset.text ?? '';
  command.textContent = '';
  chat.classList.add('is-chat');

  const play = async () => {
    for (const [index, message] of messages.entries()) {
      const isClaude = message.classList.contains('c-chat__message--claude');
      if (isClaude) letters[index].forEach(({ element }) => element.classList.add('is-hidden'));
      await wait(isClaude ? 400 : 500);
      message.classList.add('is-shown');
      if (!isClaude) continue;
      // Claude's words stream in.
      for (const { element } of letters[index]) {
        element.classList.remove('is-hidden');
        if (element.textContent === ' ') await wait(40);
      }
    }

    await wait(700);
    chat.classList.add('is-morphing');
    // The letters turn into code one at a time, in no particular order.
    letters.flat().forEach(({ element, code }) => setTimeout(() => {
      element.textContent = code;
      element.classList.add('is-code');
    }, Math.random() * MORPH * 0.6));

    await wait(MORPH);
    for (const letter of text) {
      command.textContent += letter;
      await wait(35 + Math.random() * 40);
    }
    await wait(300);
    chat.classList.add('is-connected');
  };

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    play();
  }, { threshold: 0.6 });
  observer.observe(chat);
}
