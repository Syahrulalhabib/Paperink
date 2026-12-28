import { useState } from 'react';
import { Image as ImageIcon, Trash2, AlertCircle, Upload } from 'lucide-react';
import { sanitizeImageSrc } from '../../../utils/sanitize';
import { getDataUrlMeta } from '../../../utils/imageCompress';

export default function ImageUploadBox({
  value,
  onChange,
  label,
  onImageUpload,
  preset = 'default',
  placeholder = '/images/... atau https://...',
}) {
  const [previewError, setPreviewError] = useState(false);
  const [prevValue, setPrevValue] = useState(value);

  if (value !== prevValue) {
    setPrevValue(value);
    setPreviewError(false);
  }

  const resolvedSrc = sanitizeImageSrc(value);
  const dataMeta = getDataUrlMeta(value);

  return (
    <div className="adm-field">
      {label && (
        <label className="adm-field__label">
          <ImageIcon size={13} />
          <span>{label}</span>
        </label>
      )}
      <div className="adm-imgbox">
        <input
          type="text"
          className="adm-field__control"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />

        <div className="adm-imgbox__or">Atau Upload</div>

        <label className="adm-imgbox__drop">
          <Upload size={18} />
          <span className="adm-imgbox__drop-title">Klik untuk upload gambar</span>
          <span className="adm-imgbox__drop-sub">PNG, JPG, atau WebP (otomatis dikompres ke WebP ringan)</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            style={{ display: 'none' }}
            onChange={(e) => {
              onImageUpload(e, onChange, preset);
              e.target.value = '';
            }}
          />
        </label>

        {value && (
          <div>
            <div className="adm-imgbox__preview-head">
              <div className="adm-imgbox__meta">
                <span>Preview</span>
                {dataMeta && (
                  <span className="adm-badge-ok">
                    {dataMeta.formatLabel} · {dataMeta.kb} KB
                  </span>
                )}
              </div>
              <button type="button" className="adm-imgbox__clear" onClick={() => onChange('')}>
                <Trash2 size={13} />
                Hapus
              </button>
            </div>
            <div className="adm-imgbox__frame">
              {resolvedSrc && !previewError ? (
                <img src={resolvedSrc} alt="Preview" onError={() => setPreviewError(true)} />
              ) : (
                <div className="adm-imgbox__err">
                  <AlertCircle size={18} />
                  <span>Gagal memuat preview gambar</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
