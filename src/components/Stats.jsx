import { useScrollReveal } from '../hooks/useScrollReveal';
import { useData } from '../context/DataContext';
import { renderMultiline } from '../utils/icons';
import './Stats.css';

export default function Stats() {
  const { data } = useData();
  const stats = data.stats || {};
  const tickerData = stats.ticker || [];
  const ticker = [...tickerData, ...tickerData];
  const headRef = useScrollReveal();

  return (
    <section className="stats" id="why-us">
      <div className="container">
        <div className="stats__head reveal" ref={headRef}>
          {stats.tag && <div className="stats__tag">{stats.tag}</div>}
          <h2 className="stats__title">{renderMultiline(stats.title)}</h2>
          {stats.subtitle && <p className="stats__sub">{renderMultiline(stats.subtitle)}</p>}
        </div>
      </div>

      {ticker.length > 0 && (
        <div className="stats__ticker-wrap">
          <div className="stats__ticker">
            {ticker.map((item, i) => (
              <div className="stats__ticker-item" key={`${item.id || item.num}-${i}`}>
                <span className="stats__ticker-dot" />
                <span className="stats__ticker-num">{item.num}</span>
                <span className="stats__ticker-label">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
