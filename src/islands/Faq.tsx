import { copy, type Lang } from '../content';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

// The first answer is open, so it is plain that the rest open too. Every answer is in the page's HTML (forceMount),
// for search engines and for readers without JavaScript; sections.css hides the closed ones.
export function Faq({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <Accordion type="multiple" defaultValue={['0']} dir={t.dir} className="faq-list">
      {t.faq.list.map((f, i) => (
        <AccordionItem key={f.q} value={String(i)} className="faq-item">
          <AccordionTrigger className="faq-q">{f.q}</AccordionTrigger>
          <AccordionContent forceMount className="faq-a">{f.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
