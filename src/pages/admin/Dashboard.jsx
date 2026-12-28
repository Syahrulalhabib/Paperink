import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Globe,
  Sparkles,
  Package,
  Briefcase,
  Activity,
  HelpCircle,
  Megaphone,
  Save,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sun,
  Moon,
} from 'lucide-react';
import { getFirebaseAuth, getFirebaseDb, isFirebaseConfigured } from '../../firebase/config';
import { useData } from '../../context/DataContext';
import { defaultContent } from '../../data/defaultContent';
import { deepMergeContent, syncPortfolioTabs } from '../../utils/sanitize';
import { compressDataUrl, optimizeContentImages } from '../../utils/imageCompress';
import useDarkMode from '../../hooks/useDarkMode';
import ConfirmModal from './components/ConfirmModal';
import HeroTab from './tabs/HeroTab';
import ProductsTab from './tabs/ProductsTab';
import PortfolioTab from './tabs/PortfolioTab';
import StatsTab from './tabs/StatsTab';
import FaqTab from './tabs/FaqTab';
import CtaFooterTab from './tabs/CtaFooterTab';
import './Admin.css';

const ACTIVITY_KEY = 'paperink_admin_last_activity';
const INACTIVITY_MS = 30 * 60 * 1000;
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const NAV_GROUPS = [
  {
    label: 'Konten Landing Page',
    items: [
      { id: 'hero', label: 'Hero & Slider', icon: Sparkles, title: 'Edit Hero & Banner Slider', crumb: 'Hero', sectionKey: 'hero' },
      { id: 'products', label: 'Koleksi Produk', icon: Package, title: 'Edit Katalog Produk', crumb: 'Produk', sectionKey: 'products' },
      { id: 'portfolio', label: 'Portofolio', icon: Briefcase, title: 'Edit Galeri Portofolio', crumb: 'Portofolio', sectionKey: 'portfolio' },
      { id: 'stats', label: 'Mengapa Kami', icon: Activity, title: 'Edit Mengapa Kami & Ticker', crumb: 'Mengapa Kami', sectionKey: 'stats' },
      { id: 'faq', label: 'FAQ', icon: HelpCircle, title: 'Edit Tanya Jawab (FAQ)', crumb: 'FAQ', sectionKey: 'faq' },
    ],
  },
  {
    label: 'Konversi & Bawah',
    items: [
      { id: 'cta-footer', label: 'CTA & Footer', icon: Megaphone, title: 'Edit Banner CTA & Footer', crumb: 'CTA & Footer', sectionKey: 'ctaBanner' },
    ],
  },
];

const ALL_TABS = NAV_GROUPS.flatMap((g) => g.items);

export default function AdminDashboard({ onNavigate }) {
  const { rawData, loading: dataLoading, dataSource, refreshData } = useData();
  const [dark, toggleDark] = useDarkMode();

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => isFirebaseConfigured());
  const [draftData, setDraftData] = useState(null);
  const [savedOverride, setSavedOverride] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('hero');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, type: 'success', text: '' });
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Hapus',
    isDestructive: true,
    onConfirm: () => {},
  });

  const toastTimerRef = useRef(null);
  const scrollRef = useRef(null);

  const showToast = useCallback((type, text) => {
    clearTimeout(toastTimerRef.current);
    setToast({ show: true, type, text });
    toastTimerRef.current = setTimeout(() => {
      setToast({ show: false, type: 'success', text: '' });
    }, 3400);
  }, []);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Dashboard Admin | Paperink Official';
    return () => {
      document.title = prevTitle;
      clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab]);

  // Auth Guard
  useEffect(() => {
    if (!isFirebaseConfigured()) {
      onNavigate('/admin/login', { replace: true });
      return undefined;
    }

    let isDisposed = false;
    let isResolved = false;
    let unsubscribe = () => {};

    const fallbackTimer = setTimeout(() => {
      if (!isDisposed && !isResolved) {
        setAuthLoading(false);
        onNavigate('/admin/login', { replace: true });
      }
    }, 6000);

    Promise.all([import('firebase/auth'), getFirebaseAuth()]).then(([{ onAuthStateChanged, signOut }, auth]) => {
      if (isDisposed) return;
      unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        isResolved = true;
        clearTimeout(fallbackTimer);

        if (currentUser) {
          const lastActive = parseInt(localStorage.getItem(ACTIVITY_KEY) || '0', 10);
          if (lastActive && Date.now() - lastActive > INACTIVITY_MS) {
            try {
              await signOut(auth);
            } catch {
              // ignore
            }
            localStorage.removeItem(ACTIVITY_KEY);
            sessionStorage.setItem('paperink_session_expired', '1');
            onNavigate('/admin/login', { replace: true });
            setAuthLoading(false);
            return;
          }
          if (!lastActive) {
            localStorage.setItem(ACTIVITY_KEY, Date.now().toString());
          }
          setUser(currentUser);
        } else {
          setUser(null);
          localStorage.removeItem(ACTIVITY_KEY);
          onNavigate('/admin/login', { replace: true });
        }
        setAuthLoading(false);
      });
    });

    return () => {
      isDisposed = true;
      clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, [onNavigate]);

  // Auto-logout 30 menit tidak aktif
  useEffect(() => {
    if (!user) return undefined;
    let timeoutId;

    const triggerLogout = async () => {
      try {
        localStorage.removeItem(ACTIVITY_KEY);
        sessionStorage.setItem('paperink_session_expired', '1');
        const [{ signOut }, auth] = await Promise.all([import('firebase/auth'), getFirebaseAuth()]);
        await signOut(auth);
        onNavigate('/admin/login', { replace: true });
      } catch (err) {
        console.error('Auto logout error:', err);
      }
    };

    const resetTimer = () => {
      clearTimeout(timeoutId);
      const lastActive = parseInt(localStorage.getItem(ACTIVITY_KEY) || '0', 10);
      const elapsed = Date.now() - lastActive;
      if (lastActive && elapsed >= INACTIVITY_MS) {
        triggerLogout();
        return;
      }
      timeoutId = setTimeout(triggerLogout, Math.max(1000, INACTIVITY_MS - elapsed));
    };

    let lastWrite = Date.now();
    const onActivity = () => {
      const now = Date.now();
      if (now - lastWrite > 2000) {
        lastWrite = now;
        localStorage.setItem(ACTIVITY_KEY, now.toString());
        resetTimer();
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        const lastActive = parseInt(localStorage.getItem(ACTIVITY_KEY) || '0', 10);
        if (lastActive && Date.now() - lastActive >= INACTIVITY_MS) {
          triggerLogout();
        } else {
          resetTimer();
        }
      }
    };

    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach((evt) => window.addEventListener(evt, onActivity, { passive: true }));
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onVisibility);
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach((evt) => window.removeEventListener(evt, onActivity));
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onVisibility);
    };
  }, [user, onNavigate]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  // Hydrate formData lazily from authoritative Firebase data (or empty DB confirmation)
  const serverHydrated = useMemo(() => {
    if (dataLoading) return null;
    if (dataSource !== 'firebase' && dataSource !== 'empty') return null;
    return dataSource === 'empty'
      ? structuredClone(defaultContent)
      : deepMergeContent(rawData);
  }, [dataLoading, dataSource, rawData]);

  const formData = draftData ?? serverHydrated;
  const savedSnapshot = savedOverride || (serverHydrated ? JSON.stringify(serverHydrated) : '');

  const setFormData = useCallback((updater) => {
    setDraftData((prev) => {
      const base = prev ?? serverHydrated ?? structuredClone(defaultContent);
      return typeof updater === 'function' ? updater(base) : updater;
    });
  }, [serverHydrated]);

  const isDirty = Boolean(formData && savedSnapshot && JSON.stringify(formData) !== savedSnapshot);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (!isDirty) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const updateSection = useCallback((section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...(prev?.[section] || {}),
        [field]: value,
      },
    }));
  }, [setFormData]);

  const confirmAction = useCallback(({ title, message, confirmText = 'Hapus', isDestructive = true, onConfirm }) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      confirmText,
      isDestructive,
      onConfirm,
    });
  }, []);

  const handleImageUpload = useCallback((e, onDone, preset = 'default') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      showToast('error', 'Untuk keamanan, gunakan gambar berformat PNG, JPG, atau WebP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('error', 'Ukuran gambar terlalu besar (maksimal 10 MB sebelum kompresi).');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const rawUrl = ev.target?.result;
      if (typeof rawUrl !== 'string') return;

      try {
        const maxDim = preset === 'logo' ? 600 : preset === 'product' ? 1080 : preset === 'portfolio' ? 1080 : 1600;
        const compressed = await compressDataUrl(rawUrl, { maxDim, quality: preset === 'hero' ? 0.82 : 0.78 });
        onDone(compressed);
        const beforeBytes = Math.round(((rawUrl.length - rawUrl.indexOf(',') - 1) * 3) / 4);
        const afterBytes = Math.round(((compressed.length - compressed.indexOf(',') - 1) * 3) / 4);
        const fmt = (b) => (b >= 1024 * 1024 ? `${(b / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
        if (afterBytes < beforeBytes) {
          const pct = Math.round((1 - afterBytes / beforeBytes) * 100);
          showToast('success', `Auto-compress WebP: ${fmt(beforeBytes)} → ${fmt(afterBytes)} (-${pct}%).`);
        } else {
          showToast('success', `Gambar siap (${fmt(afterBytes)}). Klik Simpan Perubahan.`);
        }
      } catch {
        onDone(rawUrl);
        showToast('error', 'Kompresi gagal, gambar asli digunakan sementara.');
      }
    };
    reader.readAsDataURL(file);
  }, [showToast]);

  const handleSave = useCallback(async () => {
    if (!formData || saving) return;
    setSaving(true);
    try {
      const cleanedPortfolioItems = (formData.portfolio?.items || []).map((item) => ({
        ...item,
        tab: typeof item.tab === 'string' ? item.tab.trim() : '',
      }));
      const prepared = {
        ...formData,
        portfolio: {
          ...formData.portfolio,
          tabs: syncPortfolioTabs(formData.portfolio?.tabs || [], cleanedPortfolioItems),
          items: cleanedPortfolioItems,
        },
        // Pastikan penanda inisialisasi tersimpan agar list kosong hasil hapus client tidak pernah balik ke default
        _meta: {
          initialized: true,
          schemaVersion: 2,
          updatedAt: new Date().toISOString(),
        },
      };
      const stats = { count: 0, savedBytes: 0 };
      const optimized = await optimizeContentImages(prepared, '', stats);
      const [{ ref, set }, db] = await Promise.all([import('firebase/database'), getFirebaseDb()]);
      await set(ref(db, 'content'), optimized);
      setDraftData(optimized);
      setSavedOverride(JSON.stringify(optimized));
      try {
        localStorage.setItem('paperink-content-cache-v1', JSON.stringify(optimized));
      } catch {
        // ignore quota errors
      }

      if (stats.count > 0) {
        const savedLabel = stats.savedBytes >= 1024 * 1024
          ? `${(stats.savedBytes / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.round(stats.savedBytes / 1024)} KB`;
        showToast('success', `Perubahan berhasil disimpan! (${stats.count} gambar dioptimalkan, hemat ${savedLabel})`);
      } else {
        showToast('success', 'Perubahan berhasil disimpan!');
      }
    } catch (err) {
      console.error('Save error:', err);
      const msg = err?.code === 'PERMISSION_DENIED'
        ? 'Akses ditolak. Pastikan izin penyimpanan server sudah aktif.'
        : 'Gagal menyimpan perubahan. Periksa koneksi internet Anda.';
      showToast('error', msg);
    } finally {
      setSaving(false);
    }
  }, [formData, saving, showToast]);

  const handleLogout = async () => {
    try {
      localStorage.removeItem(ACTIVITY_KEY);
      const [{ signOut }, auth] = await Promise.all([import('firebase/auth'), getFirebaseAuth()]);
      await signOut(auth);
      onNavigate('/admin/login', { replace: true });
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Keyboard shortcut Ctrl/Cmd + S to save
  useEffect(() => {
    if (!formData) return undefined;
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [formData, handleSave]);

  if (authLoading || !user) {
    return (
      <div className="adm-shell adm-state">
        <div className="adm-state__card">
          <Loader2 size={28} className="adm-spin" style={{ margin: '0 auto 12px' }} />
          <p className="adm-state__desc" style={{ marginBottom: 0 }}>Memverifikasi sesi admin...</p>
        </div>
      </div>
    );
  }

  if (dataSource === 'fallback') {
    return (
      <div className="adm-shell adm-state">
        <div className="adm-state__card">
          <div className="adm-state__icon">
            <AlertCircle size={24} />
          </div>
          <h2 className="adm-state__title">Gagal Memuat Data Server</h2>
          <p className="adm-state__desc">
            Koneksi ke server data terputus atau belum siap. Untuk mencegah data asli tertimpa data bawaan, editor ditahan sementara.
          </p>
          <button type="button" className="adm-btn adm-btn--primary" style={{ width: '100%' }} onClick={() => refreshData()}>
            Muat Ulang &amp; Sinkronkan
          </button>
        </div>
      </div>
    );
  }

  if (dataLoading || !formData) {
    return (
      <div className="adm-shell adm-state">
        <div className="adm-state__card">
          <Loader2 size={28} className="adm-spin" style={{ margin: '0 auto 12px' }} />
          <p className="adm-state__desc" style={{ marginBottom: 0 }}>Memuat data konten...</p>
        </div>
      </div>
    );
  }

  const currentTabMeta = ALL_TABS.find((t) => t.id === activeTab) || ALL_TABS[0];

  const isSectionOn = (sectionKey) => {
    if (!sectionKey) return null;
    return formData.sections?.[sectionKey] !== false;
  };

  const renderNavContent = (onSelect) => (
    <>
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <div className="adm-sidebar__group">{group.label}</div>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const dotState = isSectionOn(item.sectionKey);
            return (
              <button
                key={item.id}
                type="button"
                className={`adm-sidebar__item${active ? ' active' : ''}`}
                onClick={() => onSelect(item.id)}
              >
                <span className="adm-sidebar__item-left">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </span>
                {dotState !== null && (
                  <span
                    className={`adm-sidebar__item-dot${dotState ? ' adm-sidebar__item-dot--on' : ''}`}
                    title={dotState ? 'Section aktif' : 'Section nonaktif'}
                  />
                )}
              </button>
            );
          })}
        </div>
      ))}
    </>
  );

  return (
    <div className="adm-shell adm-layout">
      {toast.show && createPortal(
        <div className="adm-shell">
          <div className={`adm-toast adm-toast--${toast.type}`} role="status">
            {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{toast.text}</span>
          </div>
        </div>,
        document.body
      )}

      {/* Desktop Sidebar */}
      <aside className="adm-sidebar">
        <div className="adm-sidebar__head">
          <div className="adm-sidebar__logo-box">
            <img src="/images/logo.svg" alt="Paperink" />
          </div>
          <div>
            <span className="adm-sidebar__brand">Paperink CMS</span>
            <span className="adm-sidebar__sub">Panel Admin</span>
          </div>
        </div>

        <div className="adm-sidebar__pub">
          <a href="/" target="_blank" rel="noopener noreferrer" className="adm-sidebar__pub-link">
            <span className="adm-sidebar__pub-left">
              <Globe size={14} />
              <span>Lihat Website Publik</span>
            </span>
            <ExternalLink size={13} />
          </a>
        </div>

        <nav className="adm-sidebar__nav" aria-label="Menu Admin">
          {renderNavContent((id) => setActiveTab(id))}
        </nav>

        <div className="adm-sidebar__foot">
          <div className="adm-user">
            <div className="adm-user__avatar">AD</div>
            <div className="adm-user__meta">
              <div className="adm-user__role">Administrator</div>
              <div className="adm-user__email">{user.email}</div>
            </div>
          </div>
          <button type="button" className="adm-logout" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Keluar dari Sistem</span>
          </button>
        </div>
      </aside>

      {/* Mobile Fullscreen Drawer */}
      {drawerOpen && createPortal(
        <div className="adm-shell">
          <div className="adm-drawer" role="dialog" aria-modal="true">
            <div className="adm-drawer__head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="adm-sidebar__logo-box" style={{ width: 34, height: 34 }}>
                  <img src="/images/logo.svg" alt="Paperink" />
                </div>
                <span className="adm-sidebar__brand">Paperink CMS</span>
              </div>
              <button
                type="button"
                className="adm-icon-btn"
                style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.14)' }}
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
              >
                <X size={18} />
              </button>
            </div>
            <div className="adm-drawer__body">
              <a href="/" target="_blank" rel="noopener noreferrer" className="adm-sidebar__pub-link" style={{ marginBottom: 8 }}>
                <span className="adm-sidebar__pub-left">
                  <Globe size={14} />
                  <span>Lihat Website Publik</span>
                </span>
                <ExternalLink size={13} />
              </a>
              {renderNavContent((id) => {
                setActiveTab(id);
                setDrawerOpen(false);
              })}
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="adm-user">
                  <div className="adm-user__avatar">AD</div>
                  <div className="adm-user__meta">
                    <div className="adm-user__role">Administrator</div>
                    <div className="adm-user__email">{user.email}</div>
                  </div>
                </div>
                <button type="button" className="adm-logout" onClick={handleLogout}>
                  <LogOut size={15} />
                  <span>Keluar dari Sistem</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Main Content */}
      <div className="adm-main">
        <header className="adm-header">
          <div className="adm-header__left">
            <button type="button" className="adm-menu-btn" onClick={() => setDrawerOpen(true)} aria-label="Buka menu">
              <Menu size={20} />
            </button>
            <div style={{ minWidth: 0 }}>
              <div className="adm-breadcrumb">
                <span>Admin CMS</span>
                <ChevronRight size={12} />
                <span className="adm-breadcrumb__current">{currentTabMeta.crumb}</span>
              </div>
              <h1 className="adm-header__title">{currentTabMeta.title}</h1>
            </div>
          </div>

          <div className="adm-header__actions">
            {isDirty && (
              <span className="adm-unsaved">Belum Disimpan</span>
            )}
            <button
              type="button"
              className="adm-icon-btn"
              onClick={toggleDark}
              title={dark ? 'Mode Terang' : 'Mode Gelap'}
              aria-label={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              className="adm-save-btn"
              disabled={saving}
              onClick={handleSave}
              title="Simpan Perubahan (Ctrl+S)"
            >
              {saving ? <Loader2 size={16} className="adm-spin" /> : <Save size={16} />}
              <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
          </div>
        </header>

        <div className="adm-scroll" ref={scrollRef}>
          <div className="adm-container">
            {activeTab === 'hero' && (
              <HeroTab
                formData={formData}
                setFormData={setFormData}
                updateSection={updateSection}
                onImageUpload={handleImageUpload}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'products' && (
              <ProductsTab
                formData={formData}
                setFormData={setFormData}
                updateSection={updateSection}
                onImageUpload={handleImageUpload}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'portfolio' && (
              <PortfolioTab
                formData={formData}
                setFormData={setFormData}
                updateSection={updateSection}
                onImageUpload={handleImageUpload}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'stats' && (
              <StatsTab
                formData={formData}
                setFormData={setFormData}
                updateSection={updateSection}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'faq' && (
              <FaqTab
                formData={formData}
                setFormData={setFormData}
                updateSection={updateSection}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'cta-footer' && (
              <CtaFooterTab
                formData={formData}
                setFormData={setFormData}
                updateSection={updateSection}
                confirmAction={confirmAction}
              />
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((p) => ({ ...p, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        isDestructive={confirmModal.isDestructive}
      />
    </div>
  );
}
