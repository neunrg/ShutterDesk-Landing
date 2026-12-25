// A colour is copied with one click; the word under it says so.
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) =>
  button.addEventListener('click', async () => {
    const said = button.querySelector('[data-said]')!;
    const before = button.dataset.copy!;
    try {
      await navigator.clipboard.writeText(before);
      said.textContent = 'Copied';
    } catch {
      said.textContent = before; // no permission: the value is still there to read
    }
    setTimeout(() => { said.textContent = before; }, 1400);
  }),
);
