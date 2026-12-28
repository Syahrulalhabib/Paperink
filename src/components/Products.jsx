import { useEffect, useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useData } from '../context/DataContext';
import { buildWaUrl } from '../data/defaultContent';
import { sanitizeImageSrc, sanitizeHref } from '../utils/sanitize';
import { renderMultiline } from '../utils/icons';
import './Products.css';

function ProductCard({ p, delay, intervalOffset = 0 }) {
  const ref = useScrollReveal();
  const [activeIdx, setActiveIdx] = useState(0);
  const [imgErrors, setImgErrors] = useState({});

  const slides = p.slides || [];
  const hasMultiple = slides.length > 1;
  const safeIdx = slides.length > 0 ? activeIdx % slides.length : 0;

  useEffect(() => {
    if (!hasMultiple) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 3200 + intervalOffset);
    return () => clearInterval(timer);
  }, [hasMultiple, slides.length, intervalOffset]);

  const currentSlide = slides[safeIdx] || { src: '', label: p.name };
  const isCurrentError = !sanitizeImageSrc(currentSlide.src) || imgErrors[safeIdx];

  const handleImgError = (idx) => {
    setImgErrors((prev) => ({ ...prev, [idx]: true }));
  };

  return (
    <article className={`product-card reveal ${delay}`} ref={ref}>
      <div className="product-card__img-wrap">
        {slides.map((slide, idx) => {
          const safeSrc = sanitizeImageSrc(slide.src);
          if (!safeSrc) return null;
          return (
            <img
              key={slide.id || `${slide.src}-${idx}`}
              src={safeSrc}
              alt={`${p.name} - ${slide.label || ''}`}
              className={`product-card__img ${idx === safeIdx && !imgErrors[idx] ? 'active' : ''}`}
              loading="lazy"
              onError={() => handleImgError(idx)}
            />
          );
        })}

        {isCurrentError && (
          <div className="product-card__fallback show">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
            </svg>
            <span className="product-card__fallback-title">{currentSlide.label || p.name}</span>
          </div>
        )}

        {currentSlide.label && (
          <span className="product-card__slide-badge">
            {currentSlide.label}
          </span>
        )}

        {hasMultiple && (
          <div className="product-card__dots">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`product-card__dot ${idx === safeIdx ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                }}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="product-card__info">
        <p className="product-card__cat">{p.cat}</p>
        <h3 className="product-card__name">{p.name}</h3>
        <p className="product-card__variants">{p.variants}</p>
      </div>
    </article>
  );
}

const ChatIcon = ({ className }) => (
  <svg
    className={className}
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

export default function Products() {
  const { data } = useData();
  const productsSection = data.products || {};
  const items = productsSection.items || [];
  const headRef = useScrollReveal();
  const ctaRef = useScrollReveal();
  const waCatalog = sanitizeHref(buildWaUrl(data.site?.whatsappNumber, productsSection.ctaWaText));

  return (
    <section className="section products" id="produk">
      <div className="container">
        <div className="sec-head reveal" ref={headRef}>
          {productsSection.tag && <div className="sec-tag">{productsSection.tag}</div>}
          <h2 className="sec-title">{renderMultiline(productsSection.title)}</h2>
          {productsSection.subtitle && <p className="sec-sub">{renderMultiline(productsSection.subtitle)}</p>}
        </div>
        <div className="products__grid">
          {items.map((p, i) => (
            <ProductCard
              key={p.id || `${p.name}-${i}`}
              p={p}
              delay={`d${(i % 5) + 1}`}
              intervalOffset={(i % 3) * 350}
            />
          ))}
        </div>
        {productsSection.ctaLabel && (
          <div className="products__cta reveal" ref={ctaRef}>
            <a
              href={waCatalog}
              className="btn btn-dark btn-xl products__cta-btn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ChatIcon className="products__cta-icon" />
              <span className="products__cta-text">{productsSection.ctaLabel}</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
