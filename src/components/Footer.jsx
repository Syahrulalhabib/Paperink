import { useData } from '../context/DataContext';
import { buildWaUrl } from '../data/defaultContent';
import { sanitizeHref } from '../utils/sanitize';
import { getChannelIcon, renderMultiline } from '../utils/icons';
import './Footer.css';

export default function Footer() {
  const { data } = useData();
  const footer = data.footer || {};
  const channels = footer.channels || [];
  const hours = footer.hours || [];
  const waDirect = sanitizeHref(buildWaUrl(data.site?.whatsappNumber, ''));

  return (
    <footer className="footer" id="kontak">
      <div className="container footer__main">
        <div className="footer__brand">
          <div className="footer__logo">
            <span className="footer__logo-text">PAPER.INK</span>
          </div>
          {footer.description && (
            <p className="footer__desc">{renderMultiline(footer.description)}</p>
          )}
        </div>

        <div className="footer__col">
          <h3 className="footer__col-title">{footer.channelsTitle || 'Official Store & Media Sosial'}</h3>
          {footer.channelsDesc && <p className="footer__store-desc">{footer.channelsDesc}</p>}
          <div className="footer__stores">
            {channels.map((m, idx) => (
              <a
                key={m.id || `${m.name}-${idx}`}
                href={sanitizeHref(m.href)}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__store-card"
              >
                <div className="footer__store-icon">
                  {getChannelIcon(m.icon)}
                </div>
                <div className="footer__store-meta">
                  <span className="footer__store-name">{m.name}</span>
                  <span className="footer__store-handle">{m.handle}</span>
                </div>
                <svg className="footer__store-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className="footer__col">
          <h3 className="footer__col-title">{footer.contactTitle || 'Hubungi Kami'}</h3>
          <div className="footer__contact-list">
            <div className="footer__contact-item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span><a href={waDirect} target="_blank" rel="noopener noreferrer">{footer.phoneDisplay || '+62 878-0008-8006'}</a></span>
            </div>
            {footer.address && (
              <div className="footer__contact-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                </svg>
                <span>{renderMultiline(footer.address)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="footer__col">
          <h3 className="footer__col-title">{footer.hoursTitle || 'Jam Operasional'}</h3>
          <div className="footer__hours">
            {hours.map((h, idx) => (
              <div key={h.id || `${h.day}-${idx}`} className="footer__hours-row">
                <span>{h.day}</span>
                <span>{h.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container footer__bottom">
        <p className="footer__copy">{footer.copyright || '© 2026 Paperink. All rights reserved.'}</p>
      </div>
    </footer>
  );
}
