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
  text: 'I help startups and small companies find where it saves them time and money, then I build it.',
  go: 'See which one is you',
};

// The offer, as a flowchart: three situations in the buyer's own words, each with what Kevin does about it, then
// one question and its three answers. `icon` names a drawing in src/render.js (ICONS).
export const offer = {
  title: 'Which one are you?',
  options: [
    { icon: 'bill', you: '“Our AI bill jumped and nobody can say why.”', me: 'I find which feature is eating the money and what you can cut without making the product worse. Last time that was 37% off the hosting.' },
    { icon: 'route', you: '“Everyone says we need AI. Nobody can say for what.”', me: 'I sit with the people who do the work, then write you a plan: what to build, what it costs, and what to leave alone. Your developers take it from there.' },
    { icon: 'hammer', you: '“One job keeps eating our week and we want it gone.”', me: 'Same plan as number 2, except I also build it, and I stay until your team can run it without me.' },
  ],
  ask: 'Is one of these you?',
  // In this order on a wide screen; on a phone the yes comes first. The yes is the call.
  ends: [
    { id: 'no', label: 'Not really', text: 'Keep scrolling. You’ll probably enjoy the animations.' },
    { id: 'yes', label: 'Yes, that’s us' },
    { id: 'all', label: 'We want AI everywhere', text: 'Don’t call me.' },
  ],
};

// Where Kevin has worked, over the finished board. Each mark is drawn in one colour, the palette's ink
// (src/styles/story.css); `ratio` is width over height. Never call these clients.
export const work = {
  title: 'Where I’ve worked before',
  places: [
    { name: 'Gaya', logo: 'logos/gaya.webp', ratio: 1.96, line: 'Insurance quotes go in through agents I built. The manual part takes a third of the time it used to.' },
    { name: 'inmind.ai', logo: 'logos/inmind.svg', ratio: 3.91, line: 'Took 37% off what clients were paying to host their AI.' },
    { name: 'BMW Group', logo: 'logos/bmw.svg', ratio: 1, line: 'Built a pipeline on a local language model. It handles more than 25,000 queries a day.' },
  ],
  note: 'Most of this is under NDA, so there are no screenshots. Ask me how I decided things, that part I can talk about.',
};

// The chip calculator. Its numbers are src/data/chips.json, written with the workbook by scripts/business-case.py;
// the law firm is the workbook's invented company, and so is the sample plan's (public/sample-plan/).
export const chip = {
  title: 'I can’t show you a client’s numbers, so I made up a company.',
  text: 'A law firm, 500 people, wants its own private AI. Change the buttons and see what it needs.',
  file: 'gpu-business-case.xlsx',
  sheet: 'Open the sample spreadsheet',
  plan: 'Open a sample plan',
  planHref: '/sample-plan/',
  note: 'Rented day and night, at list prices from December 2026.',
};

// After the call: one map for all three offers. Each box comes on with one stage of the robot (`at`: arms, torso,
// legs, head, body); `lanes` badges the offers it belongs to, and boxes with none are shared; `wide` spans the map. `took` is how long
// that lane takes up to there.
export const together = {
  title: 'Let’s say we work together',
  boxes: [
    { id: 'm1', at: 0, wide: true, text: 'We talk for half an hour. It’s free, and if I’m not the right person I’ll say so before we hang up.' },
    { id: 'm2', at: 1, wide: true, text: 'You get one page from me with the work, the price and the dates.' },
    { id: 'a1', at: 2, lanes: [1], text: 'You send last month’s invoice and the usage logs.' },
    { id: 'b1', at: 2, lanes: [2, 3], text: 'I spend about an hour with each person who does the work today.' },
    { id: 'a2', at: 3, text: 'I track down where the money goes and try cheaper options on your own examples, so you can see whether quality holds.' },
    { id: 'b2', at: 3, text: 'You get the plan. It says what to build first, what it will cost, and what I’d leave alone.', took: '2 to 3 weeks' },
    { id: 'a3', at: 4, text: 'You get the spreadsheet. Your team makes the changes, or I do.', took: '1 to 2 weeks' },
    { id: 'b3', at: 4, lanes: [2], text: 'Your team builds it.' },
    { id: 'b4', at: 4, lanes: [3], text: 'I build the first one, and stay until your team can run it.', took: '3 to 8 weeks' },
  ],
  // Which box each arrow leaves from and goes to.
  arrows: [['m1', 'm2'], ['m2', 'a1'], ['m2', 'b1'], ['a1', 'a2'], ['a2', 'a3'], ['b1', 'b2'], ['b2', 'b3'], ['b2', 'b4']],
  last: 'You can stop after any box and keep what you have.',
};

// How Kevin thinks, near the end. `story` is his own words, paragraph by paragraph, and `photo` a file in public/;
// either one left empty is simply not shown.
export const think = {
  title: 'How I think',
  line: 'I care about what I build and who I build it for.',
  story: [],
  photo: '',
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
