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
  const [prompt, output, nextPrompt] = chat.querySelectorAll<HTMLElement>('.js-chat-line');
  const command = chat.querySelector<HTMLElement>('.js-chat-command')!;
  const reply = chat.querySelector<HTMLElement>('.js-chat-reply')!;
  const cursor = chat.querySelector<HTMLElement>('.js-chat-cursor')!;
  const texts = [command.textContent ?? '', reply.textContent ?? ''];
  command.textContent = reply.textContent = '';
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
    const morph = chat.getAnimations().map((animation) => animation.finished);
    // The letters turn into code one at a time, in no particular order.
    letters.flat().forEach(({ element, code }) => setTimeout(() => {
      element.textContent = code;
      element.classList.add('is-code');
    }, Math.random() * MORPH * 0.6));

    await Promise.allSettled(morph.length ? morph : [wait(MORPH)]);
    // From here on it is a terminal: lines appear at once, each below the last, and the
    // cursor is always where the next letter goes.
    const moveTo = (line: HTMLElement) => { line.append(cursor); line.classList.add('is-shown'); };
    moveTo(prompt);
    await wait(900);
    cursor.classList.add('is-typing');
    for (const letter of texts[0]) {
      command.textContent += letter;
      await wait(35 + Math.random() * 40);
    }
    cursor.classList.remove('is-typing');
    await wait(350);
    moveTo(output);
    await wait(600);
    reply.textContent = texts[1];
    moveTo(nextPrompt);
  };

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    play();
  }, { threshold: 0.6 });
  observer.observe(chat);
}
