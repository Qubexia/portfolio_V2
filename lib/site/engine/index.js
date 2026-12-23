/* Starts the page once it is on screen. The parts talk to each other through window: LANG, INK, BRIEF, BOTINK, BOTLEAD, BOTMISS. */
import { fill } from '../shell';
import startBot from './bot';
import startBotInk from './botink';
import startInk from './ink';
import startLang from './lang';
import startLetters from './letters';
import startNav from './nav';
import startPages from './pages';

const send = async (path, body) => { const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(path + ' answered ' + r.status) };

/* no motion, or no 3D ink, when the dashboard says so: every part already knows how to live without them */
function calm({ still, flat }) {
  if (still) { const real = window.matchMedia; window.matchMedia = q => /reduced-motion:\s*reduce/.test(q) ? { matches: true, addEventListener() { }, addListener() { } } : real.call(window, q) }
  if (flat) { const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : real.call(this, k, ...a) } }
}

/** `inbox` says where requests go: to the website's server, or to the dashboard while it shows the page. Returns a function that opens an address. */
export function start(data, inbox = { lead: l => send('/api/lead', l), miss: q => send('/api/miss', { q }).catch(() => { }) }) {
  if (window.INK) return;
  calm(data.o.theme ?? {});
  window.CASES = data.cases;
  window.SERVICES = data.services;
  if (data.inbox) { window.BOTLEAD = inbox.lead; window.BOTMISS = inbox.miss }
  fill(data);
  startLang();
  startInk(data.o);
  startNav();
  startLetters();
  const open = startPages(data);
  startBotInk();
  startBot(data);
  return open;
}
