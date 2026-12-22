// The live thing: type a message and see it the way a model reads it, in the same tokenizer view as the
// story (a Text / Token IDs switch), with how many tokens and characters it is; then send it by email.
import { copy, person, type Lang } from './content';
import { tokenNodes } from './tokens';

const num = (n: number) => n.toLocaleString('en-US');

export function initContact(lang: Lang) {
  const t = copy[lang].contact;
  const form = document.querySelector<HTMLFormElement>('.composer');
  if (!form) return;
  const area = form.querySelector('textarea')!;
  const reader = form.querySelector<HTMLElement>('.reader')!;
  const view = reader.querySelector<HTMLElement>('.tokview')!;
  const out = Object.fromEntries([...reader.querySelectorAll<HTMLElement>('[data-c]')].map((el) => [el.dataset.c!, el])) as Record<'tokens' | 'chars' | 'say', HTMLElement>;
  const sample = view.innerHTML; // the placeholder's tokens, shown (faded, counted as nothing) while the field is empty
  let worker: Worker | null = null, busy = false, ready = false, timer = 0, sayTimer = 0;

  const counts = (tokens: string, chars: string) => { out.tokens.textContent = tokens; out.chars.textContent = chars; };

  // o200k_base is about 1 MB gzipped and slow to unpack, so it loads only once someone is about to write,
  // in a worker, so the field never waits for it.
  const start = () => (worker ??= Object.assign(new Worker(new URL('./contact.worker.ts', import.meta.url), { type: 'module' }), { onmessage: read, onerror: fail }));

  function encode() {
    if (busy) return; // one text at a time; the reply sends the field again if it changed meanwhile
    try { start().postMessage(area.value); busy = true; } catch { fail(); }
  }

  function read({ data: { text, ids, pieces } }: MessageEvent<{ text: string; ids: number[]; pieces: string[] }>) {
    busy = false;
    ready = true;
    if (text !== area.value) return update();
    const piece = new Map(ids.map((id, i) => [id, pieces[i]]));
    view.replaceChildren(...tokenNodes(ids, ([id]) => piece.get(id)!));
    counts(num(ids.length), num(text.length));
    // Screen readers hear the totals once the typing pauses, not on every key.
    clearTimeout(sayTimer);
    sayTimer = window.setTimeout(() => { out.say.textContent = `${t.tokens}: ${num(ids.length)}, ${t.chars}: ${num(text.length)}`; }, 1000);
  }

  function fail() {
    worker?.terminate();
    worker = null; // offline or blocked: the next keystroke tries again
    busy = false;
    view.textContent = t.noTokenizer;
    counts('–', num(area.value.length));
  }

  // On phones the token view is not shown (sections.css), so its 1 MB tokenizer is never fetched there.
  const shown = () => reader.offsetParent !== null;

  function update() {
    if (!shown()) return;
    const text = area.value;
    clearTimeout(sayTimer);
    reader.classList.toggle('sample', !text);
    if (!text) {
      view.innerHTML = sample;
      counts('0', '0');
      out.say.textContent = '';
      return;
    }
    // Until the tokenizer is in, the message shows as plain text and only its length is known.
    if (!ready) { view.textContent = text; counts('…', num(text.length)); }
    encode();
  }

  area.addEventListener('focus', () => { if (shown()) try { start(); } catch { /* encode() reports it */ } }, { once: true });
  area.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(update, 60); });

  // Send opens the visitor's mail app. Where none is set up (webmail, many Linux and Windows machines) the
  // mailto does nothing visible, so a way to copy the message appears under the button.
  const sent = form.querySelector<HTMLElement>('.ct-sent')!;
  const copyBtn = sent.querySelector('button')!;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    location.href = `mailto:${person.email}?subject=${encodeURIComponent('Hello from your site')}&body=${encodeURIComponent(area.value.trim())}`;
    copyBtn.textContent = t.copy;
    sent.hidden = false;
  });
  copyBtn.addEventListener('click', () => {
    (navigator.clipboard?.writeText(area.value.trim()) ?? Promise.reject(new Error('no clipboard')))
      .then(() => { copyBtn.textContent = t.copied; }, () => { area.select(); copyBtn.textContent = t.selected; });
  });
}
