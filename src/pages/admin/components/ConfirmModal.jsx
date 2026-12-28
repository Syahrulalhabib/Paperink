import { createPortal } from 'react-dom';
import { AlertCircle } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Hapus',
  isDestructive = true,
}) {
  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="adm-shell">
      <div className="adm-modal-backdrop" onClick={onClose}>
        <div className="adm-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
          <div className="adm-modal__row">
            <div className={`adm-modal__icon${isDestructive ? '' : ' adm-modal__icon--info'}`}>
              <AlertCircle size={22} />
            </div>
            <div>
              <h3 className="adm-modal__title">{title}</h3>
              <p className="adm-modal__msg">{message}</p>
            </div>
          </div>

          <div className="adm-modal__foot">
            <button type="button" className="adm-btn" onClick={onClose}>
              Batal
            </button>
            <button
              type="button"
              className={`adm-btn${isDestructive ? ' adm-btn--danger' : ' adm-btn--primary'}`}
              onClick={() => {
                onConfirm();
                onClose();
              }}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
