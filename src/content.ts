// Every word on the page lives here, in English and Arabic.
// Facts come from Kevin's CV (November 2026), his blog (blog.kevinaoun.dev) and GitHub.
// Wording rule: say how work usually goes, never a guarantee. What binds is the agreement both sides sign.

export type Lang = 'en' | 'ar';
export type OfferId = 'bill' | 'plan' | 'build';

const email = 'business@kevinaoun.dev'; // Cloudflare Email Routing forwards it to Kevin's Gmail
export const person = {
  email,
  call: 'https://cal.com/kevin-aoun/30min',
  // The cal.com event behind the calendar on the page (src/lib/cal.ts).
  eventTypeId: 2393901,
  links: [
    { label: 'Email', href: `mailto:${email}` },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kevin-w-aoun/' },
    { label: 'GitHub', href: 'https://github.com/kevin-aoun' },
    { label: 'Blog', href: 'https://blog.kevinaoun.dev/' },
    { label: 'X', href: 'https://x.com/kevin_aoun1' },
  ],
};

// Where Kevin has worked, for the results. Each mark is drawn in one colour, the palette's ink; `ratio` is width
// over height, and `size` enlarges a mark with small print in it. Never call these clients.
export const places: { name: string; logo: string; ratio: number; size?: number }[] = [
  { name: 'Gaya', logo: 'logos/gaya.webp', ratio: 1.96 },
  { name: 'inmind.ai', logo: 'logos/inmind.svg', ratio: 3.91 },
  { name: 'BMW Group', logo: 'logos/bmw.svg', ratio: 1 },
  { name: 'Lebanese American University', logo: 'logos/lau.webp', ratio: 2.4, size: 1.5 },
];

// Certifications, each with its badge in public/badges.
export const certifications = [
  { name: 'Claude Certified Architect, Foundations', issuer: 'Anthropic', badge: 'badges/claude-certified-architect.png' },
  { name: 'Certified Professional, Agentic AI', issuer: 'NVIDIA', badge: 'badges/nvidia-agentic-ai.png' },
  { name: 'Azure AI Engineer Associate', issuer: 'Microsoft', badge: 'badges/microsoft-azure-ai-engineer.svg' },
];

// `id` picks the project's drawing (src/sections/Projects.tsx, ART).
export type ProjectId = 'avatar' | 'helin' | 'quantum';

const en = {
  dir: 'ltr' as 'ltr' | 'rtl',
  name: 'Kevin Aoun',
  meta: {
    title: 'Kevin Aoun, AI consultant and engineer in Beirut',
    description: 'Kevin Aoun is an AI engineer in Beirut. He helps companies cut their AI bill, decide where AI is worth it, and build it. The first 30-minute call is free.',
  },
  nav: { label: 'Sections', offer: 'What I do', work: 'Work', faq: 'FAQ', call: 'Book a call', top: 'back to the top', skip: 'Skip the story', toLight: 'Switch to light theme', toDark: 'Switch to dark theme' },
  // The offer selects a path. The other calls to action open the calendar.
  cta: { open: "Say less. Let's meet", offer: 'That’s us', process: 'Start with the free call', faq: 'Ask me on a call' },

  open: {
    credentials: 'Certified by Anthropic, NVIDIA & Microsoft',
    setup: 'Apparently, AI can do your job.',
    title: 'Which part do you wish it would?',
    text: "I help businesses figure out what to automate, what it'll cost, and whether it's worth it. Then I build it.",
  },

  offer: {
    intro: 'Here’s how I can help.',
    previous: 'Previous slide', next: 'Next slide',
    options: [
      {
        id: 'bill' as OfferId, topic: 'AI costs', question: 'Why did our AI bill jump?',
        you: 'Our AI bill jumped and nobody can say why.',
        me: 'I find what’s eating the money and what you can cut without making the product worse.',
      },
      {
        id: 'plan' as OfferId, topic: 'First steps', question: 'Where would AI help us?',
        you: 'We want to use AI but don’t know where to start.',
        me: 'You get a written plan: what to build first, what it costs, and what to leave alone.',
      },
      {
        id: 'build' as OfferId, topic: 'Automation', question: 'Who has time to build it?',
        you: 'We know what we want automated. Nobody here has time to build it.',
        me: 'You know what to automate. I check that it’s worth doing, then build it with your team.',
      },
    ],
    aside: {
      id: null, topic: 'AI everywhere', question: 'We want AI everywhere.',
      me: 'Don’t book a call. But keep scrolling, you’ll enjoy the animations.',
    },
  },

  work: {
    title: 'Talk is cheap',
    subtitle: 'Here are the results I achieved at companies I worked with.',
    results: [
      { place: 'Gaya', stat: '23× faster, 98% cheaper', text: 'I used a script instead of an AI agent to fill out forms in AMS360 and HawkSoft.' },
      { place: 'BMW Group', stat: '25,000+ queries a day', text: 'I built the pipeline using a local language model.' },
      { place: 'inmind.ai', stat: '37% lower hosting costs', text: 'I cut what clients paid to host their AI.' },
    ],
  },

  time: {
    intro: 'Let’s see what this is costing you.',
    example: 'Example. Change either number.',
    change: 'Change topic',
    less: 'Decrease', more: 'Increase',
    bill: {
      first: 'Monthly increase ($)', second: 'Months',
      unit: (_n: number) => '', context: 'in extra AI spend at this rate.', urgency: 'Check before the next bill.',
      action: 'Review my AI bill',
      note: (a: number, b: number) => `My AI bill went up by $${a} a month. I’m looking at the next ${b} ${b === 1 ? 'month' : 'months'}.`,
    },
    plan: {
      first: 'Engineers', second: 'Weeks to build',
      unit: (n: number): string => n === 1 ? 'workweek' : 'workweeks', context: 'of engineering time at risk.', urgency: 'Test the idea before you build.',
      action: 'Check my idea',
      note: (a: number, b: number) => `I’m considering a ${b}-week build with ${a} ${a === 1 ? 'engineer' : 'engineers'}.`,
    },
    build: {
      first: 'People', second: 'Hours each / week',
      unit: (n: number): string => n === 1 ? 'hour' : 'hours', context: 'a year on one task, over 48 working weeks.', urgency: 'Next week, it starts again.',
      action: 'Talk through my task',
      note: (a: number, b: number) => `${a === 1 ? 'One person spends' : `${a} people each spend`} about ${b} ${b === 1 ? 'hour' : 'hours'} a week on the same task.`,
    },
  },

  process: {
    title: 'How a project usually goes',
    intro: 'Here’s what working with me actually looks like.',
    steps: [
      { title: 'We talk for 30 minutes', text: 'The call is free. Tell me what’s taking too long or costing too much.' },
      { title: 'I sit with your team', text: 'We walk through a real example and measure what it costs today.' },
      { title: 'We test the simplest fix', text: 'I try it on your examples. We compare the results and decide if it’s worth going further.' },
      { title: 'You decide what to build', text: 'You can take the plan to your team or have me build it. We agree on a price before each step.' },
    ],
    note: 'Every project is different. What counts is the agreement we both sign.',
  },

  projects: {
    title: 'Some of my previous work',
    list: [
      { id: 'avatar' as ProjectId, name: 'Live avatar', kind: 'Voice AI', text: 'A talking avatar you can have a live conversation with, and it can call tools while you talk. Built at inmind.' },
      { id: 'helin' as ProjectId, name: 'HELIN', kind: 'Brain-computer interface', text: 'One pre-trained EEG model with a small adapter for each task, from motor imagery to epilepsy detection and gaming.' },
      { id: 'quantum' as ProjectId, name: 'Quantum state preparation', kind: 'Research, with BMW Group', text: 'A neural network that predicts the circuit for loading data into a quantum state in one go.' },
    ],
    show: 'Show',
  },

  faq: {
    intro: 'Still have some questions?',
    title: 'FAQs',
    list: [
      { q: 'What does it cost?', a: 'The call is free. After that it depends on the job, and any number I put here would be wrong for you. You see a price in writing before each step, and you decide then.' },
      { q: 'Do we need a brief?', a: 'No. Start with what’s slow, expensive or annoying. Working out what to build, or whether to build anything, is part of the job.' },
      { q: 'Does every project need AI?', a: 'No. Sometimes a script or a better spreadsheet does it, and sometimes the right move is to leave it alone. I’d rather tell you that early.' },
      { q: 'Can we get just the plan?', a: 'Yes. Your developers can build from it, and I can answer their questions along the way if you want.' },
      { q: 'How much time do you need?', a: 'Most of it is at the start, usually about an hour with each person who does the work today. After that it’s short check-ins.' },
      { q: 'What happens to our data?', a: 'We agree on that before I see any of it: what I can open, where it stays, and an NDA if you want one. If it can’t leave your machines, I’ve built with models that run locally.' },
      { q: 'What if it doesn’t work?', a: 'That’s what the rough version is for. We test it on your real examples while it’s still small, then decide whether it’s worth going on.' },
    ],
  },

  contact: {
    title: 'Pick a time',
    text: 'Thirty minutes on Google Meet, with me. No slides, and nothing to prepare.',
    times: 'Choose a time zone',
    cities: { 'Asia/Beirut': 'Beirut', 'Europe/Berlin': 'Munich', 'Asia/Dubai': 'Dubai' },
    more: 'More time zones',
    regions: [
      { name: 'Europe', cities: {
        'Europe/London': 'London', 'Europe/Dublin': 'Dublin', 'Europe/Lisbon': 'Lisbon', 'Europe/Paris': 'Paris',
        'Europe/Amsterdam': 'Amsterdam', 'Europe/Zurich': 'Zurich', 'Europe/Madrid': 'Madrid', 'Europe/Rome': 'Rome',
        'Europe/Stockholm': 'Stockholm', 'Europe/Warsaw': 'Warsaw', 'Europe/Athens': 'Athens', 'Europe/Helsinki': 'Helsinki',
        'Europe/Istanbul': 'Istanbul',
      } },
      { name: 'Gulf (GCC)', cities: {
        'Asia/Riyadh': 'Riyadh', 'Asia/Qatar': 'Doha', 'Asia/Kuwait': 'Kuwait City', 'Asia/Bahrain': 'Manama', 'Asia/Muscat': 'Muscat',
      } },
      { name: 'United States', cities: {
        'America/New_York': 'New York · Eastern', 'America/Chicago': 'Chicago · Central', 'America/Denver': 'Denver · Mountain',
        'America/Phoenix': 'Phoenix · Arizona', 'America/Los_Angeles': 'Los Angeles · Pacific',
        'America/Anchorage': 'Anchorage · Alaska', 'Pacific/Honolulu': 'Honolulu · Hawaii',
      } },
    ],
    local: 'Use my time zone',
  },

  booking: {
    loading: 'Loading my calendar…',
    failed: 'My calendar didn’t load.',
    onCal: 'Book on cal.com instead',
    zone: 'Times shown in',
    none: 'Nothing free that day.',
    name: 'Your name', email: 'Your email', notes: 'What’s it about? (optional)',
    back: 'Pick another time',
    confirm: 'Book it', sending: 'Booking…',
    unsure: 'I couldn’t confirm that booking. Check your email before trying again, or use cal.com.',
    taken: 'That time was just taken. Pick another one.',
    done: 'You’re booked.', doneText: 'The invitation is on its way to',
  },

  footer: {
    line: 'Kevin Aoun, AI engineer in Beirut', note: 'I can’t help engineering everything around me, even the colour spaces on this website.',
    profiles: 'Contact and links',
  },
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
  nav: { label: 'الأقسام', offer: 'شو بعمل', work: 'شغلي', faq: 'أسئلة', call: 'احجز مكالمة', top: 'رجاع لفوق', skip: 'تخطّى القصة', toLight: 'الوضع الفاتح', toDark: 'الوضع الغامق' },
  cta: { open: 'وصلت. خلّينا نلتقي', offer: 'هيدي حالتنا', process: 'منبلّش بمكالمة ببلاش', faq: 'اسألني بمكالمة' },

  open: {
    credentials: 'شهادات من Anthropic وNVIDIA وMicrosoft',
    setup: 'بيقولوا الـ AI بيقدر يعمل شغلك.',
    title: 'أيّ جزء بتتمنّى يعملو عنّك؟',
    text: 'بساعد الشركات تحدّد شو تخلّيه يصير أوتوماتيك، قدّيش بيكلّف، وإذا بيستاهل. وبعدين بنفّذه.',
  },

  offer: {
    intro: 'هيك فيّي ساعدك.',
    previous: 'الشريحة السابقة', next: 'الشريحة التالية',
    options: [
      {
        id: 'bill', topic: 'الكلفة', question: 'ليش زادت فاتورة الـ AI؟',
        you: 'فاتورة الـ AI نطّت وما حدا عارف ليش.',
        me: 'بلاقي شو عم ياكل المصاري، وشو فيك توفّر من دون ما يتراجع المنتج.',
      },
      {
        id: 'plan', topic: 'أول خطوة', question: 'وين بيفيدنا الـ AI؟',
        you: 'بدّي إستعمل AI بس مش عارف من وين بلّش.',
        me: 'بتوصلك خطة مكتوبة: شو منعمل بالأول، قدّيش بيكلّف، وشو منتركه متل ما هو.',
      },
      {
        id: 'build', topic: 'الأتمتة', question: 'مين عنده وقت يبنيها؟',
        you: 'عارف شو بدّي يصير أوتوماتيك، بس ما حدا عنّا فاضي يعمله.',
        me: 'بتعرفوا شو بدكن يصير أوتوماتيك. بتأكّد إنّه بيستاهل، وبعدين ببنيه مع فريقكن.',
      },
    ],
    aside: {
      id: null, topic: 'AI بكل شي', question: 'بدّي AI بكل شي.',
      me: 'ما تحجز مكالمة. بس كمّل نزول، رح تعجبك الرسوم.',
    },
  },

  work: {
    title: 'الحكي ببلاش',
    subtitle: 'هيدي نتايج حقّقتها بشركات اشتغلت معها.',
    results: [
      { place: 'Gaya', stat: 'أسرع 23 مرّة، وأرخص 98%', text: 'استعملت سكريبت بدل AI agent لتعبئة الاستمارات بـ AMS360 وHawkSoft.' },
      { place: 'BMW Group', stat: 'أكتر من 25,000 طلب بالنهار', text: 'بنيت النظام على نموذج لغوي محلّي.' },
      { place: 'inmind.ai', stat: 'كلفة الاستضافة أقلّ بـ 37%', text: 'خفّضت فاتورة استضافة الـ AI عند العملاء.' },
    ],
  },

  time: {
    intro: 'خلّينا نشوف قدّيش عم تكلّفك.',
    example: 'هيدا مثال. فيك تغيّر الرقمين.',
    change: 'غيّر الموضوع',
    less: 'نقّص', more: 'زيد',
    bill: {
      first: 'الزيادة بالشهر ($)', second: 'عدد الأشهر',
      unit: () => '', context: 'زيادة عَ فاتورة الـ AI بهالمعدّل.', urgency: 'راجعها قبل الفاتورة الجايي.',
      action: 'نراجع الفاتورة',
      note: (a, b) => `زادت فاتورة الـ AI عندي $${a} بالشهر. عدد الأشهر اللي عم إحسُبها: ${b}.`,
    },
    plan: {
      first: 'عدد المهندسين', second: 'أسابيع التنفيذ',
      unit: (n) => n >= 3 && n <= 10 ? 'أسابيع' : 'أسبوع', context: 'من وقت المهندسين ممكن تروح عالفاضي.', urgency: 'جرّب الفكرة قبل ما تبلّش.',
      action: 'نراجع الفكرة',
      note: (a, b) => `عم فكّر بمشروع. عدد المهندسين: ${a}. عدد الأسابيع: ${b}.`,
    },
    build: {
      first: 'عدد الأشخاص', second: 'ساعات كل واحد بالأسبوع',
      unit: () => 'ساعة', context: 'بالسنة عَ شغلة وحدة، عَ أساس 48 أسبوع شغل.', urgency: 'والأسبوع الجايي بتنعاد.',
      action: 'نحكي عن هالشغلة',
      note: (a, b) => `في شغلة عم تتكرّر. عدد اللي عم يعملوها: ${a}. ساعات كل واحد بالأسبوع: ${b}.`,
    },
  },

  process: {
    title: 'كيف بيمشي المشروع عادةً',
    intro: 'هيك بيكون الشغل معي عَ أرض الواقع.',
    steps: [
      { title: 'منحكي 30 دقيقة', text: 'المكالمة ببلاش. بتخبّرني شو عم ياخد وقت أو يكلّف أكتر من اللزوم.' },
      { title: 'بقعد مع فريقك', text: 'منمشي بمثال حقيقي ومنقيس قدّيش عم يكلّفكن اليوم.' },
      { title: 'منجرّب أبسط حلّ', text: 'بجرّبه عَ أمثلتكن. منقارن النتيجة ومنقرّر إذا بتحرز نكمّل.' },
      { title: 'بتقرّر شو بدّك تنفّذ', text: 'فريقك فيو ينفّذ الخطّة، أو بنفّذها أنا. منتّفق عَ السعر قبل كل خطوة.' },
    ],
    note: 'كل مشروع غير. واللي بيلزمنا هو الاتفاق اللي منمضيه سوا.',
  },

  projects: {
    title: 'شوي من شغلي',
    list: [
      { id: 'avatar', name: 'أفاتار بيحكي لايف', kind: 'Voice AI', text: 'أفاتار فيك تحكي معه لايف، وبيقدر يستعمل أدوات وهو عم يحكي معك. عملته بـ inmind.' },
      { id: 'helin', name: 'HELIN', kind: 'بين الدماغ والكمبيوتر', text: 'موديل EEG واحد مدرّب من قبل، مع إضافة زغيرة لكل مهمة، من تخيّل الحركة لكشف الصرع والألعاب.' },
      { id: 'quantum', name: 'تحضير حالات كمّية', kind: 'بحث مع BMW Group', text: 'شبكة عصبية بتتوقّع بمرّة وحدة الـ circuit اللي بتحمّل الداتا بحالة كمّية.' },
    ],
    show: 'فرجيني',
  },

  faq: {
    intro: 'بعد عندك أسئلة؟',
    title: 'أسئلة شائعة',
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
    times: 'نقّي التوقيت',
    cities: { 'Asia/Beirut': 'بيروت', 'Europe/Berlin': 'ميونخ', 'Asia/Dubai': 'دبي' },
    more: 'توقيت مدن تانية',
    regions: [
      { name: 'أوروبا', cities: {
        'Europe/London': 'لندن', 'Europe/Dublin': 'دبلن', 'Europe/Lisbon': 'لشبونة', 'Europe/Paris': 'باريس',
        'Europe/Amsterdam': 'أمستردام', 'Europe/Zurich': 'زيورخ', 'Europe/Madrid': 'مدريد', 'Europe/Rome': 'روما',
        'Europe/Stockholm': 'ستوكهولم', 'Europe/Warsaw': 'وارسو', 'Europe/Athens': 'أثينا', 'Europe/Helsinki': 'هلسنكي',
        'Europe/Istanbul': 'إسطنبول',
      } },
      { name: 'دول الخليج', cities: {
        'Asia/Riyadh': 'الرياض', 'Asia/Qatar': 'الدوحة', 'Asia/Kuwait': 'مدينة الكويت', 'Asia/Bahrain': 'المنامة', 'Asia/Muscat': 'مسقط',
      } },
      { name: 'الولايات المتحدة', cities: {
        'America/New_York': 'نيويورك · الشرقي', 'America/Chicago': 'شيكاغو · الوسط', 'America/Denver': 'دنفر · الجبلي',
        'America/Phoenix': 'فينيكس · أريزونا', 'America/Los_Angeles': 'لوس أنجلوس · الهادئ',
        'America/Anchorage': 'أنكوريج · ألاسكا', 'Pacific/Honolulu': 'هونولولو · هاواي',
      } },
    ],
    local: 'رجّع توقيتي',
  },

  booking: {
    loading: 'عم حمّل مواعيدي…',
    failed: 'مواعيدي ما حمّلت.',
    onCal: 'احجز من cal.com',
    zone: 'المواعيد بتوقيت',
    none: 'ما في شي فاضي بهالنهار.',
    name: 'اسمك', email: 'إيميلك', notes: 'عن شو؟ (إذا بدّك)',
    back: 'نقّي وقت تاني',
    confirm: 'احجزه', sending: 'عم إحجز…',
    unsure: 'ما قدرت إتأكّد من الحجز. شوف إيميلك قبل ما تجرّب مرّة تانية، أو احجز من cal.com.',
    taken: 'هالوقت راح هلّق. نقّي وقت تاني.',
    done: 'تمّ الحجز.', doneText: 'الدعوة واصلة على',
  },

  footer: {
    line: 'كيفن عون، مهندس AI ببيروت', note: 'ما فيّي وقّف هندس كل شي حواليّي، حتى ألوان هالموقع.',
    profiles: 'التواصل والروابط',
  },
};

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
