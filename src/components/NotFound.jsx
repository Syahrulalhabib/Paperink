import { useEffect } from 'react';
import { useData } from '../context/DataContext';
import { buildWaUrl } from '../data/defaultContent';
import { sanitizeHref } from '../utils/sanitize';
import './NotFound.css';

export default function NotFound({ onGoHome }) {
  const { data } = useData();
  const site = data.site || {};
  const waUrl = sanitizeHref(buildWaUrl(site.whatsappNumber, site.notFoundWaText));

  useEffect(() => {
    const originalTitle = document.title;
    document.title = `404 - ${site.notFoundTitle || 'Halaman Tidak Ditemukan'} | Paperink Official`;
    return () => {
      document.title = originalTitle;
    };
  }, [site.notFoundTitle]);

  const navigateToSection = (e, hash) => {
    e.preventDefault();
    if (onGoHome) {
      onGoHome(hash);
    } else {
      window.location.href = `/${hash}`;
    }
  };

  return (
    <section className="notfound">
      <div className="container notfound__inner">
        <div className="notfound__card">
          <span className="sec-tag notfound__tag">{site.notFoundTag || 'Error 404'}</span>

          <div className="notfound__glitch-wrap">
            <span className="notfound__number">404</span>
          </div>

          <h1 className="notfound__title">{site.notFoundTitle || 'Halaman Tidak Ditemukan'}</h1>

          <div className="notfound__actions">
            <button
              type="button"
              onClick={() => (onGoHome ? onGoHome() : (window.location.href = '/'))}
              className="btn btn-accent btn-xl notfound__btn"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              Kembali ke Beranda
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline notfound__btn"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              Tanya via WhatsApp
            </a>
          </div>

          <div className="notfound__quicklinks">
            <span className="notfound__quicklinks-label">Atau langsung tuju:</span>
            <div className="notfound__links-grid">
              <a href="#produk" onClick={(e) => navigateToSection(e, '#produk')} className="notfound__chip">
                Katalog Produk
              </a>
              <a href="#portofolio" onClick={(e) => navigateToSection(e, '#portofolio')} className="notfound__chip">
                Portofolio Klien
              </a>
              <a href="#faq" onClick={(e) => navigateToSection(e, '#faq')} className="notfound__chip">
                FAQ
              </a>
              <a href="#kontak" onClick={(e) => navigateToSection(e, '#kontak')} className="notfound__chip">
                Kontak &amp; Lokasi
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
