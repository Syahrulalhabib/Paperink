import { useMemo, useState } from 'react';
import { Briefcase, Plus, Trash2, ArrowUp, ArrowDown, X, Camera } from 'lucide-react';
import SectionCard from '../components/SectionCard';
import InputField from '../components/InputField';
import ImageUploadBox from '../components/ImageUploadBox';
import ToggleSwitch from '../components/ToggleSwitch';
import CategoryCombobox from '../components/CategoryCombobox';
import { syncPortfolioTabs, uid } from '../../../utils/sanitize';

export default function PortfolioTab({ formData, setFormData, updateSection, onImageUpload, confirmAction }) {
  const portfolio = formData.portfolio || {};
  const tabs = useMemo(() => portfolio.tabs || [], [portfolio.tabs]);
  const items = useMemo(() => portfolio.items || [], [portfolio.items]);
  const igCard = portfolio.igCard || {};
  const enabled = formData.sections?.portfolio !== false;
  const [newTab, setNewTab] = useState('');

  // Gabungan tab preset + kategori custom yang sudah dipakai item portofolio
  const activeFilterTabs = useMemo(() => syncPortfolioTabs(tabs, items), [tabs, items]);
  const presetKeySet = useMemo(
    () => new Set(tabs.map((t) => (t || '').trim().toLowerCase())),
    [tabs]
  );

  // Saran autocomplete: tab aktif + nama produk dari Katalog Produk
  const suggestions = useMemo(() => {
    const productNames = (formData.products?.items || []).map((p) => p?.name);
    return syncPortfolioTabs(activeFilterTabs, productNames.map((name) => ({ tab: name })));
  }, [activeFilterTabs, formData.products?.items]);

  const addTab = () => {
    const clean = newTab.trim();
    if (!clean || clean.toLowerCase() === 'semua') return;
    const exists = presetKeySet.has(clean.toLowerCase());
    if (exists) {
      setNewTab('');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      portfolio: { ...prev.portfolio, tabs: [...(prev.portfolio?.tabs || []), clean] },
    }));
    setNewTab('');
  };

  const removeTab = (tabName) => {
    const usedCount = items.filter(
      (i) => (i?.tab || '').trim().toLowerCase() === tabName.trim().toLowerCase()
    ).length;
    const isCustomOnly = !presetKeySet.has(tabName.trim().toLowerCase());

    if (usedCount > 0) {
      confirmAction({
        title: 'Hapus Tab & Kategori dari Item?',
        message: `Kategori "${tabName}" sedang dipakai oleh ${usedCount} item portofolio. Menghapusnya akan mengosongkan kategori pada item tersebut agar tab filter ikut hilang dari website.`,
        confirmText: 'Ya, Hapus Kategori',
        onConfirm: () => {
          setFormData((prev) => ({
            ...prev,
            portfolio: {
              ...prev.portfolio,
              tabs: (prev.portfolio?.tabs || []).filter(
                (t) => (t || '').trim().toLowerCase() !== tabName.trim().toLowerCase()
              ),
              items: (prev.portfolio?.items || []).map((item) =>
                (item?.tab || '').trim().toLowerCase() === tabName.trim().toLowerCase()
                  ? { ...item, tab: '' }
                  : item
              ),
            },
          }));
        },
      });
      return;
    }

    if (isCustomOnly) return;

    confirmAction({
      title: 'Hapus Tab Filter?',
      message: `Hapus tab kategori "${tabName}" dari filter portofolio?`,
      onConfirm: () => {
        setFormData((prev) => ({
          ...prev,
          portfolio: {
            ...prev.portfolio,
            tabs: (prev.portfolio?.tabs || []).filter(
              (t) => (t || '').trim().toLowerCase() !== tabName.trim().toLowerCase()
            ),
          },
        }));
      },
    });
  };

  const updateItem = (idx, field, value) => {
    setFormData((prev) => {
      const next = [...(prev.portfolio?.items || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, portfolio: { ...prev.portfolio, items: next } };
    });
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    setFormData((prev) => {
      const next = [...(prev.portfolio?.items || [])];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, portfolio: { ...prev.portfolio, items: next } };
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      portfolio: {
        ...prev.portfolio,
        items: [
          ...(prev.portfolio?.items || []),
          { id: uid('port'), img: '', label: 'Karya Baru', tab: tabs[0] || '' },
        ],
      },
    }));
  };

  const removeItem = (idx) => {
    confirmAction({
      title: 'Hapus Item Portofolio?',
      message: `Hapus "${items[idx]?.label || 'item ini'}" dari galeri portofolio?`,
      onConfirm: () => {
        setFormData((prev) => ({
          ...prev,
          portfolio: {
            ...prev.portfolio,
            items: (prev.portfolio?.items || []).filter((_, i) => i !== idx),
          },
        }));
      },
    });
  };

  const updateIgCard = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      portfolio: {
        ...prev.portfolio,
        igCard: { ...(prev.portfolio?.igCard || {}), [field]: value },
      },
    }));
  };

  return (
    <div className="adm-stack" style={{ gap: 24 }}>
      <SectionCard
        icon={Briefcase}
        title="Header & Tab Kategori Portofolio"
        description="Tab 'Semua' selalu tampil pertama. Kategori custom baru yang diketik pada item portofolio akan otomatis muncul sebagai tab filter."
        action={(
          <ToggleSwitch
            checked={enabled}
            onChange={(v) => updateSection('sections', 'portfolio', v)}
            label={enabled ? 'Aktif' : 'Nonaktif'}
          />
        )}
      >
        <div className="adm-grid-2">
          <InputField
            label="Tag Section"
            value={portfolio.tag}
            onChange={(e) => updateSection('portfolio', 'tag', e.target.value)}
          />
          <InputField
            label="Judul Section"
            value={portfolio.title}
            onChange={(e) => updateSection('portfolio', 'title', e.target.value)}
          />
        </div>
        <InputField
          label="Subjudul"
          value={portfolio.subtitle}
          onChange={(e) => updateSection('portfolio', 'subtitle', e.target.value)}
          isTextarea
          rows={2}
        />

        <div className="adm-field" style={{ paddingTop: 10, borderTop: '1px solid var(--adm-border)' }}>
          <span className="adm-field__label">Daftar Tab Filter Aktif</span>
          <div className="adm-chips">
            <span className="adm-chip" style={{ opacity: 0.7 }}>Semua (Otomatis)</span>
            {activeFilterTabs.map((tab) => {
              const isCustom = !presetKeySet.has(tab.toLowerCase());
              return (
                <span
                  className="adm-chip"
                  key={tab}
                  title={isCustom ? 'Kategori custom dari item portofolio (otomatis disinkronkan saat simpan)' : 'Tab preset'}
                >
                  <span>{tab}{isCustom ? ' •' : ''}</span>
                  <button type="button" className="adm-chip__del" onClick={() => removeTab(tab)} aria-label={`Hapus tab ${tab}`}>
                    <X size={13} />
                  </button>
                </span>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <input
              type="text"
              className="adm-field__control"
              placeholder="Tambah tab preset baru (opsional)..."
              value={newTab}
              onChange={(e) => setNewTab(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTab();
                }
              }}
            />
            <button type="button" className="adm-btn adm-btn--primary" onClick={addTab}>
              <Plus size={15} />
              Tambah
            </button>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        icon={Camera}
        title="Kartu CTA Instagram di Akhir Grid"
        description="Kartu penutup yang mengajak pengunjung melihat koleksi lengkap di Instagram."
        action={(
          <ToggleSwitch
            checked={igCard.enabled !== false}
            onChange={(v) => updateIgCard('enabled', v)}
            label={igCard.enabled !== false ? 'Tampil' : 'Sembunyi'}
          />
        )}
      >
        <div className="adm-grid-2">
          <InputField label="Tag Atas" value={igCard.tag} onChange={(e) => updateIgCard('tag', e.target.value)} />
          <InputField label="Judul Kartu" value={igCard.title} onChange={(e) => updateIgCard('title', e.target.value)} />
        </div>
        <div className="adm-grid-2">
          <InputField label="Handle / Teks Link" value={igCard.handle} onChange={(e) => updateIgCard('handle', e.target.value)} />
          <InputField label="URL Instagram" value={igCard.href} onChange={(e) => updateIgCard('href', e.target.value)} />
        </div>
      </SectionCard>

      <SectionCard
        icon={Briefcase}
        title={`Item Portofolio (${items.length})`}
        description="Pilih kategori dari dropdown atau ketik kategori custom bebas (mis. Lanyard, Tote Bag, Hampers)."
      >
        <div className="adm-stack">
          {items.map((item, idx) => (
            <div className="adm-item" key={item.id || idx}>
              <div className="adm-item__head">
                <div className="adm-item__title">
                  <span>Item #{idx + 1}</span>
                  <span className="adm-item__badge">{item.tab?.trim() || 'Tanpa Kategori'}</span>
                </div>
                <div className="adm-item__actions">
                  <button type="button" className="adm-mini-btn" disabled={idx === 0} onClick={() => moveItem(idx, -1)} aria-label="Geser naik">
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn" disabled={idx === items.length - 1} onClick={() => moveItem(idx, 1)} aria-label="Geser turun">
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn adm-mini-btn--danger" onClick={() => removeItem(idx)} aria-label="Hapus">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="adm-grid-2">
                <InputField
                  label="Label / Judul Karya"
                  value={item.label}
                  onChange={(e) => updateItem(idx, 'label', e.target.value)}
                />
                <div className="adm-field">
                  <label className="adm-field__label">Kategori Tab</label>
                  <CategoryCombobox
                    value={item.tab || ''}
                    options={suggestions}
                    onChange={(val) => updateItem(idx, 'tab', val)}
                    placeholder="Pilih atau ketik kategori baru..."
                  />
                  <p className="adm-field__help">
                    Ketik bebas untuk membuat kategori baru — tab filter otomatis muncul di website.
                  </p>
                </div>
              </div>
              <ImageUploadBox
                label="Foto Portofolio"
                value={item.img}
                onChange={(val) => updateItem(idx, 'img', val)}
                onImageUpload={onImageUpload}
                preset="portfolio"
              />
            </div>
          ))}
          <button type="button" className="adm-btn adm-btn--dashed" onClick={addItem}>
            <Plus size={16} />
            Tambah Item Portofolio
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
