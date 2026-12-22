// The sample plan page (sample-plan/index.html): the site's type and palettes, none of its motion, and one live
// part, the invented firm's costs.
import './styles/fonts.css';
import './styles/app.css';
import './styles/plan.css';
import { hydrateRoot } from 'react-dom/client';
import { GpuCalc } from './islands/GpuCalc';

const el = document.querySelector('[data-island="gpu"]');
if (el) hydrateRoot(el, <GpuCalc />, { identifierPrefix: 'gpu' });
