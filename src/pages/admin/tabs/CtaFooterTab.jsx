import { Megaphone, Phone, Store, Clock, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import SectionCard from '../components/SectionCard';
import InputField from '../components/InputField';
import ToggleSwitch from '../components/ToggleSwitch';
import { CHANNEL_ICONS } from '../../../utils/icons';
import { uid } from '../../../utils/sanitize';

export default function CtaFooterTab({ formData, setFormData, updateSection, confirmAction }) {
  const cta = formData.ctaBanner || {};
  const footer = formData.footer || {};
  const channels = footer.channels || [];
  const hours = footer.hours || [];
  const ctaEnabled = formData.sections?.ctaBanner !== false;

  const updateChannel = (idx, field, value) => {
    setFormData((prev) => {
      const next = [...(prev.footer?.channels || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, footer: { ...prev.footer, channels: next } };
    });
  };

  const moveChannel = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= channels.length) return;
    setFormData((prev) => {
      const next = [...(prev.footer?.channels || [])];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, footer: { ...prev.footer, channels: next } };
    });
  };

  const addChannel = () => {
    setFormData((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        channels: [
          ...(prev.footer?.channels || []),
          { id: uid('ch'), name: 'Channel Baru', handle: '@paperink', href: 'https://', icon: 'globe' },
        ],
      },
    }));
  };

  const removeChannel = (idx) => {
    confirmAction({
      title: 'Hapus Official Store / Sosmed?',
      message: `Hapus "${channels[idx]?.name || 'channel ini'}" dari footer?`,
      onConfirm: () => {
        setFormData((prev) => ({
          ...prev,
          footer: {
            ...prev.footer,
            channels: (prev.footer?.channels || []).filter((_, i) => i !== idx),
          },
        }));
      },
    });
  };

  const updateHour = (idx, field, value) => {
    setFormData((prev) => {
      const next = [...(prev.footer?.hours || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, footer: { ...prev.footer, hours: next } };
    });
  };

  const addHour = () => {
    setFormData((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        hours: [...(prev.footer?.hours || []), { id: uid('hr'), day: 'Hari', time: '09.00 – 17.00 WIB' }],
      },
    }));
  };

  const removeHour = (idx) => {
    setFormData((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        hours: (prev.footer?.hours || []).filter((_, i) => i !== idx),
      },
    }));
  };

  return (
    <div className="adm-stack" style={{ gap: 24 }}>
      <SectionCard
        icon={Megaphone}
        title="Banner CTA Kolaborasi"
        description="Bagian ajakan hubungi tim sebelum footer."
        action={(
          <ToggleSwitch
            checked={ctaEnabled}
            onChange={(v) => updateSection('sections', 'ctaBanner', v)}
            label={ctaEnabled ? 'Aktif' : 'Nonaktif'}
          />
        )}
      >
        <div className="adm-grid-2">
          <InputField label="Tag Banner" value={cta.tag} onChange={(e) => updateSection('ctaBanner', 'tag', e.target.value)} />
          <InputField label="Judul Banner" value={cta.title} onChange={(e) => updateSection('ctaBanner', 'title', e.target.value)} isTextarea rows={2} />
        </div>
        <InputField label="Subjudul" value={cta.subtitle} onChange={(e) => updateSection('ctaBanner', 'subtitle', e.target.value)} isTextarea rows={2} />
        <div className="adm-grid-2">
          <InputField label="Label Tombol Utama (WA)" value={cta.primaryLabel} onChange={(e) => updateSection('ctaBanner', 'primaryLabel', e.target.value)} />
          <InputField label="Pesan WhatsApp CTA Banner" value={cta.primaryWaText} onChange={(e) => updateSection('ctaBanner', 'primaryWaText', e.target.value)} />
        </div>
        <div className="adm-grid-3">
          <InputField label="Label Tombol Sekunder" value={cta.secondaryLabel} onChange={(e) => updateSection('ctaBanner', 'secondaryLabel', e.target.value)} />
          <InputField label="Target Tombol Sekunder" value={cta.secondaryTarget} onChange={(e) => updateSection('ctaBanner', 'secondaryTarget', e.target.value)} placeholder="#produk" />
          <InputField label="Baris Info Kecil" value={cta.infoText} onChange={(e) => updateSection('ctaBanner', 'infoText', e.target.value)} />
        </div>
      </SectionCard>

      <SectionCard
        icon={Phone}
        title="Brand, Kontak & Copyright Footer"
        description="Atur deskripsi brand, nomor telepon, alamat, dan copyright pada bagian footer."
      >
        <InputField label="Judul Kolom Kontak" value={footer.contactTitle} onChange={(e) => updateSection('footer', 'contactTitle', e.target.value)} />
        <InputField label="Deskripsi Brand Footer" value={footer.description} onChange={(e) => updateSection('footer', 'description', e.target.value)} isTextarea rows={2} />
        <div className="adm-grid-2">
          <InputField label="Tampilan Nomor Telepon" value={footer.phoneDisplay} onChange={(e) => updateSection('footer', 'phoneDisplay', e.target.value)} placeholder="+62 878-0008-8006" />
          <InputField label="Teks Copyright" value={footer.copyright} onChange={(e) => updateSection('footer', 'copyright', e.target.value)} />
        </div>
        <InputField label="Alamat Lengkap" value={footer.address} onChange={(e) => updateSection('footer', 'address', e.target.value)} isTextarea rows={2} helperText="Gunakan Enter untuk baris baru." />
      </SectionCard>

      <SectionCard
        icon={Store}
        title={`Official Store & Media Sosial (${channels.length})`}
        description="Kelola kartu Instagram, Tokopedia, Shopee, atau channel lain di footer."
      >
        <div className="adm-grid-2">
          <InputField label="Judul Kolom" value={footer.channelsTitle} onChange={(e) => updateSection('footer', 'channelsTitle', e.target.value)} />
          <InputField label="Subdeskripsi Kolom" value={footer.channelsDesc} onChange={(e) => updateSection('footer', 'channelsDesc', e.target.value)} />
        </div>
        <div className="adm-stack">
          {channels.map((ch, idx) => (
            <div className="adm-item" key={ch.id || idx}>
              <div className="adm-item__head">
                <div className="adm-item__title">
                  <span>{ch.name || `Channel #${idx + 1}`}</span>
                  <span className="adm-item__badge">{ch.handle || ''}</span>
                </div>
                <div className="adm-item__actions">
                  <button type="button" className="adm-mini-btn" disabled={idx === 0} onClick={() => moveChannel(idx, -1)} aria-label="Geser naik">
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn" disabled={idx === channels.length - 1} onClick={() => moveChannel(idx, 1)} aria-label="Geser turun">
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" className="adm-mini-btn adm-mini-btn--danger" onClick={() => removeChannel(idx)} aria-label="Hapus">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="adm-grid-2">
                <InputField label="Nama Platform" value={ch.name} onChange={(e) => updateChannel(idx, 'name', e.target.value)} />
                <InputField label="Handle / Nama Toko" value={ch.handle} onChange={(e) => updateChannel(idx, 'handle', e.target.value)} />
              </div>
              <div className="adm-grid-2">
                <InputField label="URL Lengkap" value={ch.href} onChange={(e) => updateChannel(idx, 'href', e.target.value)} placeholder="https://..." />
                <div className="adm-field">
                  <label className="adm-field__label">Ikon</label>
                  <select className="adm-field__control" value={ch.icon || 'globe'} onChange={(e) => updateChannel(idx, 'icon', e.target.value)}>
                    {CHANNEL_ICONS.map((ic) => (
                      <option key={ic.key} value={ic.key}>{ic.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
          <button type="button" className="adm-btn adm-btn--dashed" onClick={addChannel}>
            <Plus size={16} />
            Tambah Store / Media Sosial
          </button>
        </div>
      </SectionCard>

      <SectionCard
        icon={Clock}
        title="Jam Operasional"
        description="Daftar baris hari & jam operasional pada kolom kanan footer."
      >
        <InputField label="Judul Kolom Jam Operasional" value={footer.hoursTitle} onChange={(e) => updateSection('footer', 'hoursTitle', e.target.value)} />
        <div className="adm-stack">
          {hours.map((h, idx) => (
            <div className="adm-item" key={h.id || idx} style={{ padding: 14 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                <InputField label="Hari" value={h.day} onChange={(e) => updateHour(idx, 'day', e.target.value)} placeholder="Senin – Jumat" />
                <InputField label="Jam" value={h.time} onChange={(e) => updateHour(idx, 'time', e.target.value)} placeholder="09.00 – 17.00 WIB" />
                <button type="button" className="adm-mini-btn adm-mini-btn--danger" style={{ height: 40, width: 40, flexShrink: 0 }} onClick={() => removeHour(idx)} aria-label="Hapus baris jam">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
          <button type="button" className="adm-btn adm-btn--dashed" onClick={addHour}>
            <Plus size={16} />
            Tambah Baris Jam Operasional
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
