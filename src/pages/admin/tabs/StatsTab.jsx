import { Activity, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import SectionCard from '../components/SectionCard';
import InputField from '../components/InputField';
import ToggleSwitch from '../components/ToggleSwitch';
import { uid } from '../../../utils/sanitize';

export default function StatsTab({ formData, setFormData, updateSection, confirmAction }) {
  const stats = formData.stats || {};
  const ticker = stats.ticker || [];
  const enabled = formData.sections?.stats !== false;

  const updateItem = (idx, field, value) => {
    setFormData((prev) => {
      const next = [...(prev.stats?.ticker || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, stats: { ...prev.stats, ticker: next } };
    });
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= ticker.length) return;
    setFormData((prev) => {
      const next = [...(prev.stats?.ticker || [])];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, stats: { ...prev.stats, ticker: next } };
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        ticker: [...(prev.stats?.ticker || []), { id: uid('st'), num: 'Poin Baru', label: 'Keterangan singkat' }],
      },
    }));
  };

  const removeItem = (idx) => {
    confirmAction({
      title: 'Hapus Item Ticker?',
      message: `Hapus "${ticker[idx]?.num || 'item ini'}" dari marquee berjalan?`,
      onConfirm: () => {
        setFormData((prev) => ({
          ...prev,
          stats: {
            ...prev.stats,
            ticker: (prev.stats?.ticker || []).filter((_, i) => i !== idx),
          },
        }));
      },
    });
  };

  return (
    <div className="adm-stack" style={{ gap: 24 }}>
      <SectionCard
        icon={Activity}
        title="Header Section Mengapa Kami"
        description="Gunakan Enter pada Judul untuk membuat baris baru."
        action={(
          <ToggleSwitch
            checked={enabled}
            onChange={(v) => updateSection('sections', 'stats', v)}
            label={enabled ? 'Aktif' : 'Nonaktif'}
          />
        )}
      >
        <div className="adm-grid-2">
          <InputField label="Tag Section" value={stats.tag} onChange={(e) => updateSection('stats', 'tag', e.target.value)} />
          <InputField label="Judul Section" value={stats.title} onChange={(e) => updateSection('stats', 'title', e.target.value)} isTextarea rows={2} />
        </div>
        <InputField label="Subjudul" value={stats.subtitle} onChange={(e) => updateSection('stats', 'subtitle', e.target.value)} isTextarea rows={2} />
      </SectionCard>

      <SectionCard
        icon={Activity}
        title={`Item Ticker / Marquee (${ticker.length})`}
        description="Item otomatis diduplikasi agar animasi marquee berjalan mulus tanpa putus."
      >
        <div className="adm-stack">
          {ticker.map((item, idx) => (
            <div className="adm-item" key={item.id || idx}>
              <div className="adm-item__head">
                <div className="adm-item__title">
                  <span>Item #{idx + 1}</span>
                  <span className="adm-item__badge">{item.num || 'Kosong'}</span>
                </div>
                <div className="adm-item__actions">
                  <button type="button" className="adm-mini-btn" disabled={idx === 0} onClick={() => moveItem(idx, -1)} aria-label="Geser naik">
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn" disabled={idx === ticker.length - 1} onClick={() => moveItem(idx, 1)} aria-label="Geser turun">
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn adm-mini-btn--danger" onClick={() => removeItem(idx)} aria-label="Hapus">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="adm-grid-2">
                <InputField label="Teks Utama (Bold)" value={item.num} onChange={(e) => updateItem(idx, 'num', e.target.value)} placeholder="Satu Pintu" />
                <InputField label="Keterangan" value={item.label} onChange={(e) => updateItem(idx, 'label', e.target.value)} placeholder="Konsep → Produksi → Pengemasan" />
              </div>
            </div>
          ))}
          <button type="button" className="adm-btn adm-btn--dashed" onClick={addItem}>
            <Plus size={16} />
            Tambah Item Ticker
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
