import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getFirebaseDb, isFirebaseConfigured } from '../firebase/config';
import { defaultContent } from '../data/defaultContent';
import { deepMergeContent } from '../utils/sanitize';

const CACHE_KEY = 'paperink-content-cache-v1';
const DataContext = createContext(null);

function readCachedContent() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedContent(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Abaikan jika quota localStorage penuh (mis. banyak gambar base64 besar)
  }
}

export function DataProvider({ children }) {
  const [content, setContent] = useState(() => {
    const cached = readCachedContent();
    return cached ? deepMergeContent(cached) : defaultContent;
  });
  const [rawData, setRawData] = useState(() => readCachedContent());
  const [loading, setLoading] = useState(() => isFirebaseConfigured());
  const [dataSource, setDataSource] = useState(() => (readCachedContent() ? 'cache' : 'default'));

  const applyContent = useCallback((dbData, source) => {
    if (dbData && typeof dbData === 'object') {
      const merged = deepMergeContent(dbData);
      setRawData(dbData);
      setContent(merged);
      setDataSource(source);
      if (source === 'firebase') {
        writeCachedContent(dbData);
      }
    } else if (source === 'firebase') {
      // Database berhasil terhubung tetapi node /content masih kosong
      setRawData(null);
      setContent(defaultContent);
      setDataSource('empty');
    }
    setLoading(false);
  }, []);

  const refreshData = useCallback(async () => {
    if (!isFirebaseConfigured()) {
      setDataSource('default');
      setLoading(false);
      return;
    }
    const dbUrl = import.meta.env.VITE_FIREBASE_DATABASE_URL?.replace(/\/+$/, '');
    try {
      const res = await fetch(`${dbUrl}/content.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      applyContent(json, 'firebase');
    } catch (err) {
      console.warn('Gagal mengambil data dari Firebase REST:', err?.message || err);
      setDataSource('fallback');
      setLoading(false);
    }
  }, [applyContent]);

  useEffect(() => {
    let isDisposed = false;
    let unsubscribe = () => {};
    let liveTimer = null;
    const controller = new AbortController();

    if (!isFirebaseConfigured()) {
      return () => {};
    }

    const dbUrl = import.meta.env.VITE_FIREBASE_DATABASE_URL?.replace(/\/+$/, '');
    const isAdmin = typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/admin');

    const startLiveListener = () => {
      if (isDisposed) return;
      Promise.all([import('firebase/database'), getFirebaseDb()])
        .then(([{ ref, onValue }, db]) => {
          if (isDisposed) return;
          unsubscribe = onValue(
            ref(db, 'content'),
            (snapshot) => {
              if (isDisposed) return;
              applyContent(snapshot.exists() ? snapshot.val() : null, 'firebase');
            },
            (err) => {
              console.warn('RTDB listener error:', err?.message || err);
              if (!isDisposed) {
                setDataSource((prev) => (prev === 'cache' || prev === 'firebase' ? prev : 'fallback'));
                setLoading(false);
              }
            }
          );
        })
        .catch(() => {
          if (!isDisposed) {
            setDataSource((prev) => (prev === 'cache' || prev === 'firebase' ? prev : 'fallback'));
            setLoading(false);
          }
        });
    };

    const safetyTimer = setTimeout(() => {
      if (!isDisposed) {
        setLoading(false);
        setDataSource((prev) => (prev === 'default' ? 'fallback' : prev));
      }
    }, 6000);

    // Fetch cepat via REST terlebih dahulu agar initial render super responsif
    fetch(`${dbUrl}/content.json`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (isDisposed) return;
        clearTimeout(safetyTimer);
        applyContent(json, 'firebase');
        // Pada landing page publik, hidupkan realtime listener setelah jeda agar tidak membebani load awal
        liveTimer = setTimeout(startLiveListener, isAdmin ? 1000 : 4000);
      })
      .catch((err) => {
        if (isDisposed || err?.name === 'AbortError') return;
        console.warn('REST fetch fallback ke RTDB listener:', err?.message || err);
        startLiveListener();
      });

    return () => {
      isDisposed = true;
      controller.abort();
      clearTimeout(safetyTimer);
      clearTimeout(liveTimer);
      unsubscribe();
    };
  }, [applyContent]);

  // Sinkronkan title, meta description, dan preloader tagline secara dinamis
  useEffect(() => {
    const isAdmin = typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/admin');
    if (isAdmin) return;
    if (content?.site?.title) {
      document.title = content.site.title;
    }
    if (content?.site?.metaDescription) {
      let meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', content.site.metaDescription);
    }
    const preloaderText = document.getElementById('paperink-preloader-text');
    if (preloaderText && content?.site?.preloaderText) {
      preloaderText.textContent = content.site.preloaderText;
    }
  }, [content?.site?.title, content?.site?.metaDescription, content?.site?.preloaderText]);

  return (
    <DataContext.Provider
      value={{
        data: content,
        rawData,
        loading,
        dataSource,
        refreshData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    return {
      data: defaultContent,
      rawData: null,
      loading: false,
      dataSource: 'default',
      refreshData: () => {},
    };
  }
  return ctx;
}
