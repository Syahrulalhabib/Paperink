import { useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useData } from '../context/DataContext';
import { renderMultiline } from '../utils/icons';
import './FAQ.css';

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`faq-item${open ? ' open' : ''}`}>
      <button type="button" className="faq-item__btn" onClick={() => setOpen((p) => !p)} aria-expanded={open}>
        <span>{q}</span>
        <span className="faq-item__icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </span>
      </button>
      <div className="faq-item__body">
        <p>{a}</p>
      </div>
    </div>
  );
}

export default function FAQ() {
  const { data } = useData();
  const faq = data.faq || {};
  const faqs = faq.items || [];
  const headRef = useScrollReveal();
  const listRef = useScrollReveal();

  return (
    <section className="section faq" id="faq">
      <div className="container">
        <div className="sec-head reveal" ref={headRef}>
          {faq.tag && <div className="sec-tag">{faq.tag}</div>}
          <h2 className="sec-title">{renderMultiline(faq.title)}</h2>
        </div>
        <div className="faq__list reveal" ref={listRef}>
          {faqs.map((f, i) => (
            <FAQItem key={f.id || i} q={f.q} a={f.a} />
          ))}
        </div>
      </div>
    </section>
  );
}
