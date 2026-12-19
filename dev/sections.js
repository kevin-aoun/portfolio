// The bench: the sections after the story, without the 3D stage, in either theme.
import '@fontsource-variable/albert-sans';
import '@fontsource-variable/jetbrains-mono';
import '../src/styles/base.css';
import '../src/styles/sections.css';
import { projectsSection, thinkSection, contactSection, footer } from '../src/sections/render.js';
import { initSections } from '../src/sections/motion.js';
import { initContact } from '../src/contact.js';
import { bindTokenSwitches } from '../src/tokens.js';
import { initTheme } from '../src/theme.js';

document.documentElement.classList.add('js');
document.querySelector('main').insertAdjacentHTML('beforeend', projectsSection() + thinkSection() + contactSection());
document.querySelector('main').insertAdjacentHTML('afterend', footer());
bindTokenSwitches();
initTheme();
initContact();
initSections({ reduced: matchMedia('(prefers-reduced-motion: reduce)').matches });
