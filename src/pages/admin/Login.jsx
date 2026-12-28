import { useEffect, useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { getFirebaseAuth, isFirebaseConfigured } from '../../firebase/config';
import './Admin.css';

const ACTIVITY_KEY = 'paperink_admin_last_activity';
const MAX_IDLE_MS = 30 * 60 * 1000;

export default function AdminLogin({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(() => {
    if (typeof window !== 'undefined' && window.sessionStorage.getItem('paperink_session_expired') === '1') {
      window.sessionStorage.removeItem('paperink_session_expired');
      return 'Sesi Anda telah berakhir karena tidak aktif. Silakan masuk kembali.';
    }
    if (!isFirebaseConfigured()) {
      return 'Layanan admin belum terkonfigurasi. Hubungi pengelola website.';
    }
    return '';
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Login Admin | Paperink Official';
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured()) return undefined;
    let isDisposed = false;
    let unsubscribe = () => {};

    Promise.all([import('firebase/auth'), getFirebaseAuth()]).then(([{ onAuthStateChanged, signOut }, auth]) => {
      if (isDisposed) return;
      unsubscribe = onAuthStateChanged(auth, (user) => {
        if (!user) return;
        const lastActive = parseInt(localStorage.getItem(ACTIVITY_KEY) || '0', 10);
        if (lastActive && Date.now() - lastActive <= MAX_IDLE_MS) {
          onNavigate('/admin/dashboard', { replace: true });
        } else if (lastActive && Date.now() - lastActive > MAX_IDLE_MS) {
          signOut(auth).catch(() => {});
          localStorage.removeItem(ACTIVITY_KEY);
        }
      });
    });

    return () => {
      isDisposed = true;
      unsubscribe();
    };
  }, [onNavigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured()) {
      setError('Layanan admin belum terkonfigurasi. Hubungi pengelola website.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      localStorage.setItem(ACTIVITY_KEY, Date.now().toString());
      const [{ signInWithEmailAndPassword }, auth] = await Promise.all([
        import('firebase/auth'),
        getFirebaseAuth(),
      ]);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      onNavigate('/admin/dashboard', { replace: true });
    } catch (err) {
      localStorage.removeItem(ACTIVITY_KEY);
      console.error('Login error:', err);
      const code = err?.code;
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('Email atau kata sandi salah. Silakan periksa kembali.');
      } else if (code === 'auth/too-many-requests') {
        setError('Terlalu banyak percobaan gagal. Silakan tunggu beberapa saat.');
      } else if (code === 'auth/operation-not-allowed') {
        setError('Metode masuk email & kata sandi belum diaktifkan di server.');
      } else {
        setError('Gagal masuk. Periksa kembali koneksi internet dan akun admin Anda.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="adm-shell adm-login">
      <div className="adm-login__glow" aria-hidden="true" />
      <main className="adm-login__wrap">
        <div className="adm-login__card">
          <div className="adm-login__brand">
            <img src="/images/logo-dark.svg" alt="Paperink Official" className="adm-login__logo" />
            <h1 className="adm-login__title">Masuk ke Panel Admin</h1>
            <p className="adm-login__sub">
              Kelola seluruh konten landing page, produk, portofolio, FAQ, dan kontak Paperink Official.
            </p>
          </div>

          {error && (
            <div role="alert" className="adm-login__alert">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form className="adm-login__form" onSubmit={handleLogin}>
            <div>
              <label className="adm-login__label" htmlFor="adm-email">Alamat Email</label>
              <div className="adm-login__input-wrap">
                <span className="adm-login__icon"><Mail size={16} /></span>
                <input
                  id="adm-email"
                  type="email"
                  className="adm-login__input"
                  autoComplete="email"
                  placeholder="admin@paperink.co.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="adm-login__label" htmlFor="adm-password">Kata Sandi</label>
              <div className="adm-login__input-wrap">
                <span className="adm-login__icon"><Lock size={16} /></span>
                <input
                  id="adm-password"
                  type={showPassword ? 'text' : 'password'}
                  className="adm-login__input"
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="adm-login__eye"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="adm-login__submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="adm-spin" />
                  <span>Mengautentikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk Sekarang</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="adm-login__footer">
          <a
            href="/"
            className="adm-login__back"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Website</span>
          </a>
          <p className="adm-login__copy">&copy; 2026 Paperink Official. All rights reserved.</p>
        </div>
      </main>
    </div>
  );
}
