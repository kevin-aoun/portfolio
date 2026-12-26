// Kevin's real calendar in the page's own colours: a day, a time, then a name and an email. If anything fails, the
// same booking is one link away on cal.com.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { arSA, enUS } from 'react-day-picker/locale';
import { copy, person, type Lang } from '../content';
import { book, calLink, dayKey, freeSlots, groupSlots, zone } from '../lib/cal';
import { useChoice } from '../lib/choice';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

// Lebanese month names, as on the rest of the page: the calendar library only has the Saudi ones.
const arDate = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('ar-LB-u-nu-latn', o);
const arMonth = (d: Date) => arDate(d, { month: 'long', year: 'numeric' });
const AR_WORDS = {
  formatters: { formatCaption: arMonth },
  labels: {
    labelGrid: arMonth,
    labelDayButton: (d: Date, m: { today?: boolean; selected?: boolean }) => `${m.today ? 'اليوم، ' : ''}${arDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${m.selected ? '، محدد' : ''}`,
  },
};

const DAYS = 45; // how far ahead the calendar looks

function extraCity(lang: Lang, timeZone: string) {
  for (const region of copy[lang].contact.regions) {
    const cities: Record<string, string | undefined> = region.cities;
    if (cities[timeZone]) return cities[timeZone];
  }
}

function Clocks({ lang, timeZone, select }: { lang: Lang; timeZone: string; select: (zone: string) => void }) {
  const t = copy[lang].contact;
  const [now, setNow] = useState<number>();
  const clocks = useMemo(() => Object.entries(t.cities).map(([id, city]) => ({
    id, city, clock: new Intl.DateTimeFormat('en-GB', { timeZone: id, hour: '2-digit', minute: '2-digit' }),
  })), [t]);
  useEffect(() => {
    let timer: number;
    function tick() {
      const stamp = Date.now();
      setNow(stamp);
      timer = window.setTimeout(tick, 60000 - stamp % 60000);
    }
    tick();
    return () => clearTimeout(timer);
  }, []);
  if (!now) return null;
  return (
    <div className="zones" role="group" aria-label={t.times}>
      <p>{t.times}</p>
      <div className="city-clocks">
        {clocks.map(({ id, city, clock }) => (
          <button key={id} type="button" aria-pressed={timeZone === id} onClick={() => select(id)}>
            <span>{city}</span><time dir="ltr">{clock.format(now)}</time>
          </button>
        ))}
      </div>
      <Select dir={copy[lang].dir} value={extraCity(lang, timeZone) ? timeZone : ''} onValueChange={select}>
        <SelectTrigger className="zone-select" aria-label={t.more}>
          <SelectValue placeholder={t.more} />
        </SelectTrigger>
        <SelectContent className="zone-menu" data-pal="ice" sideOffset={6} collisionPadding={{ top: 72, bottom: 12 }}>
          {t.regions.map(({ name, cities }) => (
            <SelectGroup key={name}>
              <SelectLabel className="zone-region">{name}</SelectLabel>
              {Object.entries(cities).map(([id, city]) => <SelectItem key={id} value={id}>{city}</SelectItem>)}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      {timeZone !== zone() && <button className="zone-reset" type="button" onClick={() => select(zone())}>{t.local}</button>}
    </div>
  );
}

export function Booking({ lang }: { lang: Lang }) {
  const t = copy[lang].contact;
  const [timeZone, setTimeZone] = useState(zone);
  return (
    <div className="split">
      <div className="split-head">
        <h2 id="contact-title"><a href={person.call} target="_blank" rel="noopener">{t.title}</a></h2>
        <p className="lead">{t.text}</p>
        <Clocks lang={lang} timeZone={timeZone} select={setTimeZone} />
      </div>
      <Schedule lang={lang} timeZone={timeZone} />
    </div>
  );
}

// DayPicker uses local calendar dates. Only convert the day label, never the appointment itself.
const calendarDay = (key: string) => new Date(`${key}T12:00:00`);

function Schedule({ lang, timeZone }: { lang: Lang; timeZone: string }) {
  const t = copy[lang].booking, dir = copy[lang].dir;
  const root = useRef<HTMLDivElement>(null), head = useRef<HTMLParagraphElement>(null), taken = useRef<HTMLParagraphElement>(null);
  const [starts, setStarts] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [anchor, setAnchor] = useState<string>();
  const { days: slots, date } = useMemo(() => groupSlots(starts ?? [], timeZone), [starts, timeZone]);
  const selected = anchor ?? starts?.[0];
  const day = selected && date.format(new Date(selected));
  const [start, setStart] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'taken' | 'unsure'>('idle');
  const [sentTo, setSentTo] = useState('');
  const [round, setRound] = useState(0); // asks the calendar again after a time turns out to be taken

  // Each step replaces what had the focus, so the focus is handed to what comes next; otherwise a keyboard or a
  // screen reader falls back to the top of the page.
  const next = useRef<'head' | 'times' | 'taken' | null>(null), last = useRef<string | null>(null);
  useEffect(() => {
    if (next.current === 'head' && head.current) { head.current.focus(); next.current = null; }
    if (next.current === 'taken' && taken.current) { taken.current.focus(); next.current = null; }
    if (next.current === 'times' && starts) {
      const list = [...root.current!.querySelectorAll<HTMLElement>('.time')];
      (list.find((b) => b.dataset.at === last.current) ?? list[0] ?? root.current!.querySelector<HTMLElement>('.rdp-day [tabindex="0"]'))?.focus();
      next.current = null;
    }
  });

  // The calendar is asked only once the visitor is getting near it, and opens on the first free day.
  useEffect(() => {
    const stop = new AbortController();
    const load = () => freeSlots(new Date(), DAYS, stop.signal).then((s) => {
      setStarts(s);
      setAnchor((old) => old && s.includes(old) ? old : s[0]);
    }).catch(() => { if (!stop.signal.aborted) setFailed(true); });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '1200px 0px' });
    io.observe(root.current!);
    return () => { io.disconnect(); stop.abort(); };
  }, [round]);

  // What they already told the page, offered as the note's first draft: visible, and theirs to change.
  const { offer, estimate } = useChoice();
  const draft = useMemo(() => [
    offer && copy[lang].offer.options.find((o) => o.id === offer)!.you,
    estimate && copy[lang].time[offer ?? 'build'].note(estimate.first, estimate.second),
  ].filter(Boolean).join('\n'), [offer, estimate, lang]);

  const locale = lang === 'ar' ? 'ar-LB-u-nu-latn' : 'en-US';
  const clock = useMemo(() => new Intl.DateTimeFormat(locale, { timeZone, hour: 'numeric', minute: '2-digit' }), [locale, timeZone]);
  const time = (iso: string) => clock.format(new Date(iso));
  const long = (iso: string) => new Date(iso).toLocaleDateString(locale, { timeZone, weekday: 'long', day: 'numeric', month: 'long' });
  const times = day ? slots[day] ?? [] : [];
  const city = Object.entries(copy[lang].contact.cities).find(([id]) => id === timeZone)?.[1] ?? extraCity(lang, timeZone) ?? timeZone.replace(/_/g, ' ');
  const today = calendarDay(date.format(new Date()));

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!start || state === 'sending') return;
    const f = new FormData(e.currentTarget), email = String(f.get('email')).trim();
    setState('sending');
    const result = await book({ start, lang, email, timeZone, name: String(f.get('name')).trim(), notes: String(f.get('notes')).trim() });
    setSentTo(email);
    setState(result);
    if (result === 'done') next.current = 'head';
    if (result === 'taken') { next.current = 'taken'; setStart(null); setRound((r) => r + 1); }
  }

  const out = (at?: string) => <a className="book-out" href={calLink(at)} target="_blank" rel="noopener">{t.onCal}</a>;

  if (state === 'done' && start) return (
    <div ref={root} className="book book-done" role="status">
      <p className="book-big" ref={head} tabIndex={-1}>{t.done}</p>
      <p>{long(start)}, <bdi>{time(start)}</bdi> · <bdi>{city}</bdi></p>
      <p>{t.doneText} <bdi>{sentTo}</bdi>.</p>
    </div>
  );

  return (
    <div ref={root} className="book" data-choice={offer ?? undefined}>
      {start ? (
        <form className="book-form" onSubmit={send}>
          <p className="book-big" role="status" ref={head} tabIndex={-1}>{long(start)}, <bdi>{time(start)}</bdi> · <bdi>{city}</bdi></p>
          <button type="button" className="book-back" onClick={() => { next.current = 'times'; setStart(null); setState('idle'); }}>{t.back}</button>
          <div className="book-two">
            <div><Label htmlFor="bk-name">{t.name}</Label><Input id="bk-name" name="name" required autoComplete="name" className="field" /></div>
            <div><Label htmlFor="bk-email">{t.email}</Label><Input id="bk-email" name="email" type="email" required autoComplete="email" dir="ltr" className="field" /></div>
          </div>
          <div><Label htmlFor="bk-notes">{t.notes}</Label><Textarea id="bk-notes" name="notes" rows={3} maxLength={1000} defaultValue={draft} className="field field-tall" /></div>
          <Button type="submit" variant="cta" size="cta" aria-disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.confirm}</Button>
          {state === 'unsure' && <p role="alert">{t.unsure} {out(start)}</p>}
        </form>
      ) : failed ? (
        <p role="alert" className="book-wait">{t.failed} {out()}</p>
      ) : !starts ? (
        <p className="book-wait" role="status">{t.loading} {out()}</p>
      ) : (
        <>
          <div className="book-pick">
            <Calendar
              key={timeZone} mode="single" required selected={day ? calendarDay(day) : undefined} onSelect={(d) => setAnchor(slots[dayKey(d)][0])}
              today={today} defaultMonth={day ? calendarDay(day) : today} dir={dir}
              locale={lang === 'ar' ? arSA : enUS} showOutsideDays={false} {...(lang === 'ar' ? AR_WORDS : {})} disabled={(d: Date) => !slots[dayKey(d)]}
              startMonth={today} endMonth={calendarDay(date.format(new Date(starts.at(-1) ?? Date.now())))} className="cal"
            />
            <div className="times" role="group" aria-label={selected && long(selected)}>
              {times.length ? times.map((s) => <Button key={s} variant="outline" className="time" data-at={s} onClick={() => { next.current = 'head'; last.current = s; setAnchor(s); setStart(s); setState('idle'); }}><bdi>{time(s)}</bdi></Button>) : <p>{t.none}</p>}
            </div>
          </div>
          <p className="sr-only" role="status">{selected && `${long(selected)}: ${times.length ? `${time(times[0])} – ${time(times[times.length - 1])}` : t.none}`}</p>
          {state === 'taken' && <p role="alert" ref={taken} tabIndex={-1}>{t.taken}</p>}
          <p className="book-zone" role="status">{t.zone} <bdi>{city}</bdi></p>
        </>
      )}
    </div>
  );
}
