/**
 * Kompres Data URL gambar ke format WebP (tetap mendukung transparansi)
 * dan resize agar ukuran payload Firebase Realtime Database tetap ringan.
 */
export function compressDataUrl(dataUrl, { maxDim = 1440, quality = 0.78 } = {}) {
  return new Promise((resolve, reject) => {
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      resolve(dataUrl);
      return;
    }
    if (dataUrl.startsWith('data:image/svg+xml')) {
      resolve(dataUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;
        if (!width || !height) {
          resolve(dataUrl);
          return;
        }

        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let compressed = canvas.toDataURL('image/webp', quality);
        if (!compressed.startsWith('data:image/webp')) {
          compressed = canvas.toDataURL('image/jpeg', quality);
        }

        resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Format gambar tidak dapat diproses browser.'));
    img.src = dataUrl;
  });
}

const MIN_COMPRESS_LENGTH = 90 * 1024; // ~90 KB

export async function optimizeContentImages(node, path = '', stats = { count: 0, savedBytes: 0 }) {
  if (typeof node === 'string') {
    if (
      node.startsWith('data:image/') &&
      !node.startsWith('data:image/svg+xml') &&
      node.length > MIN_COMPRESS_LENGTH
    ) {
      const lower = path.toLowerCase();
      const maxDim = lower.includes('logo')
        ? 600
        : lower.includes('products')
          ? 1080
          : lower.includes('portfolio')
            ? 1080
            : 1600;
      const quality = lower.includes('hero') ? 0.82 : 0.78;
      try {
        const compressed = await compressDataUrl(node, { maxDim, quality });
        if (compressed.length < node.length) {
          stats.count += 1;
          stats.savedBytes += node.length - compressed.length;
          return compressed;
        }
      } catch {
        // Pertahankan gambar asli jika gagal diproses
      }
    }
    return node;
  }

  if (Array.isArray(node)) {
    const next = [];
    for (let i = 0; i < node.length; i += 1) {
      next.push(await optimizeContentImages(node[i], `${path}[${i}]`, stats));
    }
    return next;
  }

  if (node && typeof node === 'object') {
    const next = {};
    for (const key of Object.keys(node)) {
      const nextPath = path ? `${path}.${key}` : key;
      next[key] = await optimizeContentImages(node[key], nextPath, stats);
    }
    return next;
  }

  return node;
}

export function getDataUrlMeta(value) {
  if (typeof value !== 'string' || !value.startsWith('data:image/')) return null;
  const headerEnd = value.indexOf(',');
  if (headerEnd === -1) return null;
  const mimeMatch = value.slice(5, headerEnd).match(/^([^;]+)/);
  const mimeRaw = (mimeMatch?.[1] || '').toLowerCase();
  const formatLabel =
    mimeRaw === 'image/webp'
      ? 'WebP'
      : mimeRaw === 'image/svg+xml'
        ? 'SVG'
        : mimeRaw.replace('image/', '').toUpperCase();
  const payloadLen = value.length - headerEnd - 1;
  const bytes = value.slice(0, headerEnd).includes(';base64')
    ? Math.round((payloadLen * 3) / 4)
    : payloadLen;
  const kb = Math.max(1, Math.round(bytes / 1024));
  return { formatLabel, kb };
}
