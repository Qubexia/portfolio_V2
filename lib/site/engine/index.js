import startStudio from './studio';
/* Starts the page once it is on screen. The parts talk to each other through window: LANG, NAV, BRIEF, BOT, BOTLEAD, BOTMISS. */
import { bare } from '../lang';
import { fill } from '../shell';
import { $, root, still } from './base';
import startBot from './bot';
import startCount from './count';
import startForm from './form';
import startLang from './lang';
import startNav from './nav';
import startPages from './pages';
import { watch } from './reveal';
import startReviews from './reviews';
import startScroll from './scroll';
import startSkyline from './skyline';
import startThreads from './threads';

const send = async (path, body) => { const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(path + ' answered ' + r.status) };
const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 900));

/** `inbox` says where requests go: to the website's server, or to the dashboard while it shows the page. Returns a function that opens an address. */
export function start(data, inbox = { lead: (l) => send('/api/lead', l), miss: (q) => send('/api/miss', { q }).catch(() => { }) }) {
  if (window.LANG) return;
  if (data.o.theme?.still) still();
  if (data.inbox) { window.BOTLEAD = (l) => inbox.lead(l).then((r) => { dispatchEvent(new Event('bc:lead')); return r }); window.BOTMISS = inbox.miss }
  startLang();
  /* The home page holds the request form and the questions the assistant reads. A visitor who came in through another page gets it when the browser is free, or at once when something needs it. */
  let ready = false;
  const home = () => {
    if (ready) return;
    ready = true;
    const box = $('#home');
    if (fill(data, 'home')) window.LANG.fill(box);
    startThreads(); startForm(data); startSkyline(data); startReviews(); watch(box);
  };
  startStudio();
  startNav();
  startScroll();
  if (bare(location.pathname) === '/' || root.dataset.preview) home();
  if (data.inbox && !('preview' in root.dataset)) startCount();
  const open = startPages(data, home);
  startBot(data, home);
  if (!ready) idle(home);
  return open;
}
