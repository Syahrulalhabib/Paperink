import { useScrollReveal } from '../hooks/useScrollReveal';
import { useData } from '../context/DataContext';
import { buildWaUrl } from '../data/defaultContent';
import { sanitizeHref } from '../utils/sanitize';
import { renderMultiline } from '../utils/icons';
import './CTABanner.css';

export default function CTABanner() {
  const { data } = useData();
  const cta = data.ctaBanner || {};
  const ref = useScrollReveal();
  const waHref = sanitizeHref(buildWaUrl(data.site?.whatsappNumber, cta.primaryWaText));

  const handleSecondaryClick = () => {
    const target = (cta.secondaryTarget || '#produk').trim();
    if (target.startsWith('#')) {
      const el = document.querySelector(target);
      if (el) {
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 80;
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - navH, behavior: 'smooth' });
      }
    } else if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section className="cta-banner" id="cta">
      <div className="container cta-banner__inner reveal" ref={ref}>
        {cta.tag && <div className="cta-banner__tag">{cta.tag}</div>}
        <h2 className="cta-banner__title">
          {renderMultiline(cta.title)}
        </h2>
        {cta.subtitle && (
          <p className="cta-banner__sub">
            {renderMultiline(cta.subtitle)}
          </p>
        )}
        <div className="cta-banner__actions">
          {cta.primaryLabel && (
            <a href={waHref} className="btn btn-accent btn-xl" target="_blank" rel="noopener noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.52 3.48A11.93 11.93 0 0 0 12 0C5.37 0 0 5.37 0 12c0 2.11.55 4.16 1.6 5.97L0 24l6.22-1.56A11.94 11.94 0 0 0 12 24c6.63 0 12-5.37 12-12 0-3.2-1.25-6.22-3.48-8.52ZM12 22c-1.85 0-3.66-.5-5.23-1.44l-.37-.22-3.69.92.97-3.6-.24-.38A9.93 9.93 0 0 1 2 12C2 6.48 6.48 2 12 2c2.66 0 5.16 1.04 7.04 2.93A9.93 9.93 0 0 1 22 12c0 5.52-4.48 10-10 10Z" />
              </svg>
              {cta.primaryLabel}
            </a>
          )}
          {cta.secondaryLabel && (
            <button type="button" className="btn btn-outline" onClick={handleSecondaryClick}>
              {cta.secondaryLabel}
            </button>
          )}
        </div>
        {cta.infoText && <p className="cta-banner__info">{cta.infoText}</p>}
      </div>
    </section>
  );
}
