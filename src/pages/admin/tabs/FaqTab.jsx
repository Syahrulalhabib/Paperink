import { HelpCircle, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import SectionCard from '../components/SectionCard';
import InputField from '../components/InputField';
import ToggleSwitch from '../components/ToggleSwitch';
import { uid } from '../../../utils/sanitize';

export default function FaqTab({ formData, setFormData, updateSection, confirmAction }) {
  const faq = formData.faq || {};
  const items = faq.items || [];
  const enabled = formData.sections?.faq !== false;

  const updateItem = (idx, field, value) => {
    setFormData((prev) => {
      const next = [...(prev.faq?.items || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, faq: { ...prev.faq, items: next } };
    });
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    setFormData((prev) => {
      const next = [...(prev.faq?.items || [])];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, faq: { ...prev.faq, items: next } };
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      faq: {
        ...prev.faq,
        items: [...(prev.faq?.items || []), { id: uid('faq'), q: 'Pertanyaan baru?', a: '' }],
      },
    }));
  };

  const removeItem = (idx) => {
    confirmAction({
      title: 'Hapus Pertanyaan FAQ?',
      message: `Hapus pertanyaan "${items[idx]?.q || idx + 1}"?`,
      onConfirm: () => {
        setFormData((prev) => ({
          ...prev,
          faq: {
            ...prev.faq,
            items: (prev.faq?.items || []).filter((_, i) => i !== idx),
          },
        }));
      },
    });
  };

  return (
    <div className="adm-stack" style={{ gap: 24 }}>
      <SectionCard
        icon={HelpCircle}
        title="Header Section FAQ"
        action={(
          <ToggleSwitch
            checked={enabled}
            onChange={(v) => updateSection('sections', 'faq', v)}
            label={enabled ? 'Aktif' : 'Nonaktif'}
          />
        )}
      >
        <div className="adm-grid-2">
          <InputField label="Tag Section" value={faq.tag} onChange={(e) => updateSection('faq', 'tag', e.target.value)} />
          <InputField label="Judul Section" value={faq.title} onChange={(e) => updateSection('faq', 'title', e.target.value)} />
        </div>
      </SectionCard>

      <SectionCard
        icon={HelpCircle}
        title={`Daftar Tanya Jawab (${items.length})`}
        description="Pertanyaan ditampilkan sebagai accordion yang bisa dibuka-tutup oleh pengunjung."
      >
        <div className="adm-stack">
          {items.map((item, idx) => (
            <div className="adm-item" key={item.id || idx}>
              <div className="adm-item__head">
                <div className="adm-item__title">
                  <span>FAQ #{idx + 1}</span>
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
              <InputField label="Pertanyaan" value={item.q} onChange={(e) => updateItem(idx, 'q', e.target.value)} />
              <InputField label="Jawaban" value={item.a} onChange={(e) => updateItem(idx, 'a', e.target.value)} isTextarea rows={3} />
            </div>
          ))}
          <button type="button" className="adm-btn adm-btn--dashed" onClick={addItem}>
            <Plus size={16} />
            Tambah FAQ Baru
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
