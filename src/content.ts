// Every word on the page lives here, in English and Arabic.
// Facts come from Kevin's CV (November 2026), his blog (blog.kevinaoun.dev) and GitHub.
// Wording rule: say how work usually goes, never a guarantee. What binds is the agreement both sides sign.

export type Lang = 'en' | 'ar';
export type OfferId = 'bill' | 'plan' | 'build';
type Step = { title: string; text: string };

const email = 'business@kevinaoun.dev'; // Cloudflare Email Routing forwards it to Kevin's Gmail
export const person = {
  email,
  call: 'https://cal.com/kevin-aoun/30min',
  // The cal.com event behind the calendar on the page (src/lib/cal.ts).
  eventTypeId: 2393901,
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kevin-w-aoun/' },
    { label: 'GitHub', href: 'https://github.com/kevin-aoun' },
    { label: 'Email', href: `mailto:${email}` },
    { label: 'Blog', href: 'https://blog.kevinaoun.dev/' },
    { label: 'X', href: 'https://x.com/kevin_aoun1' },
  ],
};

// Where Kevin has worked, for the ribbon. Each mark is drawn in one colour, the palette's ink; `ratio` is width
// over height, and `size` enlarges a mark with small print in it. Never call these clients.
export const places: { name: string; logo: string; ratio: number; size?: number }[] = [
  { name: 'Gaya', logo: 'logos/gaya.webp', ratio: 1.96 },
  { name: 'inmind.ai', logo: 'logos/inmind.svg', ratio: 3.91 },
  { name: 'BMW Group', logo: 'logos/bmw.svg', ratio: 1 },
  { name: 'Lebanese American University', logo: 'logos/lau.webp', ratio: 2.4, size: 1.5 },
];

// What people there said about working with Kevin, word for word and with their yes to print it. Until a place has a
// quote, the local site shows a marked placeholder in its card and the live site shows the card without one (and no
// card at all where there is no result either). Never fill these with invented words.
export const quotes: Record<string, { en: string; ar: string; who: { en: string; ar: string } } | null> = {
  Gaya: null,
  'BMW Group': null,
  'Lebanese American University': null,
  'inmind.ai': null,
};

// Certifications, each with its badge (in public/badges). `href` is a page that verifies it.
export const certifications: { name: string; issuer: string; href?: string; badge: string }[] = [
  { name: 'Claude Certified Architect, Foundations', issuer: 'Anthropic', href: 'https://www.credly.com/badges/4b4f319c-b6b1-4b11-b2dd-4ebf30155af0', badge: 'badges/claude-certified-architect.png' },
  { name: 'Certified Professional, Agentic AI', issuer: 'NVIDIA', badge: 'badges/nvidia-agentic-ai.png' },
  { name: 'Azure AI Engineer Associate', issuer: 'Microsoft', badge: 'badges/microsoft-azure-ai-engineer.svg' },
];

// `id` picks the project's drawing (src/sections/Projects.tsx, ART).
export type ProjectId = 'avatar' | 'helin' | 'quantum';
export const projectLinks: Partial<Record<ProjectId, string>> = {
  helin: 'https://github.com/kevin-aoun/helin-eeg',
  quantum: 'https://arxiv.org/abs/2605.31006',
};

const en = {
  dir: 'ltr' as 'ltr' | 'rtl',
  name: 'Kevin Aoun',
  meta: {
    title: 'Kevin Aoun, AI consultant and engineer in Beirut',
    description: 'Kevin Aoun is an AI engineer in Beirut. He helps companies cut their AI bill, decide where AI is worth it, and build it. The first 30-minute call is free.',
  },
  nav: { label: 'Sections', offer: 'What I do', work: 'Work', faq: 'FAQ', call: 'Book a call', top: 'back to the top', skip: 'Skip the story', toLight: 'Switch to light theme', toDark: 'Switch to dark theme', pause: 'Pause the motion', play: 'Play the motion' },
  // Every button leads to the calendar; each one's words follow from what was said just before it.
  cta: { open: 'Book a free 30-minute call', offer: 'Tell me about it', time: 'Let’s sort it out', process: 'Start with the free call', faq: 'Ask me on a call' },

  open: {
    title: 'AI doesn’t belong everywhere.',
    text: 'A bad AI decision without a clear ROI costs you time and money. I help you save both.',
    calm: 'If AI is the wrong answer, I’ll tell you on the call.',
    ribbon: 'Where I’ve worked',
    certified: 'Certifications',
  },

  offer: {
    title: 'Which one are you?',
    options: [
      { id: 'bill' as OfferId, icon: 'bill', you: 'Our AI bill jumped and nobody can say why.', me: 'I find what’s eating the money and what you can cut without making the product worse.' },
      { id: 'plan' as OfferId, icon: 'route', you: 'We want to use AI but don’t know where to start.', me: 'You get a written plan: what to build first, what it costs, and what to leave alone.' },
      { id: 'build' as OfferId, icon: 'hammer', you: 'We know what we want automated. Nobody here has time to build it.', me: 'I check that it’s the right thing to build, then I build it with your team.' },
    ],
    ask: 'Sound like you?',
    yes: 'Yes, that’s us.',
    no: 'Not really.',
    noText: 'We want AI everywhere.',
    noThen: 'Don’t book a call. But keep scrolling, you’ll enjoy the animations.',
  },

  work: {
    title: 'Talk is cheap',
    // The title once there are quotes in the band (below), and what stands in for one on the local site.
    said: 'Don’t take my word for it',
    slot: { quote: (place: string) => `[Placeholder: one sentence from someone at ${place}]`, who: '[Name, role]' },
    results: [
      { place: 'Gaya', stat: '23× faster, 98% cheaper', text: 'At Gaya, a script I wrote fills in systems like AMS360 and HawkSoft, and beats AI agents at it. AI only when it’s needed. Here it wasn’t.' },
      { place: 'inmind.ai', stat: '37% off', text: 'At inmind.ai, that’s what came off the bill clients were paying to host their AI.' },
      { place: 'BMW Group', stat: '25,000+ a day', text: 'At BMW Group, that’s how many queries go through a pipeline I built on a local language model.' },
    ],
    note: 'Most of it is under NDA, so there are no screenshots. Ask me how I decided things, that part I can talk about.',
  },

  time: {
    title: 'What’s the task everyone hates?',
    text: 'Think of yours. Tap who’s stuck with it, drag how long it takes them, and see what it costs you.',
    people: 'Who’s stuck with it?',
    hours: 'How much of their week?',
    each: (h: number) => (h === 1 ? '1 hour each' : `${h} hours each`),
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    short: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    // Four work weeks to a month, so a number of weeks is a place in the year. Over a year, it is people instead.
    gone: (weeks: number): string => {
      const year = Math.round(weeks / 24) / 2, m = Math.floor(weeks / 4), q = weeks % 4, { months } = en.time;
      if (weeks >= 48) return year > 1 ? `It’s like ${String(year).replace(/^(\d)\.5$/, '$1½')} people doing nothing else, all year.` : 'It’s like someone doing nothing else, all year.';
      return `It’s like someone doing nothing else until ${q ? ['', 'early ', 'mid-', 'late '][q] + months[m] : `the end of ${months[m - 1]}`}.`;
    },
    again: 'Every single year.',
    note: (weeks: number) => `${weeks} full work ${weeks === 1 ? 'week' : 'weeks'}.`,
  },

  process: {
    title: 'How a project usually goes',
    pick: 'Your situation',
    tabs: { bill: 'The bill', plan: 'The plan', build: 'The build' } as Record<OfferId, string>,
    paths: {
      bill: [
        { title: 'We talk for 30 minutes', text: 'It’s free. You tell me what changed and when the bill moved.' },
        { title: 'You send me the evidence', text: 'Usually last month’s invoice and the usage logs.' },
        { title: 'I follow the money', text: 'I try cheaper options on your own examples, so you can see if quality holds.' },
        { title: 'You choose what to cut', text: 'Your team makes the changes, or I do.' },
      ],
      plan: [
        { title: 'We talk for 30 minutes', text: 'It’s free. You tell me what’s eating your week.' },
        { title: 'I sit with your team', text: 'With the people who do the work. We time it, so there’s a before.' },
        { title: 'You get two lists', text: 'Where AI belongs, and where it doesn’t.' },
        { title: 'Your team takes it from there', text: 'Or you ask me to build the first one.' },
      ],
      build: [
        { title: 'We talk for 30 minutes', text: 'It’s free. You tell me what’s eating your week.' },
        { title: 'I sit with your team', text: 'We time the work, and rule out where AI doesn’t belong.' },
        { title: 'I build a rough version', text: 'On your real examples, while it’s still small. Then we decide if it’s worth going on.' },
        { title: 'I build the real one in pieces', text: 'Each is priced before I start. The aim is that your team runs it without me.' },
      ],
    } as Record<OfferId, Step[]>,
    note: 'Every project is different. What counts is the agreement we both sign.',
    plan: 'See a sample plan',
  },

  projects: {
    title: 'Some of my previous work',
    list: [
      { id: 'avatar' as ProjectId, name: 'Live avatar', kind: 'Voice AI', text: 'A talking avatar you can have a live conversation with, and it can call tools while you talk. Built at inmind.' },
      { id: 'helin' as ProjectId, name: 'HELIN', kind: 'Brain-computer interface', text: 'One pre-trained EEG model with a small adapter for each task, from motor imagery to epilepsy detection and gaming.' },
      { id: 'quantum' as ProjectId, name: 'Quantum state preparation', kind: 'Research, with BMW Group', text: 'A neural network that predicts the circuit for loading data into a quantum state in one go.' },
    ],
    show: 'Show',
    where: { github: 'on GitHub', arxiv: 'the paper on arXiv', other: 'opens the project' },
  },

  faq: {
    title: 'Before you ask.',
    list: [
      { q: 'What does it cost?', a: 'The call is free. After that it depends on the job, and any number I put here would be wrong for you. You see a price in writing before each step, and you decide then.' },
      { q: 'Do we need to know what we want built?', a: 'No. Start with what’s slow, expensive or annoying. Working out what to build, or whether to build anything, is part of the job.' },
      { q: 'Does every project need AI?', a: 'No. Sometimes a script or a better spreadsheet does it, and sometimes the right move is to leave it alone. I’d rather tell you that early.' },
      { q: 'Can we hire you just for the plan?', a: 'Yes. Your developers can build from it, and I can answer their questions along the way if you want.' },
      { q: 'How much of our team’s time will it take?', a: 'Most of it is at the start, usually about an hour with each person who does the work today. After that it’s short check-ins.' },
      { q: 'What happens to our data?', a: 'We agree on that before I see any of it: what I can open, where it stays, and an NDA if you want one. If it can’t leave your machines, I’ve built with models that run locally.' },
      { q: 'What if it doesn’t work?', a: 'That’s what the rough version is for. We test it on your real examples while it’s still small, then decide whether it’s worth going on.' },
    ],
  },

  contact: {
    title: 'Pick a time',
    text: 'Thirty minutes on Google Meet, with me. No slides, and nothing to prepare.',
    mail: 'Or, write to me',
    mailText: 'Two lines are enough.', mailTokens: 'You’ll see your message the way a model reads it.',
    label: 'Your message',
    send: 'Send by email',
    unsent: 'Didn’t open?', copy: 'Copy the message', copied: 'Copied', selected: 'Selected in the box above', sendTo: 'and send it to',
    tokens: 'Tokens', chars: 'Characters', view: 'Show tokens as', asText: 'Text', asIds: 'Token IDs',
    idNote: 'IDs from OpenAI’s o200k_base (GPT-4o).',
    noTokenizer: 'The tokenizer did not load. Your message will still send.',
    sample: [{ id: 0, t: '' }],
  },

  booking: {
    loading: 'Loading my calendar…',
    failed: 'My calendar didn’t load.',
    onCal: 'Book on cal.com instead',
    zone: 'Times are in your time zone:',
    none: 'Nothing free that day.',
    name: 'Your name', email: 'Your email', notes: 'What’s it about? (optional)',
    back: 'Pick another time',
    confirm: 'Book it', sending: 'Booking…',
    unsure: 'I couldn’t confirm that booking. Check your email before trying again, or use cal.com.',
    taken: 'That time was just taken. Pick another one.',
    done: 'You’re booked.', doneText: 'The invitation is on its way to',
    task: (p: number, h: number) => `${p === 1 ? 'One person spends' : `${p} people each spend`} about ${h} ${h === 1 ? 'hour' : 'hours'} a week on a task everyone hates.`,
  },

  footer: { line: 'Kevin Aoun, AI engineer in Beirut', note: 'I can’t help engineering everything around me, even the colour spaces on this website.' },
};

export type Copy = typeof en;

// Lebanese, the way Kevin talks, to one person (إنت). Words people say in English stay in English (AI, NDA).
const ar: Copy = {
  dir: 'rtl',
  name: 'كيفن عون',
  meta: {
    title: 'كيفن عون، مهندس AI ببيروت',
    description: 'أنا كيفن عون، مهندس AI ببيروت. بساعدك توفّر بفاتورة الـ AI، تعرف وين بيفيدك، وتعمله. أول مكالمة 30 دقيقة، ببلاش.',
  },
  nav: { label: 'الأقسام', offer: 'شو بعمل', work: 'شغلي', faq: 'أسئلة', call: 'احجز مكالمة', top: 'رجاع لفوق', skip: 'تخطّى القصة', toLight: 'الوضع الفاتح', toDark: 'الوضع الغامق', pause: 'وقّف الحركة', play: 'شغّل الحركة' },
  cta: { open: 'احجز مكالمة ببلاش، 30 دقيقة', offer: 'خبّرني عنها', time: 'يلا نحلّها', process: 'منبلّش بمكالمة ببلاش', faq: 'اسألني بمكالمة' },

  open: {
    title: 'مش كل شي بدّو AI.',
    text: 'قرار AI غلط، بلا ROI واضح، بيكلّفك وقت ومصاري. أنا بساعدك توفّر التنين.',
    calm: 'وإذا الـ AI مش الحل، بقلّك ياها بالمكالمة.',
    ribbon: 'وين اشتغلت',
    certified: 'الشهادات',
  },

  offer: {
    title: 'أيّ وحدة إنت؟',
    options: [
      { id: 'bill', icon: 'bill', you: 'فاتورة الـ AI نطّت وما حدا عارف ليش.', me: 'بلاقي شو عم ياكل المصاري، وشو فيك توفّر من دون ما يتراجع المنتج.' },
      { id: 'plan', icon: 'route', you: 'بدّي إستعمل AI بس مش عارف من وين بلّش.', me: 'بتوصلك خطة مكتوبة: شو منعمل بالأول، قدّيش بيكلّف، وشو منتركه متل ما هو.' },
      { id: 'build', icon: 'hammer', you: 'عارف شو بدّي يصير أوتوماتيك، بس ما حدا عنّا فاضي يعمله.', me: 'بتأكّد بالأول إنو هيدا الشي الصح، وبعدين بعمله مع فريقك.' },
    ],
    ask: 'شايف حالك بوحدة منّن؟',
    yes: 'إي، هيدا أنا.',
    no: 'مش كتير.',
    noText: 'بدّي AI بكل شي.',
    noThen: 'ما تحجز مكالمة. بس كمّل نزول، رح تعجبك الرسوم.',
  },

  work: {
    title: 'الحكي ببلاش',
    said: 'مش أنا اللي عم قول',
    slot: { quote: (place) => `[مكان محجوز: جملة من حدا من ${place}]`, who: '[الاسم، الوظيفة]' },
    results: [
      { place: 'Gaya', stat: 'أسرع 23 مرة، وأرخص 98%', text: 'بـ Gaya، كتبت سكريبت بيعبّي أنظمة متل AMS360 وHawkSoft، وبيغلب الـ AI agents فيها. الـ AI بس وقت اللزوم، وهون ما كان في لزوم.' },
      { place: 'inmind.ai', stat: '37% أقل', text: 'بـ inmind.ai، هيدا اللي نزل من الفاتورة اللي كانوا العملاء عم يدفعوها ليستضيفوا الـ AI تبعهم.' },
      { place: 'BMW Group', stat: '+25,000 بالنهار', text: 'بـ BMW Group، هيدا عدد الطلبات اللي بتمرق بنظام عملته على language model محلّي.' },
    ],
    note: 'أغلب الشغل تحت NDA، فما في صور. اسألني كيف أخدت القرارات، هيدا فيّي إحكي عنه.',
  },

  time: {
    title: 'شو الشغلة اللي الكل بيكرهها؟',
    text: 'فكّر بشغلتك. دقّ على اللي علقانين فيها، اسحب قدّيش بتاخد وقت، وشوف شو عم تكلّفك.',
    people: 'مين علقان فيها؟',
    hours: 'قدّيش بتاكل من أسبوعه؟',
    each: (h) => `${h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h < 11 ? `${h} ساعات` : `${h} ساعة`} كل واحد`,
    months: ['كانون التاني', 'شباط', 'آذار', 'نيسان', 'أيّار', 'حزيران', 'تمّوز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين التاني', 'كانون الأول'],
    short: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
    gone: (weeks) => {
      const year = Math.round(weeks / 24) / 2, m = Math.floor(weeks / 4), q = weeks % 4, { months } = ar.time;
      const crew: Record<string, string> = { 1.5: 'شخص ونص', 2: 'شخصين', 2.5: 'شخصين ونص', 3: '3 أشخاص', 3.5: '3 أشخاص ونص', 4: '4 أشخاص' };
      if (weeks >= 48) return year > 1 ? `كأنّو ${crew[year]} ما عم يعملوا شي غيرها، كل السنة.` : 'كأنّو في حدا ما عم يعمل شي غيرها، كل السنة.';
      return `كأنّو في حدا ما عم يعمل شي غيرها ${q ? ['', 'لأوّل ', 'لنصّ ', 'لأواخر '][q] + months[m] : `لآخر ${months[m - 1]}`}.`;
    },
    again: 'كل سنة، من جديد.',
    note: (weeks) => `${weeks === 1 ? 'أسبوع' : weeks === 2 ? 'أسبوعين' : weeks < 11 ? `${weeks} أسابيع` : `${weeks} أسبوع`} شغل كاملين.`,
  },

  process: {
    title: 'كيف بيمشي المشروع عادةً',
    pick: 'وضعك',
    tabs: { bill: 'الفاتورة', plan: 'الخطة', build: 'التنفيذ' },
    paths: {
      bill: [
        { title: 'منحكي 30 دقيقة', text: 'ببلاش. بتخبّرني شو تغيّر وإيمتى طلعت الفاتورة.' },
        { title: 'بتبعتلي الإثباتات', text: 'عادةً فاتورة الشهر الماضي وسجلّات الاستعمال.' },
        { title: 'بلحق المصاري', text: 'بجرّب خيارات أرخص على أمثلتك، لتشوف إذا الجودة بتضلّ متل ما هي.' },
        { title: 'بتختار شو بتوفّر', text: 'فريقك بيعمل التغييرات، أو أنا بعملها.' },
      ],
      plan: [
        { title: 'منحكي 30 دقيقة', text: 'ببلاش. بتخبّرني شو عم ياكل أسبوعك.' },
        { title: 'بقعد مع فريقك', text: 'مع اللي عم يعملوا الشغل. ومنقيس الوقت، ليكون عنّا رقم نقارن فيه.' },
        { title: 'بتوصلك ليستتين', text: 'وين الـ AI بيفيد، ووين لأ.' },
        { title: 'فريقك بيكمّل من هون', text: 'أو بتطلب منّي إعمل أول واحد.' },
      ],
      build: [
        { title: 'منحكي 30 دقيقة', text: 'ببلاش. بتخبّرني شو عم ياكل أسبوعك.' },
        { title: 'بقعد مع فريقك', text: 'منقيس وقت الشغل، ومنشيل اللي ما بدّو AI.' },
        { title: 'بعمل نسخة أولى', text: 'على أمثلتك الحقيقية، وهي بعدها زغيرة. وبعدين منقرّر إذا بتحرز نكمّل.' },
        { title: 'بعمل النسخة الحقيقية شقفة شقفة', text: 'كل شقفة منتفق على سعرها قبل ما بلّش. والهدف إنو فريقك يشغّلها بلايي.' },
      ],
    },
    note: 'كل مشروع غير. واللي بيلزمنا هو الاتفاق اللي منمضيه سوا.',
    plan: 'شوف خطة نموذجية (بالإنكليزي)',
  },

  projects: {
    title: 'شوي من شغلي',
    list: [
      { id: 'avatar', name: 'أفاتار بيحكي لايف', kind: 'Voice AI', text: 'أفاتار فيك تحكي معه لايف، وبيقدر يستعمل أدوات وهو عم يحكي معك. عملته بـ inmind.' },
      { id: 'helin', name: 'HELIN', kind: 'بين الدماغ والكمبيوتر', text: 'موديل EEG واحد مدرّب من قبل، مع إضافة زغيرة لكل مهمة، من تخيّل الحركة لكشف الصرع والألعاب.' },
      { id: 'quantum', name: 'تحضير حالات كمّية', kind: 'بحث مع BMW Group', text: 'شبكة عصبية بتتوقّع بمرّة وحدة الـ circuit اللي بتحمّل الداتا بحالة كمّية.' },
    ],
    show: 'فرجيني',
    where: { github: 'على GitHub', arxiv: 'الورقة على arXiv', other: 'بيفتح المشروع' },
  },

  faq: {
    title: 'قبل ما تسأل.',
    list: [
      { q: 'قدّيش بيكلّف؟', a: 'المكالمة ببلاش. بعدها بحسب الشغل، وأي رقم بحطّه هون رح يكون غلط لإلك. بتشوف السعر مكتوب قبل كل خطوة، وساعتها بتقرّر.' },
      { q: 'لازم كون عارف شو بدّي؟', a: 'لأ. بلّش بالشي البطيء أو الغالي أو اللي بينرفز. إنو نعرف شو لازم نعمل، أو إذا لازم نعمل شي أصلاً، هيدا جزء من الشغل.' },
      { q: 'كل مشروع بدّو AI؟', a: 'لأ. مرّات سكريبت أو Excel أحسن بيكفّي، ومرّات الأصحّ نترك كل شي متل ما هو. بفضّل قلّك ياها بكّير.' },
      { q: 'فيّي آخد الخطة بس؟', a: 'إي. المطوّرين عندك فيهن يشتغلوا عليها، وأنا بجاوب على أسئلتهن إذا بدّك.' },
      { q: 'قدّيش بياخد من وقت فريقي؟', a: 'أغلبه بالأول، عادةً شي ساعة مع كل شخص عم يعمل الشغل اليوم. وبعدها متابعات قصيرة.' },
      { q: 'شو بيصير بالداتا تبعي؟', a: 'منتفق عليها قبل ما شوف شي: شو فيّي إفتح، ووين بتضلّ، ومع NDA إذا بدّك. وإذا ما فيها تطلع من عندك، أنا عامل أنظمة على موديلات بتشتغل محلّياً.' },
      { q: 'وإذا ما مشي الحال؟', a: 'كرمال هيك منبلّش بنسخة أولى. منجرّبها على أمثلتك الحقيقية وهي بعدها زغيرة، وبعدين منقرّر إذا بتحرز نكمّل.' },
    ],
  },

  contact: {
    title: 'نقّي وقت',
    text: 'تلاتين دقيقة على Google Meet، معي أنا. بلا سلايدات، وما في شي تحضّره.',
    mail: 'أو كتبلي',
    mailText: 'سطرين بيكفّوا.', mailTokens: 'ورح تشوف رسالتك متل ما الموديل بيقراها.',
    label: 'رسالتك',
    send: 'ابعتها بالإيميل',
    unsent: 'ما فتح الإيميل؟', copy: 'انسخ الرسالة', copied: 'انتسخت', selected: 'النص محدّد فوق', sendTo: 'وابعتها على',
    tokens: 'Tokens', chars: 'أحرف', view: 'كيف تبيّن الـ tokens', asText: 'نص', asIds: 'أرقام',
    idNote: 'الأرقام من o200k_base تبع OpenAI (GPT-4o).',
    noTokenizer: 'الـ tokenizer ما حمّل. رسالتك بتنبعت عادي.',
    sample: [{ id: 0, t: '' }],
  },

  booking: {
    loading: 'عم حمّل مواعيدي…',
    failed: 'مواعيدي ما حمّلت.',
    onCal: 'احجز من cal.com',
    zone: 'المواعيد بتوقيتك:',
    none: 'ما في شي فاضي بهالنهار.',
    name: 'اسمك', email: 'إيميلك', notes: 'عن شو؟ (إذا بدّك)',
    back: 'نقّي وقت تاني',
    confirm: 'احجزه', sending: 'عم إحجز…',
    unsure: 'ما قدرت إتأكّد من الحجز. شوف إيميلك قبل ما تجرّب مرّة تانية، أو احجز من cal.com.',
    taken: 'هالوقت راح هلّق. نقّي وقت تاني.',
    done: 'تمّ الحجز.', doneText: 'الدعوة واصلة على',
    task: (p, h) => `في شغلة الكل بيكرهها. عدد اللي عم يعملوها: ${p}. ساعات كل واحد بالأسبوع: ${h}.`,
  },

  footer: { line: 'كيفن عون، مهندس AI ببيروت', note: 'ما فيّي وقّف هندس كل شي حواليّي، حتى ألوان هالموقع.' },
};

// Before anyone types, the message box shows its placeholder's tokens, faded. These are the texts' real
// o200k_base tokens (js-tiktoken, the tokenizer contact.ts loads); re-run it if a text changes.
en.contact.sample = [{ id: 12194, t: 'Hi' }, { id: 29729, t: ' Kevin' }, { id: 11, t: ',' }, { id: 290, t: ' the' }, { id: 5296, t: ' task' }, { id: 6524, t: ' everyone' }, { id: 103797, t: ' hates' }, { id: 2105, t: ' here' }, { id: 382, t: ' is' }, { id: 1131, t: '…' }];
ar.contact.sample = [{ id: 158894, t: 'مرح' }, { id: 26537, t: 'با' }, { id: 37940, t: ' كيف' }, { id: 426, t: 'ن' }, { id: 1368, t: '،' }, { id: 18572, t: ' أك' }, { id: 5979, t: 'تر' }, { id: 2399, t: ' ش' }, { id: 2634, t: 'غ' }, { id: 8343, t: 'لة' }, { id: 7596, t: ' الك' }, { id: 374, t: 'ل' }, { id: 20363, t: ' بي' }, { id: 196884, t: 'كره' }, { id: 2525, t: 'ها' }, { id: 6747, t: ' عن' }, { id: 114700, t: 'ّا' }, { id: 16871, t: ' هي' }, { id: 1131, t: '…' }];

export const copy: Record<Lang, Copy> = { en, ar };

// The about page (/about/, English only): plain sentences about Kevin that a person or a search engine can quote. It
// adds only what the page above doesn't already say; the results, projects and certificates are read from there.
export const about = {
  heading: 'About Kevin Aoun',
  title: 'About Kevin Aoun, AI engineer in Beirut',
  description: 'Who Kevin Aoun is, what he does for companies, where he has worked, his research and certifications, and how to reach him.',
  intro: 'Kevin Aoun is an AI engineer in Beirut, Lebanon. He helps companies cut their AI bill, decide where AI is worth it, and build it.',
  background: 'He has worked on browser agents, voice AI, translation models, reinforcement learning and computer vision.', // his blog's About page
  arabic: 'In Arabic, his name is written', arabicName: 'كيفن عون',
  does: {
    title: 'What he does',
    list: {
      bill: { name: 'Cutting an AI bill', text: 'He finds what is eating the money and what can be cut without making the product worse.' },
      plan: { name: 'An AI plan', text: 'He writes a plan: what to build first, what it costs, and what to leave alone.' },
      build: { name: 'Building it', text: 'He checks that it’s the right thing to build, then builds it with the company’s own team.' },
    } as Record<OfferId, { name: string; text: string }>,
  },
  worked: { title: 'Where he has worked', text: 'He has worked at Gaya, inmind.ai and BMW Group. In his words:' },
  research: { title: 'Research and projects', paper: 'Quantum State Preparation via Neural Network Encoding in Quantum Machine Learning', by: ['Kevin W. Aoun', 'Florian J. Kiwit', 'Carlos A. Riofrío', 'Samer Saab Jr.', 'Charbel Al Bateh', 'Joe Tekli', 'Andre Luckow'], date: '2026-05-29', where: 'on arXiv, May 2026, with six co-authors.' },
  certified: 'Certifications',
  reach: { title: 'How to reach him', text: 'A project starts with a free 30-minute call on Google Meet. You can also write to', back: 'See the main page' },
};
