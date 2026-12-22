// Kevin's real calendar in the page's own colours: a day, a time, then a name and an email. If anything fails, the
// same booking is one link away on cal.com.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { arSA, enUS } from 'react-day-picker/locale';
import { copy, type Lang } from '../content';
import { book, calLink, dayKey, freeSlots, zone, type Slots } from '../lib/cal';
import { getChoice, useChoice } from '../lib/choice';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

export function Booking({ lang }: { lang: Lang }) {
  const t = copy[lang].booking, dir = copy[lang].dir;
  const root = useRef<HTMLDivElement>(null), head = useRef<HTMLParagraphElement>(null), taken = useRef<HTMLParagraphElement>(null);
  const [slots, setSlots] = useState<Slots | null>(null);
  const [failed, setFailed] = useState(false);
  const [day, setDay] = useState<Date>();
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
    if (next.current === 'times' && slots) {
      const list = [...root.current!.querySelectorAll<HTMLElement>('.time')];
      (list.find((b) => b.dataset.at === last.current) ?? list[0] ?? root.current!.querySelector<HTMLElement>('.rdp-day [tabindex="0"]'))?.focus();
      next.current = null;
    }
  });

  // The calendar is asked only once the visitor is getting near it, and opens on the first free day.
  useEffect(() => {
    const stop = new AbortController();
    const load = () => freeSlots(new Date(), DAYS, stop.signal).then((s) => {
      setSlots(s);
      const first = Object.keys(s).sort()[0];
      if (first) setDay((d) => (d && s[dayKey(d)] ? d : new Date(`${first}T12:00:00`)));
    }).catch(() => { if (!stop.signal.aborted) setFailed(true); });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '1200px 0px' });
    io.observe(root.current!);
    return () => { io.disconnect(); stop.abort(); };
  }, [round]);

  // What they already told the page, offered as the note's first draft: visible, and theirs to change.
  const { offer, counted, people, hours } = useChoice();
  const draft = useMemo(() => [
    offer && copy[lang].offer.options.find((o) => o.id === offer)!.you,
    counted && t.task(people, hours),
  ].filter(Boolean).join('\n'), [offer, counted, people, hours, lang, t]);

  const locale = lang === 'ar' ? 'ar-LB-u-nu-latn' : 'en-US';
  const time = (iso: string) => new Date(iso).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
  const long = (iso: string) => new Date(iso).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const times = day && slots ? slots[dayKey(day)] ?? [] : [];

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!start || state === 'sending') return;
    const f = new FormData(e.currentTarget), email = String(f.get('email')).trim();
    setState('sending');
    const result = await book({ start, lang, email, name: String(f.get('name')).trim(), notes: String(f.get('notes')).trim() });
    setSentTo(email);
    setState(result);
    if (result === 'done') next.current = 'head';
    if (result === 'taken') { next.current = 'taken'; setStart(null); setRound((r) => r + 1); }
  }

  const out = (at?: string) => <a className="book-out" href={calLink(at)} target="_blank" rel="noopener">{t.onCal}</a>;

  if (state === 'done' && start) return (
    <div ref={root} className="book book-done" role="status">
      <p className="book-big" ref={head} tabIndex={-1}>{t.done}</p>
      <p>{long(start)}, <bdi>{time(start)}</bdi></p>
      <p>{t.doneText} <bdi>{sentTo}</bdi>.</p>
    </div>
  );

  return (
    <div ref={root} className="book" data-choice={getChoice().offer ?? undefined}>
      {start ? (
        <form className="book-form" onSubmit={send}>
          <p className="book-big" ref={head} tabIndex={-1}>{long(start)}, <bdi>{time(start)}</bdi></p>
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
      ) : !slots ? (
        <p className="book-wait" role="status">{t.loading} {out()}</p>
      ) : (
        <>
          <div className="book-pick">
            <Calendar
              mode="single" required selected={day} onSelect={setDay} month={undefined} defaultMonth={day} dir={dir}
              locale={lang === 'ar' ? arSA : enUS} showOutsideDays={false} {...(lang === 'ar' ? AR_WORDS : {})} disabled={(d: Date) => !slots[dayKey(d)]}
              startMonth={new Date()} endMonth={new Date(Date.now() + DAYS * 864e5)} className="cal"
            />
            <div className="times" role="group" aria-label={day ? long(day.toISOString()) : undefined}>
              {times.length ? times.map((s) => <Button key={s} variant="outline" className="time" data-at={s} onClick={() => { next.current = 'head'; last.current = s; setStart(s); setState('idle'); }}><bdi>{time(s)}</bdi></Button>) : <p>{t.none}</p>}
            </div>
          </div>
          <p className="sr-only" role="status">{day && `${long(day.toISOString())}: ${times.length ? `${time(times[0])} – ${time(times[times.length - 1])}` : t.none}`}</p>
          {state === 'taken' && <p role="alert" ref={taken} tabIndex={-1}>{t.taken}</p>}
          <p className="book-zone">{t.zone} <bdi>{zone().replace(/_/g, ' ')}</bdi></p>
        </>
      )}
    </div>
  );
}
