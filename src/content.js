// Every word on the page lives here.
// Facts come from Kevin's CV (November 2026), his blog (blog.kevinaoun.dev) and GitHub.

const email = 'business@kevinaoun.dev'; // Cloudflare Email Routing forwards it to Kevin's Gmail
export const person = {
  name: 'Kevin Aoun',
  role: 'AI engineer',
  email,
  call: 'https://cal.com/kevin-aoun',
  // The links out under Book a call, in this order.
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kevin-w-aoun/' },
    { label: 'GitHub', href: 'https://github.com/kevin-aoun' },
    { label: 'Email', href: `mailto:${email}` },
    { label: 'Blog', href: 'https://blog.kevinaoun.dev/' },
    { label: 'X', href: 'https://x.com/kevin_aoun1' },
  ],
};

// The opening screen, over the transistor.
export const open = {
  title: 'AI doesn’t belong everywhere.',
  text: 'I find where it saves you time and money, and I build it.',
};

// The offer: three situations a client may be in, then what Kevin does about each.
export const offer = {
  title: 'Which one are you?',
  options: [
    { you: 'Your team can code, but needs the AI blueprint.', me: 'I tell you where AI is worth it, where it isn’t, and what to use.' },
    { you: 'You need the blueprint and someone to build it.', me: 'I do both, through to production.' },
    { you: 'You already run AI and the bill is too high.', me: 'I find what to cut. Last time: 37% off hosting.' },
  ],
  cta: 'If this is you:',
  no: 'Want AI everywhere? Don’t call me.',
  look: 'Just looking? Keep scrolling. You’ll probably enjoy the animations.',
  places: 'Where I’ve worked before',
};

// Where Kevin has worked: each mark is drawn in one colour, the palette's ink (src/styles/story.css). `ratio` is
// width over height. Never call these clients.
export const places = [
  { name: 'Gaya', logo: 'logos/gaya.webp', ratio: 1.96 },
  { name: 'inmind.ai', logo: 'logos/inmind.svg', ratio: 3.91 },
  { name: 'BMW Group', logo: 'logos/bmw.svg', ratio: 1 },
];

// The story's beats with words. `side` is where the text sits; the subject takes the other side.
export const beats = [
  { id: 'logic', side: 'right', title: 'First, what to build', text: 'At Gaya I sit with insurance carriers and brokers and turn messy workflows into a plan, most important first.' },
  // Said over the finished board, once the chip has built itself.
  { id: 'build', side: 'left', title: 'Then I build it', text: 'Agents that submit insurance quotes: manual handling time cut by 3x. A local LLM pipeline at BMW: 25k+ queries a day.' },
];

// The chip calculator. Its numbers are src/data/chips.json, written with the workbook by scripts/business-case.py.
export const chip = {
  title: 'Which chip do you need?',
  file: 'gpu-business-case.xlsx',
  note: 'A sample. Rented day and night, at list prices from December 2026.',
};

// What happens after the call; the robot assembles one stage per step (arms, torso, legs, head).
export const steps = {
  title: 'If you hire me',
  list: [
    { name: 'We talk.', text: 'You tell me what’s slow or expensive. If AI isn’t the answer, I’ll say so.' },
    { name: 'You get the blueprint.', text: 'Where AI is worth it, where it isn’t, and what it costs.' },
    { name: 'I build it.', text: 'With your team, or for them.' },
    { name: 'It’s yours.', text: 'I stay until your team can run it.' },
  ],
  last: 'I care about what I build and who I build it for.',
};

// Said under the Token IDs view in the contact form.
export const idNote = 'IDs from OpenAI’s o200k_base (GPT-4o).';

// Certifications, each with its badge (in public/badges). `date` and `href` (a page that
// verifies it) are optional.
export const certifications = [
  { name: 'Claude Certified Architect, Foundations', issuer: 'Anthropic', date: 'Jul 2026', href: 'https://www.credly.com/badges/4b4f319c-b6b1-4b11-b2dd-4ebf30155af0', badge: 'badges/claude-certified-architect.png' },
  { name: 'Certified Professional, Agentic AI', issuer: 'NVIDIA', badge: 'badges/nvidia-agentic-ai.png' },
  { name: 'Azure AI Engineer Associate', issuer: 'Microsoft', badge: 'badges/microsoft-azure-ai-engineer.svg' },
];

// Handpicked, strongest first. `href` is optional (private work has none). Each one gets its own drawing
// in src/sections/render.js (ART, by name); one without a drawing gets a plain card.
export const projects = [
  { name: 'Live avatar', kind: 'Voice AI', lang: 'Python', text: 'A talking avatar you can have a live conversation with, and it can call tools while you talk. Built with LiveKit and Pipecat at inmind (private).' },
  { name: 'HELIN', kind: 'Brain-computer interface', lang: 'Python', href: 'https://github.com/kevin-aoun/helin-eeg', text: 'Humanity’s Last Interface. One pre-trained EEG model with a small adapter for each task, from motor imagery to epilepsy detection and gaming.' },
  { name: 'Quantum state preparation', kind: 'Research, with BMW Group', lang: 'Python', href: 'https://arxiv.org/abs/2605.31006', text: 'A neural network that predicts the circuit for loading data into a quantum state in one go, instead of optimising a new one for every input. Much faster, and the fidelity stays high.' },
];
