# A played-through panel: imagined children of the audience the app is made for play the REAL app in a
# headless browser, and the script writes down what the app did with them.
#
#   python3 tools/panel/panel.py <out_dir> [children=100] [seed=7]      (server: python3 -m http.server 8771 --bind 127.0.0.1)
#   PANEL_BASE=http://127.0.0.1:8772/ python3 tools/panel/panel.py ...   the same children play another copy of the app
#                                                                        (an older version, to compare before and after)
#
# What is real and what is assumed:
#   real     every screen, task, level change, repeat and reward: the bot taps the app's own buttons
#   assumed  the children. Each one is a handful of numbers (PERSONA below): how far he reads, counts and writes,
#            how often he answers before he looked, how many tasks he lasts, how many misses in a row he bears,
#            how readily he asks the voice, which device he holds, who sits next to him.
#            Three guesses about what the screen makes him do are written into the bot (ACT below): a wide
#            "Listen" button is tapped nine times in ten; answers that wait make him tap the speaker (the first
#            time, one child in twenty-five does not find it: three of four of those tap an answer again, the others
#            leave); a speaker that beats again after a miss
#            is tapped as often as one that beats when the task comes up, a speaker that only kept beating half as often.
# So the output is not a study. It answers one kind of question well: "what does this app do to a child like
# that?" (does the first ride find his level, does a child who cannot read find out what a task asks, how often
# is a miss followed by a miss, how many rides until he is bored or lost). It cannot say how many real children
# are like that.
import asyncio, json, math, os, random, sys
from collections import Counter, defaultdict
from playwright.async_api import async_playwright

BASE = os.environ.get('PANEL_BASE', 'http://127.0.0.1:8771/')
WARP = 8          # the app's own waits run this many times faster
DAYS = [0, 1, 3]  # he may come back the next day and two days after that


def personas(n, seed):
    r = random.Random(seed); out = []
    for i in range(n):
        # a nine-year-old who is behind: most read letters or syllables, few read sentences
        band = r.choices(['no letters yet', 'letters', 'syllables', 'words', 'sentences'], [22, 26, 26, 20, 6])[0]
        Lr = {'no letters yet': r.choice([0, 0, 0]), 'letters': r.choice([1, 2, 3]), 'syllables': r.choice([3, 4, 5, 6]), 'words': r.choice([6, 7, 8]), 'sentences': r.choice([9, 10])}[band]
        Lm = r.choices(range(9), [10, 15, 12, 15, 13, 12, 10, 8, 5])[0]
        Lw = max(0, min(5, round(Lr / 2 + r.choice([-1, 0, 0, 1]))))
        att = r.choices(['answers before he looked', 'drifts away', 'steady'], [35, 35, 30])[0]
        imp = {'answers before he looked': r.uniform(.45, .8), 'drifts away': r.uniform(.15, .4), 'steady': r.uniform(.05, .2)}[att]
        stamina = max(5, int(r.gauss({'answers before he looked': 14, 'drifts away': 12, 'steady': 22}[att], 5)))
        tol = {'answers before he looked': r.choice([2, 3, 3, 4]), 'drifts away': r.choice([3, 4, 4, 5]), 'steady': r.choice([4, 5, 6])}[att]
        helpy = r.uniform(.35, .95) * (0.7 if att == 'answers before he looked' else 1)
        dev = r.choices([('small Android phone', 360, 640), ('Android phone', 393, 851), ('large Android phone', 412, 915), ('iPhone', 390, 844), ('tablet upright', 800, 1280), ('tablet sideways', 1280, 800)], [22, 28, 15, 10, 15, 10])[0]
        ctx = r.choices(['alone', 'parent beside', 'others around'], [50, 30, 20])[0]
        out.append(dict(id=i, band=band, Lr=Lr, Lm=Lm, Lw=Lw, att=att, imp=round(imp, 2), stamina=stamina, tol=tol, help=round(helpy, 2), dev=dev[0], w=dev[1], h=dev[2], ctx=ctx,
                        muted=r.random() < 0.10, carlove=r.choices([1.0, 0.6], [75, 25])[0], fav=r.choices([None, 'atelier', 'matematica', 'citire', 'scriere'], [60, 22, 8, 5, 5])[0], seed=seed * 1000 + i))
    return out


# runs before the app's own scripts: the same dice every time, waits made short, and the day he plays on
INIT = """(() => {
  const C = %s;
  let a = C.seed | 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const st = window.setTimeout.bind(window); window.__st = st; window.setTimeout = (f, ms, ...r) => st(f, (ms || 0) / C.warp, ...r);
  const now = Date.now.bind(Date); Date.now = () => now() + C.day * 864e5;
  window.__fastVoice = true;
})();"""

SETUP = """(P) => {
  let a = (P.seed * 31 + P.session * 977 + 5) | 0;
  const rng = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.__bot = { P, rng, item: null, spk: !!P.spk, gateKnown: !!P.gateKnown, known: P.known || {}, tasks: 0, session: P.session };
}"""

STATE = """() => {
  const PC = window.PCP, R = PC && PC.R;
  const fn = document.querySelector('#fitnow'); if (fn) { fn.click(); return { wait: true }; } // the part he won: he fits it
  if (document.querySelector('.end')) return { end: true, won: !!document.querySelector('.reward.won'), up: !!document.querySelector('.end .lvl'), long: (PC.S.rides || 0) };
  if (R && R.fixing) { const f = document.querySelector('.opt.tapme'); if (f) f.click(); return { wait: true }; } // the answer was shown: he taps it
  if (!R || !R.items || !R.items.length) return { wait: true };
  const it = R.items[R.i]; if (!it || R.locked) return { wait: true };
  const task = document.querySelector('#task'); if (!task || !task.children.length) return { wait: true };
  if (it.kind === 'build' && R.slots && !R.slots.includes(null)) return { wait: true };
  return { ready: true, i: R.i, kind: it.kind };
}"""

# one look at the task on screen and one try at it, the way this child would
ACT = """async () => {
  const B = window.__bot, P = B.P, rnd = B.rng, PC = window.PCP, R = PC.R, it = R.items[R.i];
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)], sl = ms => new Promise(r => window.__st(r, ms));
  const sig = x => 1 / (1 + Math.exp(-x)), quietMode = PC.S.talk !== 'auto';
  if (it.kind === 'teach' || it.kind === 'meet') {
    const sp = q('#replay'), wide = !!q('.t-actions.listen-first'); let heard = !quietMode && !P.muted;
    // the wide button of a card he cannot read is "Listen": nine in ten tap it, also on a silent phone. A child who
    // answers before he looked may drive on before the voice has finished.
    if (!heard && sp && !sp.hidden && wide && rnd() < 0.9) {
      sp.click();
      if (!P.muted && rnd() >= 0.5 * P.imp) { heard = true; B.spk = true; for (let k = 0; k < 80 && q('.t-actions.listen-first'); k++) await sl(25); }
      await sl(30);
    } else if (!heard && sp && !sp.hidden && !wide && !P.muted && rnd() < (B.spk ? P.help : sp.classList.contains('need') ? 0.5 : 0.15) * (1 - 0.6 * P.imp)) { sp.click(); heard = true; B.spk = true; await sl(50); }
    q('#ok').click();
    return { card: it.kind, heard, sub: R.sub, wide };
  }
  const subj = R.work ? 'work' : R.sub, idx = it.level ? PC.LEVELS[it.sub].indexOf(it.level) : -1;
  let st = B.item && B.item.it === it ? B.item : null;
  if (!st) {
    // only a listening choice cannot be done without the voice: a letter to trace is on the screen, a word to build has its picture there
    const key = it.say || it.kind, seen = B.known[key] || 0, needVoice = !!it.hear && it.kind === 'choice';
    const canRead = P.Lr >= 9 ? 0.95 : P.Lr >= 7 ? 0.75 : P.Lr >= 5 ? 0.3 : 0;
    const evident = { road: 0.6, line: 0.5, build: it.hear ? 0.6 : 0.35, trace: 1, choice: it.count ? 0.6 : 0.3 }[it.kind] || 0.3;
    const press = () => { const b = q('#sayBtn'); if (b) b.click(); return !!b; };   // the tap itself, heard or not
    const tap = () => { if (P.muted || !press()) return false; B.spk = true; return true; };   // a tap that lets him hear it
    const waits = !!R.gate && quietMode;   // 6.1: the answers of a listening task wait until the speaker was tapped
    let how = null, heard = false;
    if (!quietMode && !P.muted && (needVoice || R.auto)) { how = 'the voice spoke by itself'; heard = true; }
    else if (P.ctx === 'parent beside' && B.session === 0) { how = 'a parent told him'; heard = needVoice ? tap() : true; if (waits && !heard) press(); }
    else {
      if (!needVoice && seen >= 2) how = 'he knew this kind of task';
      else if (!needVoice && rnd() < canRead) how = 'he read it';
      if (!how) {
        const b = q('#sayBtn'), pulse = b && b.classList.contains('need');
        if (rnd() < (B.spk ? P.help : pulse ? 0.5 : 0.15) * (1 - 0.5 * P.imp) && tap()) { how = 'he tapped the speaker'; heard = true; await sl(40); }
      }
      if (!how && waits) {
        // he taps an answer, nothing happens and the speaker jumps; then he taps the speaker. The first time a few do not find it.
        const o = q('.opt'); if (o) o.click(); await sl(30);
        if (!B.gateKnown && rnd() < 0.04) {
          // he does not see what the speaker has to do with it. Three in four tap an answer once more (in 6.1 that brings the voice); the others leave.
          if (rnd() < 0.75) { const o2 = qa('.opt')[1] || o; if (o2) o2.click(); for (let k = 0; k < 60 && R.gate; k++) await sl(25); }
          if (R.gate) return { stuck: true, kind: it.kind + (R.work ? ':work' : ''), sub: R.sub };
          if (!P.muted) { how = 'the app made him listen first'; heard = true; }
        } else {
          press(); B.gateKnown = true;
          if (!P.muted) { how = 'the app made him listen first'; heard = true; B.spk = true; }
        }
      }
      if (!how && !needVoice && rnd() < evident) how = 'the screen made it plain';
    }
    const understood = needVoice ? heard : !!how;
    if (understood) B.known[key] = seen + 1;
    const Ls = subj === 'citire' ? P.Lr : subj === 'matematica' ? P.Lm : subj === 'scriere' ? P.Lw : 0;
    const g = 1 / (it.kind === 'line' ? 6 : it.kind === 'build' ? 8 : (it.opts ? it.opts.length : 3));
    let p = R.work ? (it.kind === 'choice' ? 0.55 + 0.35 * P.carlove : it.kind === 'road' ? sig(1.4 * (P.Lr - 7) + 1.2) : sig(1.4 * (P.Lw - 3) + 1.2)) : sig(1.4 * (Ls - idx) + 1.2);
    if (it.kind === 'trace') p = 1;
    let pu = g + (1 - g) * p;   // his chance when he knows what is asked
    const hurried = rnd() < P.imp; if (hurried) pu = g + (pu - g) * 0.35;
    pu = g + (pu - g) * Math.max(0.5, 1 - 0.04 * Math.max(0, B.tasks - P.stamina));
    let helped = false;
    if (it.kind === 'road' && understood && !hurried && pu < 0.7 && !P.muted && rnd() < P.help * 0.6) { helped = true; pu = Math.max(pu, 0.9); }
    p = understood ? pu : g;
    st = B.item = { it, p, pu, g, understood, how: how || (needVoice ? 'never heard it' : 'did not know what was asked'), hurried, helped, attempt: 0, idx };
    B.tasks++;
  }
  // after a miss, a child who did not know what was asked may ask the speaker now. In 6.1 the speaker beats again at
  // that moment; before, it only kept beating (listening tasks) or stood still.
  let asked = false;
  if (st.attempt >= 1 && !st.understood && quietMode && !P.muted && !R.locked) {
    const b = q('#sayBtn'), again = typeof window.invite === 'function', pulse = b && b.classList.contains('need');
    if (b && rnd() < (B.spk ? P.help : again ? 0.5 : pulse ? 0.25 : 0.1) * (1 - 0.5 * P.imp)) { b.click(); B.spk = true; st.understood = true; asked = true; await sl(40); }
  }
  st.attempt++;
  // a listening task whose answers still wait: nothing can be tapped until the voice has finished
  for (let k = 0; k < 400 && R.gate; k++) await sl(25);
  if (R.gate) return { err: 'the answers never opened', kind: it.kind + (R.work ? ':work' : ''), sub: R.sub };
  let right = rnd() < (st.attempt === 1 ? st.p : Math.min(0.97, st.understood ? st.pu + 0.3 : st.g * 1.6));
  const pickOpt = () => {
    const o = qa('.opt').filter(b => !b.disabled), ok = o.find(b => b.dataset.id === String(it.ans)), bad = o.filter(b => b !== ok);
    if (!ok) return 'no right option'; if (!right && !bad.length) right = true;
    (right ? ok : bad[Math.floor(rnd() * bad.length)]).click(); return null;
  };
  let err = null;
  if (it.kind === 'choice') err = pickOpt();
  else if (it.kind === 'road') {
    for (let k = 0; k < 60 && !R.roadDone; k++) { const gs = q('#gas'); if (gs) gs.click(); await sl(20); }
    if (!R.roadDone) err = 'road never finished';
    else { if (st.helped && st.attempt === 1) { const ro = q('#readout'); if (ro) ro.click(); await sl(20); } err = pickOpt(); }
  } else if (it.kind === 'line') {
    if (it.mode !== 'find') { for (let k = 0; k < 40 && R.hopsLeft > 0; k++) { const gs = q('#gas'); if (gs) gs.click(); await sl(25); } }
    for (let k = 0; k < 60 && !qa('.stop').some(b => !b.disabled); k++) await sl(25);
    const s = qa('.stop').filter(b => !b.disabled), ok = s.find(b => b.dataset.k === String(it.ans));
    const near = s.filter(b => b !== ok).sort((a, b) => Math.abs(a.dataset.k - it.ans) - Math.abs(b.dataset.k - it.ans)).slice(0, 4);
    if (!ok) err = 'no right stop'; else { if (!right && !near.length) right = true; (right ? ok : near[Math.floor(rnd() * near.length)]).click(); await sl(40); const hb = q('#here'); if (hb && !hb.hidden) hb.click(); }
  } else if (it.kind === 'build') {
    const open = R.slots.map((x, k) => (x == null ? k : -1)).filter(k => k >= 0); let order = open.map(k => it.target[k]);
    if (!right) {
      const o2 = order.slice(); let done = false;
      for (let a = 0; a < o2.length && !done; a++) for (let b = a + 1; b < o2.length && !done; b++) if (o2[a] !== o2[b]) { [o2[a], o2[b]] = [o2[b], o2[a]]; done = true; }
      if (!done) { const free = qa('.tile:not(.used)').map(x => x.textContent), spare = free.find(tx => !order.includes(tx)); if (spare) { o2[0] = spare; done = true; } }
      if (done) order = o2; else right = true;
    }
    for (const want of order) { const b = qa('.tile:not(.used)').find(x => x.textContent === want); if (!b) { err = 'no tile ' + want; break; } b.click(); await sl(15); }
  } else if (it.kind === 'trace') { for (let k = 0; k < 80 && !R.autoTrace; k++) await sl(40); if (R.autoTrace) { R.autoTrace(); right = true; } else err = 'trace never ready'; }
  else if (it.kind === 'horn') { // the plate factory: one honk per syllable; a miss is one honk too many or too few
    const n = right ? +it.ans : Math.max(1, +it.ans + (rnd() < 0.5 ? 1 : -1)), h = q('#horn');
    if (n === +it.ans) right = true;
    for (let k = 0; k < n; k++) { h.click(); await sl(15); } q('#hok').click();
  }
  else err = 'unknown kind ' + it.kind;
  return { kind: it.kind + (R.work ? ':work' : ''), sub: R.sub, idx: st.idx, lv: it.lv, probe: it.probe == null ? null : it.probe, attempt: st.attempt, right, understood: st.understood, how: st.how, hurried: st.hurried, helped: st.helped, hear: !!it.hear, asked, err, say: (it.say || '').slice(0, 60) };
}"""


async def session(ctx, P, k, day, mem, log):
    """One sitting. Returns what happened in it."""
    await ctx.add_init_script(INIT % json.dumps({'seed': P['seed'] * 13 + k, 'warp': WARP, 'day': day}))
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]) if 'no webgl' not in str(e) else None)   # the panel plays without the 3D picture on purpose
    await pg.goto(BASE); await pg.wait_for_selector('.door, .card.pick, #oNext', timeout=40000)
    if mem.get('auto'): await pg.evaluate("() => { const S = window.PCP.S; S.talk = 'auto'; localStorage.setItem('turbo:state', JSON.stringify(S)); }")
    await pg.evaluate(SETUP, dict(P, session=k, spk=mem.get('spk', False), gateKnown=mem.get('gateKnown', False), known=mem.get('known', {}), muted=P['muted'] and not mem.get('unmuted')))
    r = random.Random(P['seed'] * 101 + k)
    out = dict(day=day, rides=0, tasks=0, first=0, shown=0, lost=0, cards=0, cards_heard=0, asked=0, won=0, ups=0, quit=None, hows=Counter(), kinds=Counter(), miss_kinds=Counter(), subs=Counter())
    streak = 0; easy = 0

    async def start():
        # 8.0: the opening once, then a game door of his choice; with a vehicle just finished, he first picks the next one
        while await pg.query_selector('#oNext'): await pg.click('#oNext'); await pg.wait_for_timeout(60)
        if await pg.query_selector('.card.pick'):
            cards = await pg.query_selector_all('.card.pick'); await cards[r.randrange(len(cards))].click()
        await pg.wait_for_selector('.door'); doors = await pg.query_selector_all('.door')
        await doors[r.randrange(len(doors))].click()
    await start()
    idle = 0
    while True:
        st = await pg.evaluate(STATE)
        if st.get('wait'):
            idle += 1
            if idle > 700: out['quit'] = 'the app stood still'; errs.append('stuck'); break
            await pg.wait_for_timeout(25); continue
        idle = 0
        if st.get('end'):
            out['rides'] += 1; out['won'] += 1 if st['won'] else 0; out['ups'] += 1 if st['up'] else 0
            if out['tasks'] >= P['stamina'] and r.random() < 0.85: out['quit'] = 'enough for today'; break
            if easy >= 10 and r.random() < 0.6: out['quit'] = 'bored: everything was too easy'; break
            if out['rides'] >= 3 and P['ctx'] == 'parent beside' and r.random() < 0.6: out['quit'] = 'the parent took the long break the app asked for'; break
            if r.random() > (0.92 if st['won'] else 0.78): out['quit'] = 'stopped after a ride'; break
            if await pg.query_selector('#toshop'): await pg.click('#toshop'); await start()
            else: await pg.click('a[href="#/alege"]'); await pg.wait_for_selector('.card.pick'); await start()
            await pg.wait_for_timeout(40); continue
        a = await pg.evaluate(ACT)
        if a.get('card'):
            out['cards'] += 1; out['cards_heard'] += 1 if a['heard'] else 0; await pg.wait_for_timeout(30); continue
        if a.get('stuck'): out['tasks'] += 1; out['lost'] += 1; out['hows']['never heard it'] += 1; out['quit'] = 'did not find how to go on at answers that waited'; break
        if a.get('err'): errs.append(a['err'] + ' ' + a['kind']); out['quit'] = 'the app stood still'; break
        log.append(dict(a, child=P['id'], s=k))
        tries = 3 if a['kind'].startswith('build') else 2
        if a.get('asked'): out['asked'] += 1
        if a['attempt'] == 1:
            out['tasks'] += 1; out['kinds'][a['kind']] += 1; out['hows'][a['how']] += 1; out['subs'][a['sub']] += 1
            if not a['understood']: out['lost'] += 1
            alone = a['right'] and not a['helped']
            if alone: out['first'] += 1; streak = 0
            else: streak += 1; out['miss_kinds'][a['kind']] += 1
            easy = easy + 1 if (alone and a['idx'] >= 0 and a['idx'] <= {'citire': P['Lr'], 'matematica': P['Lm'], 'scriere': P['Lw']}.get(a['sub'], 99) - 2) else 0
        if not a['right'] and a['attempt'] >= tries: out['shown'] += 1; streak += 0.5
        # he bears one more miss with a parent next to him, and one more on the first day, when everything is new
        if streak >= P['tol'] + (1 if P['ctx'] == 'parent beside' else 0) + (1 if k == 0 else 0):
            out['quit'] = 'gave up after misses in a row'; break
        if out['tasks'] >= int(P['stamina'] * 1.6): out['quit'] = 'wandered off in the middle of a ride'; break
        await pg.wait_for_timeout(25)
    S = await pg.evaluate("() => { const S = window.PCP.S; return { lv: S.lv, placed: S.placed, cars: S.garage.length, rides: S.rides, talk: S.talk || 'ask' }; }")
    b = await pg.evaluate("() => ({ spk: window.__bot.spk, gateKnown: window.__bot.gateKnown, known: window.__bot.known })")
    mem['spk'] = b['spk']; mem['gateKnown'] = b['gateKnown']; mem['known'] = b['known']
    await pg.close()
    out.update(S=S, errs=errs)
    for kk in ('hows', 'kinds', 'miss_kinds', 'subs'): out[kk] = dict(out[kk])
    return out


async def child(browser, P, sem, results, log):
    async with sem:
        ctx = await browser.new_context(viewport={'width': P['w'], 'height': P['h']}, device_scale_factor=1, is_mobile=True, has_touch=True, locale='ro-RO', reduced_motion='reduce')
        mem, ses = {}, []
        r = random.Random(P['seed'] * 7 + 3)
        for k, day in enumerate(DAYS):
            try: s = await session(ctx, P, k, day, mem, log)
            except Exception as e: s = dict(day=day, rides=0, tasks=0, first=0, shown=0, lost=0, won=0, ups=0, cards=0, cards_heard=0, asked=0, quit='the app stood still', errs=[str(e)[:200]], hows={}, kinds={}, miss_kinds={}, subs={}, S=None)
            ses.append(s)
            # between sittings: a parent who watched him get lost turns the voice on; a silent phone gets its sound back
            ok = s['first'] / max(1, s['tasks'])
            if k == 0 and P['ctx'] == 'parent beside' and P['Lr'] < 5 and r.random() < 0.5: mem['auto'] = True
            if P['muted'] and r.random() < 0.6: mem['unmuted'] = True
            back = 0.5 + 0.25 * (s['won'] > 0) + (0.15 if 0.55 <= ok <= 0.92 else 0) - 0.3 * (s['quit'] in ('gave up after misses in a row', 'did not find how to go on at answers that waited')) - 0.2 * (s['quit'] or '').startswith('bored') - 0.25 * (s['lost'] / max(1, s['tasks']) > 0.4) + 0.1 * (P['carlove'] == 1.0)
            s['back'] = round(max(0.05, min(0.97, back)), 2)
            if r.random() > s['back']: break
        await ctx.close()
        results.append(dict(P, sessions=ses, auto=bool(mem.get('auto'))))
        print('.', end='', flush=True)


def pct(a, b): return '%d of %d' % (a, b) if b else 'none'


def report(res, log, out):
    L = []; W = L.append
    n = len(res); first = [c['sessions'][0] for c in res]
    W(f'PANEL: {n} imagined children, each played the real app (up to {len(DAYS)} sittings)')
    W('who they are: ' + ', '.join(f'{v} {k}' for k, v in Counter(c['band'] for c in res).most_common()))
    W('attention:    ' + ', '.join(f'{v} {k}' for k, v in Counter(c['att'] for c in res).most_common()))
    W('device:       ' + ', '.join(f'{v} {k}' for k, v in Counter(c['dev'] for c in res).most_common()))
    W('with whom:    ' + ', '.join(f'{v} {k}' for k, v in Counter(c['ctx'] for c in res).most_common()) + f"; {sum(c['muted'] for c in res)} on a phone with the sound off")
    W('')
    W('FIRST SITTING')
    W(f"  finished the first ride: {sum(s['rides'] >= 1 for s in first)} of {n}; three rides or more: {sum(s['rides'] >= 3 for s in first)}")
    W(f"  finished a vehicle: {sum(s['won'] >= 1 for s in first)} of {n}")
    W('  tasks in the sitting (median): %d; right alone at the first try (median share): %d%%' % (sorted(s['tasks'] for s in first)[n // 2], 100 * sorted(s['first'] / max(1, s['tasks']) for s in first)[n // 2]))
    W('  how it ended: ' + ', '.join(f'{v} {k}' for k, v in Counter(s['quit'] for s in first).most_common()))
    lost = [c for c in res if c['sessions'][0]['lost'] / max(1, c['sessions'][0]['tasks']) > 0.4]
    W(f"  did not know what was asked in more than four tasks of ten: {len(lost)} of {n} ({', '.join(f'{v} {k}' for k, v in Counter(c['band'] for c in lost).most_common())})")
    W(f"    of those, alone: {sum(c['ctx'] != 'parent beside' for c in lost)}; sound off: {sum(c['muted'] for c in lost)}")
    hows = Counter()
    for s in first: hows.update(s['hows'])
    tot = sum(hows.values()); W('  how he came to know what a task asked (all first sittings): ' + ', '.join(f'{k} {100 * v // tot}%' for k, v in hows.most_common()))
    cards = sum(s['cards'] for s in first); W(f"  teaching cards shown: {cards}, heard: {sum(s['cards_heard'] for s in first)}")
    W(f"  asked the speaker after a miss: {sum(s['asked'] for s in first)} times")
    need = [c for c in res if c['Lr'] < 7 and c['ctx'] != 'parent beside' and not c['muted']]
    W(f"  cannot read an instruction yet, plays alone, sound on: {len(need)} children; tapped the speaker at least once in the first sitting: {sum(c['sessions'][0]['hows'].get('he tapped the speaker', 0) + c['sessions'][0]['hows'].get('the app made him listen first', 0) > 0 for c in need)}")
    W('')
    W('BY HOW FAR HE READS (first sitting)')
    for band in ['no letters yet', 'letters', 'syllables', 'words', 'sentences']:
        g = [c for c in res if c['band'] == band]
        if not g: continue
        f = [c['sessions'][0] for c in g]
        W(f"  {band:15s} {len(g):3d} children: right alone {100 * sum(s['first'] for s in f) // max(1, sum(s['tasks'] for s in f)):3d}%, answer shown {100 * sum(s['shown'] for s in f) // max(1, sum(s['tasks'] for s in f)):3d}%, did not know what was asked {100 * sum(s['lost'] for s in f) // max(1, sum(s['tasks'] for s in f)):3d}%, gave up {sum(s['quit'] == 'gave up after misses in a row' for s in f)}, came back the next day {sum(len(c['sessions']) > 1 for c in g)}")
    W('')
    W('BY ATTENTION (first sitting)')
    for att in ['answers before he looked', 'drifts away', 'steady']:
        g = [c for c in res if c['att'] == att]; f = [c['sessions'][0] for c in g]
        W(f"  {att:25s} {len(g):3d} children: rides (median) {sorted(s['rides'] for s in f)[len(f) // 2]}, right alone {100 * sum(s['first'] for s in f) // max(1, sum(s['tasks'] for s in f))}%, gave up {sum(s['quit'] == 'gave up after misses in a row' for s in f)}, wandered off {sum(s['quit'] == 'wandered off in the middle of a ride' for s in f)}")
    W('')
    W('DID THE FIRST RIDES FIND HIS LEVEL (after his last sitting; 0 = exactly where he works at about four right in five)')
    for sub, key in (('citire', 'Lr'), ('matematica', 'Lm'), ('scriere', 'Lw')):
        d = [c['sessions'][-1]['S']['lv'][sub] - c[key] for c in res if c['sessions'][-1]['S'] and c['sessions'][-1]['S']['placed'].get(sub)]
        if d: W(f"  {sub:11s} placed {len(d):3d}: two or more too low {sum(x <= -2 for x in d)}, one too low {sum(x == -1 for x in d)}, right {sum(x == 0 for x in d)}, one above {sum(x == 1 for x in d)}, two or more too high {sum(x >= 2 for x in d)}")
    W('')
    W('COMING BACK')
    W(f"  second sitting: {sum(len(c['sessions']) > 1 for c in res)} of {n}; third: {sum(len(c['sessions']) > 2 for c in res)}")
    W(f"  vehicles built at the end (median): {sorted(c['sessions'][-1]['S']['cars'] for c in res if c['sessions'][-1]['S'])[n // 2]}; rides in all (median): {sorted(sum(s['rides'] for s in c['sessions']) for c in res)[n // 2]}")
    W(f"  parents who turned the voice on after watching: {sum(c['auto'] for c in res)}")
    later = [s for c in res for s in c['sessions'][1:]]
    if later: W('  how later sittings ended: ' + ', '.join(f'{v} {k}' for k, v in Counter(s['quit'] for s in later).most_common()))
    W('')
    W('TASKS (every first try of every sitting)')
    by = defaultdict(lambda: [0, 0, 0])
    for a in log:
        if a['attempt'] == 1: b = by[a['kind'] + (' (listening)' if a['hear'] else '')]; b[0] += 1; b[1] += a['right'] and not a['helped']; b[2] += not a['understood']
    for k, (t, ok, lo) in sorted(by.items(), key=lambda x: -x[1][0]): W(f'  {k:24s} {t:5d} tries, right alone {100 * ok // t:3d}%, did not know what was asked {100 * lo // t:3d}%')
    track = Counter(a['sub'] for a in log if a['attempt'] == 1); W('  tracks: ' + ', '.join(f'{k} {v}' for k, v in track.most_common()))
    errs = [e for c in res for s in c['sessions'] for e in s['errs']]
    W(''); W('ERRORS: ' + (', '.join(sorted(set(errs))[:12]) if errs else 'none'))
    txt = '\n'.join(L); open(os.path.join(out, 'panel.txt'), 'w').write(txt + '\n'); print('\n' + txt)


async def main(out, n, seed):
    os.makedirs(out, exist_ok=True)
    ps = personas(n, seed); res, log = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--disable-webgl', '--disable-webgl2'])   # the learning is what is played here, not the 3D picture
        sem = asyncio.Semaphore(6)
        await asyncio.gather(*[child(b, P, sem, res, log) for P in ps])
        await b.close()
    res.sort(key=lambda c: c['id'])
    json.dump(res, open(os.path.join(out, 'children.json'), 'w'), indent=1, ensure_ascii=False)
    json.dump(log, open(os.path.join(out, 'tries.json'), 'w'), ensure_ascii=False)
    report(res, log, out)

if __name__ == '__main__':
    asyncio.run(main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 100, int(sys.argv[3]) if len(sys.argv) > 3 else 7))
