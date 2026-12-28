import { Package, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import SectionCard from '../components/SectionCard';
import InputField from '../components/InputField';
import ImageUploadBox from '../components/ImageUploadBox';
import ToggleSwitch from '../components/ToggleSwitch';
import { uid } from '../../../utils/sanitize';

export default function ProductsTab({ formData, setFormData, updateSection, onImageUpload, confirmAction }) {
  const products = formData.products || {};
  const items = products.items || [];
  const enabled = formData.sections?.products !== false;

  const updateProduct = (idx, field, value) => {
    setFormData((prev) => {
      const next = [...(prev.products?.items || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, products: { ...prev.products, items: next } };
    });
  };

  const moveProduct = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    setFormData((prev) => {
      const next = [...(prev.products?.items || [])];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, products: { ...prev.products, items: next } };
    });
  };

  const addProduct = () => {
    setFormData((prev) => ({
      ...prev,
      products: {
        ...prev.products,
        items: [
          ...(prev.products?.items || []),
          {
            id: uid('prod'),
            name: 'Produk Baru',
            cat: 'Kategori',
            variants: 'Varian 1 · Varian 2',
            slides: [{ id: uid('ps'), src: '', label: 'Foto Produk #1' }],
          },
        ],
      },
    }));
  };

  const removeProduct = (idx) => {
    confirmAction({
      title: 'Hapus Kategori Produk?',
      message: `Hapus kartu produk "${items[idx]?.name || 'produk ini'}" beserta semua slide fotonya?`,
      onConfirm: () => {
        setFormData((prev) => ({
          ...prev,
          products: {
            ...prev.products,
            items: (prev.products?.items || []).filter((_, i) => i !== idx),
          },
        }));
      },
    });
  };

  const updateSlide = (pIdx, sIdx, field, value) => {
    setFormData((prev) => {
      const nextItems = [...(prev.products?.items || [])];
      const nextSlides = [...(nextItems[pIdx]?.slides || [])];
      nextSlides[sIdx] = { ...nextSlides[sIdx], [field]: value };
      nextItems[pIdx] = { ...nextItems[pIdx], slides: nextSlides };
      return { ...prev, products: { ...prev.products, items: nextItems } };
    });
  };

  const moveSlide = (pIdx, sIdx, dir) => {
    const slides = items[pIdx]?.slides || [];
    const target = sIdx + dir;
    if (target < 0 || target >= slides.length) return;
    setFormData((prev) => {
      const nextItems = [...(prev.products?.items || [])];
      const nextSlides = [...(nextItems[pIdx]?.slides || [])];
      [nextSlides[sIdx], nextSlides[target]] = [nextSlides[target], nextSlides[sIdx]];
      nextItems[pIdx] = { ...nextItems[pIdx], slides: nextSlides };
      return { ...prev, products: { ...prev.products, items: nextItems } };
    });
  };

  const addSlide = (pIdx) => {
    setFormData((prev) => {
      const nextItems = [...(prev.products?.items || [])];
      const nextSlides = [...(nextItems[pIdx]?.slides || []), { id: uid('ps'), src: '', label: 'Varian Baru' }];
      nextItems[pIdx] = { ...nextItems[pIdx], slides: nextSlides };
      return { ...prev, products: { ...prev.products, items: nextItems } };
    });
  };

  const removeSlide = (pIdx, sIdx) => {
    setFormData((prev) => {
      const nextItems = [...(prev.products?.items || [])];
      const nextSlides = (nextItems[pIdx]?.slides || []).filter((_, i) => i !== sIdx);
      nextItems[pIdx] = { ...nextItems[pIdx], slides: nextSlides };
      return { ...prev, products: { ...prev.products, items: nextItems } };
    });
  };

  return (
    <div className="adm-stack" style={{ gap: 24 }}>
      <SectionCard
        icon={Package}
        title="Header & CTA Katalog Produk"
        description="Atur judul section produk dan tombol WhatsApp untuk meminta katalog lengkap."
        action={(
          <ToggleSwitch
            checked={enabled}
            onChange={(v) => updateSection('sections', 'products', v)}
            label={enabled ? 'Aktif' : 'Nonaktif'}
          />
        )}
      >
        <div className="adm-grid-2">
          <InputField
            label="Tag Section"
            value={products.tag}
            onChange={(e) => updateSection('products', 'tag', e.target.value)}
          />
          <InputField
            label="Judul Section"
            value={products.title}
            onChange={(e) => updateSection('products', 'title', e.target.value)}
            isTextarea
            rows={2}
          />
        </div>
        <InputField
          label="Subjudul"
          value={products.subtitle}
          onChange={(e) => updateSection('products', 'subtitle', e.target.value)}
          isTextarea
          rows={2}
        />
        <div className="adm-grid-2">
          <InputField
            label="Label Tombol CTA Katalog"
            value={products.ctaLabel}
            onChange={(e) => updateSection('products', 'ctaLabel', e.target.value)}
          />
          <InputField
            label="Pesan WhatsApp CTA Katalog"
            value={products.ctaWaText}
            onChange={(e) => updateSection('products', 'ctaWaText', e.target.value)}
          />
        </div>
      </SectionCard>

      <SectionCard
        icon={Package}
        title={`Daftar Produk (${items.length})`}
        description="Setiap kartu produk dapat memiliki beberapa slide foto yang berputar otomatis."
      >
        <div className="adm-stack" style={{ gap: 20 }}>
          {items.map((prod, pIdx) => (
            <div className="adm-item" key={prod.id || pIdx} style={{ gap: 16 }}>
              <div className="adm-item__head">
                <div className="adm-item__title">
                  <span>{prod.name || `Produk #${pIdx + 1}`}</span>
                  <span className="adm-item__badge">{(prod.slides || []).length} slide</span>
                </div>
                <div className="adm-item__actions">
                  <button type="button" className="adm-mini-btn" disabled={pIdx === 0} onClick={() => moveProduct(pIdx, -1)} aria-label="Geser naik">
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn" disabled={pIdx === items.length - 1} onClick={() => moveProduct(pIdx, 1)} aria-label="Geser turun">
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn adm-mini-btn--danger" onClick={() => removeProduct(pIdx)} aria-label="Hapus">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="adm-grid-3">
                <InputField
                  label="Nama Produk"
                  value={prod.name}
                  onChange={(e) => updateProduct(pIdx, 'name', e.target.value)}
                />
                <InputField
                  label="Kategori"
                  value={prod.cat}
                  onChange={(e) => updateProduct(pIdx, 'cat', e.target.value)}
                />
                <InputField
                  label="Daftar Varian"
                  value={prod.variants}
                  onChange={(e) => updateProduct(pIdx, 'variants', e.target.value)}
                />
              </div>

              <div className="adm-stack" style={{ gap: 12, paddingTop: 10, borderTop: '1px solid var(--adm-border)' }}>
                <span className="adm-field__label">Slide Foto Varian ({(prod.slides || []).length})</span>
                {(prod.slides || []).map((slide, sIdx) => (
                  <div
                    key={slide.id || sIdx}
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      border: '1px solid var(--adm-border)',
                      background: 'var(--adm-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div className="adm-item__head" style={{ paddingBottom: 8 }}>
                      <div className="adm-item__title">
                        <span>Slide #{sIdx + 1}</span>
                        <span className="adm-item__badge">{slide.label || 'Tanpa Label'}</span>
                      </div>
                      <div className="adm-item__actions">
                        <button type="button" className="adm-mini-btn" disabled={sIdx === 0} onClick={() => moveSlide(pIdx, sIdx, -1)} aria-label="Geser naik">
                          <ArrowUp size={13} />
                        </button>
                        <button type="button" className="adm-mini-btn" disabled={sIdx === (prod.slides || []).length - 1} onClick={() => moveSlide(pIdx, sIdx, 1)} aria-label="Geser turun">
                          <ArrowDown size={13} />
                        </button>
                        <button type="button" className="adm-mini-btn adm-mini-btn--danger" onClick={() => removeSlide(pIdx, sIdx)} aria-label="Hapus slide">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <InputField
                      label="Label Badge Slide"
                      value={slide.label}
                      onChange={(e) => updateSlide(pIdx, sIdx, 'label', e.target.value)}
                      placeholder="Vacuum Flask"
                    />
                    <ImageUploadBox
                      label="Foto Varian"
                      value={slide.src}
                      onChange={(val) => updateSlide(pIdx, sIdx, 'src', val)}
                      onImageUpload={onImageUpload}
                      preset="product"
                    />
                  </div>
                ))}
                <button type="button" className="adm-btn adm-btn--dashed" onClick={() => addSlide(pIdx)}>
                  <Plus size={14} />
                  Tambah Slide Foto untuk {prod.name || 'Produk'}
                </button>
              </div>
            </div>
          ))}

          <button type="button" className="adm-btn adm-btn--dashed" onClick={addProduct}>
            <Plus size={16} />
            Tambah Kartu Produk Baru
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
