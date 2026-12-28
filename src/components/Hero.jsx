import { useState, useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';
import { sanitizeImageSrc, sanitizeCssUrl } from '../utils/sanitize';
import { renderMultiline } from '../utils/icons';
import './Hero.css';

export default function Hero() {
  const { data } = useData();
  const hero = data.hero || {};
  const slides = hero.slides || [];
  const autoPlayMs = Math.max(1500, Number(hero.autoPlayMs) || 4000);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgErrors, setImgErrors] = useState({});

  const safeIdx = slides.length > 0 ? currentIdx % slides.length : 0;

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const touchEndX = useRef(0);
  const touchEndY = useRef(0);

  const prevSlide = () => {
    if (slides.length <= 1) return;
    setCurrentIdx((prev) => (prev <= 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    if (slides.length <= 1) return;
    setCurrentIdx((prev) => (prev + 1) % slides.length);
  };

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % slides.length);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [isPaused, slides.length, autoPlayMs]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchEndX.current = e.touches[0].clientX;
    touchEndY.current = e.touches[0].clientY;
    setIsPaused(true);
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
    touchEndY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    const diffX = touchStartX.current - touchEndX.current;
    const diffY = touchStartY.current - touchEndY.current;
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
      if (diffX > 0) nextSlide();
      else prevSlide();
    }
  };

  const handleCtaClick = () => {
    const target = (hero.ctaTarget || '#produk').trim();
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
    <section className="hero" id="hero">
      {slides.length > 0 && (
        <div
          className="hero__slider-wrap"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="hero-slider__track"
            style={{ transform: `translateX(-${safeIdx * 100}%)` }}
          >
            {slides.map((slide, idx) => {
              const slideKey = slide.id || idx;
              const src = sanitizeImageSrc(slide.src);
              const bgCssUrl = sanitizeCssUrl(slide.src);
              const mobileSrc = sanitizeImageSrc(slide.mobileSrc);
              return (
                <div className="hero-slider__slide" key={slideKey}>
                  {!slide.isBanner && bgCssUrl && (
                    <div
                      className="hero-slider__bg"
                      style={{ backgroundImage: `url("${bgCssUrl}")` }}
                      aria-hidden="true"
                    />
                  )}

                  {src && !imgErrors[slideKey] ? (
                    <picture className="hero-slider__picture">
                      {mobileSrc && (
                        <source media="(max-width: 768px)" srcSet={mobileSrc} />
                      )}
                      <img
                        src={src}
                        alt={slide.alt || 'Paperink Merchandise'}
                        className={`hero-slider__img ${slide.isBanner ? 'hero-slider__img--banner' : 'hero-slider__img--square'}`}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        fetchPriority={idx === 0 ? 'high' : 'auto'}
                        decoding={idx === 0 ? 'sync' : 'async'}
                        onError={() => setImgErrors((p) => ({ ...p, [slideKey]: true }))}
                      />
                    </picture>
                  ) : (
                    <div className="hero-slider__fallback">
                      <span>Paperink Merchandise</span>
                    </div>
                  )}

                  {!slide.isBanner && <div className="hero-slider__overlay" />}
                </div>
              );
            })}
          </div>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                className="hero-slider__btn hero-slider__btn--prev"
                onClick={(e) => { e.stopPropagation(); prevSlide(); }}
                aria-label="Slide sebelumnya"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                type="button"
                className="hero-slider__btn hero-slider__btn--next"
                onClick={(e) => { e.stopPropagation(); nextSlide(); }}
                aria-label="Slide berikutnya"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>

              <div className="hero-slider__dots">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id || idx}
                    type="button"
                    className={`hero-slider__dot ${idx === safeIdx ? 'active' : ''}`}
                    onClick={(e) => { e.stopPropagation(); setCurrentIdx(idx); }}
                    aria-label={`Lihat slide ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <div className="hero__content" id="hero-content">
        <div className="container">
          {hero.tag && (
            <div className="hero__tag">
              {hero.tag}
            </div>
          )}

          <h1 className="hero__headline">
            {renderMultiline(hero.headlineLine1)}
            {hero.headlineHighlight && (
              <>
                <br />
                <em>{hero.headlineHighlight}</em>
              </>
            )}
          </h1>

          {hero.subtitle && (
            <p className="hero__sub">
              {renderMultiline(hero.subtitle)}
            </p>
          )}

          {hero.ctaLabel && (
            <div className="hero__actions">
              <button
                type="button"
                className="btn btn-xl hero__cta-btn"
                onClick={handleCtaClick}
              >
                <span>{hero.ctaLabel}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
