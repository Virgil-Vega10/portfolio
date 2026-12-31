// Plays the chat once when it comes into view, then turns it into a terminal. Without
// this script, or with reduced motion, the finished terminal shows.
const MORPH = 8000; // keep in step with --length in chat.css
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Wraps every letter so that each can change font on its own. */
function split(element: HTMLElement): HTMLElement[] {
  const letters = [...(element.textContent ?? '')].map((letter) => {
    const span = document.createElement('span');
    span.className = 'c-chat__letter';
    span.textContent = letter;
    return span;
  });
  element.replaceChildren(...letters);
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
      if (isClaude) letters[index].forEach((letter) => letter.classList.add('is-hidden'));
      await wait(isClaude ? 700 : 900);
      message.classList.add('is-shown');
      if (!isClaude) continue;
      // Claude's words stream in.
      for (const letter of letters[index]) {
        letter.classList.remove('is-hidden');
        if (letter.textContent === ' ') await wait(70);
      }
    }

    await wait(1400);
    chat.classList.add('is-morphing');
    // The letters turn into code one at a time, in no particular order.
    letters.flat().forEach((letter) => setTimeout(() => letter.classList.add('is-code'), Math.random() * MORPH * 0.6));

    await wait(MORPH);
    for (const letter of text) {
      command.textContent += letter;
      await wait(60 + Math.random() * 60);
    }
    await wait(500);
    chat.classList.add('is-connected');
  };

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    play();
  }, { threshold: 0.6 });
  observer.observe(chat);
}
