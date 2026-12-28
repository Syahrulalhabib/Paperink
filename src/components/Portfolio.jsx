import { useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useData } from '../context/DataContext';
import { sanitizeImageSrc, sanitizeHref, syncPortfolioTabs } from '../utils/sanitize';
import { renderMultiline } from '../utils/icons';
import './Portfolio.css';

const ImgIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
  </svg>
);

function PortfolioItem({ item }) {
  const safeSrc = sanitizeImageSrc(item.img);
  return (
    <div className="portfolio-item">
      {safeSrc ? (
        <img
          src={safeSrc}
          alt={item.label}
          className="portfolio-item__img"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            if (e.currentTarget.nextElementSibling) {
              e.currentTarget.nextElementSibling.classList.add('show');
            }
          }}
        />
      ) : null}
      <div className={`portfolio-item__fallback${!safeSrc ? ' show' : ''}`}>
        <ImgIcon />
        <span>{item.label}</span>
      </div>
      <div className="portfolio-item__label">{item.label}</div>
    </div>
  );
}

export default function Portfolio() {
  const { data } = useData();
  const portfolio = data.portfolio || {};
  const rawTabs = portfolio.tabs || [];
  const items = portfolio.items || [];
  const igCard = portfolio.igCard || {};

  const tabs = ['Semua', ...syncPortfolioTabs(rawTabs, items)];

  const [active, setActive] = useState('Semua');
  const activeTab = tabs.includes(active) ? active : 'Semua';
  const headRef = useScrollReveal();
  const filtered = activeTab === 'Semua'
    ? items
    : items.filter((i) => (i?.tab || '').trim().toLowerCase() === activeTab.toLowerCase());

  return (
    <section className="section portfolio" id="portofolio">
      <div className="container">
        <div className="sec-head reveal" ref={headRef}>
          {portfolio.tag && <div className="sec-tag">{portfolio.tag}</div>}
          <h2 className="sec-title">{renderMultiline(portfolio.title)}</h2>
          {portfolio.subtitle && <p className="sec-sub">{renderMultiline(portfolio.subtitle)}</p>}
        </div>

        <div className="portfolio__tabs">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              className={`portfolio__tab${activeTab === t ? ' active' : ''}`}
              onClick={() => setActive(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className={`portfolio__grid${activeTab === 'Semua' ? ' portfolio__grid--featured' : ''}`}>
          {filtered.map((item, idx) => (
            <PortfolioItem key={item.id || `${item.label}-${idx}`} item={item} />
          ))}
          {igCard.enabled !== false && (
            <a
              href={sanitizeHref(igCard.href)}
              target="_blank"
              rel="noopener noreferrer"
              className="portfolio-item portfolio-item--cta"
            >
              <div className="portfolio-item__cta-content">
                <div className="portfolio-item__cta-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </div>
                {igCard.tag && <span className="portfolio-item__cta-tag">{igCard.tag}</span>}
                {igCard.title && <span className="portfolio-item__cta-title">{igCard.title}</span>}
                {igCard.handle && <span className="portfolio-item__cta-link">{igCard.handle} &rarr;</span>}
              </div>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
