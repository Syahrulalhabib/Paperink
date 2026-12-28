import { useScrollReveal } from '../hooks/useScrollReveal';
import { defaultContent } from '../data/defaultContent';
import { getValueIcon, renderMultiline } from '../utils/icons';
import './Values.css';

function ValueCard({ item, delay }) {
  const ref = useScrollReveal();
  return (
    <div className={`value-card reveal ${delay}`} ref={ref}>
      <div className="value-card__icon">{getValueIcon(item.icon)}</div>
      <h3 className="value-card__title">{item.title}</h3>
      <p className="value-card__desc">{item.desc}</p>
    </div>
  );
}

export default function Values() {
  const values = defaultContent.values;
  const items = values.items || [];
  const headRef = useScrollReveal();

  return (
    <section className="section values" id="values">
      <div className="container">
        <div className="sec-head reveal" ref={headRef}>
          {values.tag && <div className="sec-tag">{values.tag}</div>}
          <h2 className="sec-title">{renderMultiline(values.title)}</h2>
          {values.subtitle && <p className="sec-sub">{renderMultiline(values.subtitle)}</p>}
        </div>
        <div className="values__grid">
          {items.map((item, i) => (
            <ValueCard key={item.id || `${item.title}-${i}`} item={item} delay={`d${(i % 5) + 1}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
