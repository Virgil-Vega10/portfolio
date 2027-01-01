/** Sends the form without leaving the page. */
export function prepareContact(section: HTMLElement): void {
  const form = section.querySelector<HTMLFormElement>('.js-contact-form')!;
  const status = section.querySelector<HTMLElement>('.js-contact-status')!;
  const button = section.querySelector<HTMLButtonElement>('.js-contact-send')!;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const endpoint = form.getAttribute('action');
    if (!endpoint) {
      status.textContent = 'This form isn’t connected yet, so nothing was sent.';
      return;
    }
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      status.textContent = form.dataset.thanks ?? '';
    } catch {
      status.textContent = 'That didn’t go through. Please try again.';
    }
    button.disabled = false;
  });
}
