import { Sparkles, Images, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import SectionCard from '../components/SectionCard';
import InputField from '../components/InputField';
import ImageUploadBox from '../components/ImageUploadBox';
import ToggleSwitch from '../components/ToggleSwitch';
import { uid } from '../../../utils/sanitize';

export default function HeroTab({ formData, setFormData, updateSection, onImageUpload, confirmAction }) {
  const hero = formData.hero || {};
  const slides = hero.slides || [];
  const enabled = formData.sections?.hero !== false;

  const updateSlide = (idx, field, value) => {
    setFormData((prev) => {
      const next = [...(prev.hero?.slides || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, hero: { ...prev.hero, slides: next } };
    });
  };

  const moveSlide = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    setFormData((prev) => {
      const next = [...(prev.hero?.slides || [])];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, hero: { ...prev.hero, slides: next } };
    });
  };

  const addSlide = () => {
    setFormData((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        slides: [
          ...(prev.hero?.slides || []),
          { id: uid('hero'), src: '', mobileSrc: '', alt: 'Slide Merchandise Paperink', isBanner: false },
        ],
      },
    }));
  };

  const removeSlide = (idx) => {
    confirmAction({
      title: 'Hapus Slide Hero?',
      message: `Hapus slide #${idx + 1} (${slides[idx]?.alt || 'tanpa alt'}) dari slider hero?`,
      onConfirm: () => {
        setFormData((prev) => ({
          ...prev,
          hero: {
            ...prev.hero,
            slides: (prev.hero?.slides || []).filter((_, i) => i !== idx),
          },
        }));
      },
    });
  };

  return (
    <div className="adm-stack" style={{ gap: 24 }}>
      <SectionCard
        icon={Sparkles}
        title="Headline & Tombol Utama Hero"
        description="Teks utama yang tampil di bawah banner slider hero."
        action={(
          <ToggleSwitch
            checked={enabled}
            onChange={(v) => updateSection('sections', 'hero', v)}
            label={enabled ? 'Aktif' : 'Nonaktif'}
          />
        )}
      >
        <div className="adm-grid-2">
          <InputField
            label="Badge / Tag Kecil"
            value={hero.tag}
            onChange={(e) => updateSection('hero', 'tag', e.target.value)}
            placeholder="Supplier Merchandise Corporate"
          />
          <InputField
            label="Interval Auto-Slide (ms)"
            type="number"
            min={1500}
            step={500}
            value={hero.autoPlayMs}
            onChange={(e) => updateSection('hero', 'autoPlayMs', Number(e.target.value) || 4000)}
            helperText="Contoh: 4000 = 4 detik per slide"
          />
        </div>
        <div className="adm-grid-2">
          <InputField
            label="Headline Baris 1"
            value={hero.headlineLine1}
            onChange={(e) => updateSection('hero', 'headlineLine1', e.target.value)}
            placeholder="All Your Merch,"
          />
          <InputField
            label="Headline Baris 2 (Highlight)"
            value={hero.headlineHighlight}
            onChange={(e) => updateSection('hero', 'headlineHighlight', e.target.value)}
            placeholder="All in One Place."
          />
        </div>
        <InputField
          label="Subheadline"
          value={hero.subtitle}
          onChange={(e) => updateSection('hero', 'subtitle', e.target.value)}
          isTextarea
          rows={3}
        />
        <div className="adm-grid-2">
          <InputField
            label="Label Tombol CTA"
            value={hero.ctaLabel}
            onChange={(e) => updateSection('hero', 'ctaLabel', e.target.value)}
            placeholder="Lihat Koleksi"
          />
          <InputField
            label="Target Tombol CTA"
            value={hero.ctaTarget}
            onChange={(e) => updateSection('hero', 'ctaTarget', e.target.value)}
            placeholder="#produk"
            helperText="Gunakan #produk atau URL lengkap https://..."
          />
        </div>
      </SectionCard>

      <SectionCard
        icon={Images}
        title={`Slide Banner Hero (${slides.length})`}
        description="Rasio ideal banner penuh 16:9. Aktifkan 'Produk Square' untuk foto produk agar diberi background blur ambient."
      >
        <div className="adm-stack">
          {slides.map((slide, idx) => (
            <div className="adm-item" key={slide.id || idx}>
              <div className="adm-item__head">
                <div className="adm-item__title">
                  <span>Slide #{idx + 1}</span>
                  <span className="adm-item__badge">{slide.isBanner ? 'Banner 16:9' : 'Produk Square'}</span>
                </div>
                <div className="adm-item__actions">
                  <button type="button" className="adm-mini-btn" disabled={idx === 0} onClick={() => moveSlide(idx, -1)} aria-label="Geser naik">
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn" disabled={idx === slides.length - 1} onClick={() => moveSlide(idx, 1)} aria-label="Geser turun">
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn adm-mini-btn--danger" onClick={() => removeSlide(idx)} aria-label="Hapus">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="adm-grid-2">
                <InputField
                  label="Teks Alt (SEO & Aksesibilitas)"
                  value={slide.alt}
                  onChange={(e) => updateSlide(idx, 'alt', e.target.value)}
                />
                <div className="adm-field" style={{ justifyContent: 'center' }}>
                  <span className="adm-field__label">Mode Tampilan Slide</span>
                  <ToggleSwitch
                    checked={Boolean(slide.isBanner)}
                    onChange={(v) => updateSlide(idx, 'isBanner', v)}
                    label={slide.isBanner ? 'Banner Penuh (16:9)' : 'Produk Square (+ Blur Backdrop)'}
                  />
                </div>
              </div>

              <div className="adm-grid-2">
                <ImageUploadBox
                  label="Gambar Utama (Desktop)"
                  value={slide.src}
                  onChange={(val) => updateSlide(idx, 'src', val)}
                  onImageUpload={onImageUpload}
                  preset="hero"
                />
                <ImageUploadBox
                  label="Gambar Mobile (Opsional)"
                  value={slide.mobileSrc}
                  onChange={(val) => updateSlide(idx, 'mobileSrc', val)}
                  onImageUpload={onImageUpload}
                  preset="hero"
                  placeholder="Kosongkan untuk pakai gambar utama"
                />
              </div>
            </div>
          ))}

          <button type="button" className="adm-btn adm-btn--dashed" onClick={addSlide}>
            <Plus size={16} />
            Tambah Slide Hero
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
