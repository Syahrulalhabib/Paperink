import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Check, Plus, X } from 'lucide-react';

export default function CategoryCombobox({
  value = '',
  options = [],
  onChange,
  placeholder = 'Pilih atau ketik kategori baru...',
}) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const query = value.trim();

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    const list = q
      ? options.filter((opt) => opt.toLowerCase().includes(q))
      : options;
    return list;
  }, [options, query]);

  const hasExactMatch = useMemo(
    () => Boolean(query && options.some((opt) => opt.toLowerCase() === query.toLowerCase())),
    [options, query]
  );

  const menuItems = useMemo(() => {
    const entries = [];
    if (query && !hasExactMatch) {
      entries.push({ type: 'create', value: query, label: `Buat kategori baru: "${query}"` });
    }
    for (const opt of filtered) {
      entries.push({ type: 'option', value: opt, label: opt });
    }
    return entries;
  }, [filtered, query, hasExactMatch]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const selectValue = (nextVal) => {
    onChange(nextVal);
    setOpen(false);
    setActiveIdx(0);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIdx(0);
        return;
      }
      setActiveIdx((prev) => (menuItems.length ? (prev + 1) % menuItems.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIdx(Math.max(0, menuItems.length - 1));
        return;
      }
      setActiveIdx((prev) => (menuItems.length ? (prev - 1 + menuItems.length) % menuItems.length : 0));
    } else if (e.key === 'Enter' && open && menuItems[activeIdx]) {
      e.preventDefault();
      selectValue(menuItems[activeIdx].value);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="adm-combo" ref={wrapRef}>
      <div className={`adm-combo__control${open ? ' open' : ''}`}>
        <input
          ref={inputRef}
          type="text"
          className="adm-combo__input"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setActiveIdx(0);
            if (!open) setOpen(true);
          }}
          onFocus={() => {
            setOpen(true);
            setActiveIdx(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          autoComplete="off"
        />
        <div className="adm-combo__actions">
          {value && (
            <button
              type="button"
              className="adm-combo__btn"
              onClick={() => {
                onChange('');
                inputRef.current?.focus();
              }}
              aria-label="Hapus kategori"
            >
              <X size={14} />
            </button>
          )}
          <button
            type="button"
            className={`adm-combo__btn adm-combo__chevron${open ? ' open' : ''}`}
            onClick={() => {
              setOpen((p) => !p);
              inputRef.current?.focus();
            }}
            aria-label={open ? 'Tutup daftar kategori' : 'Buka daftar kategori'}
          >
            <ChevronDown size={16} />
          </button>
        </div>
      </div>

      {open && (
        <ul className="adm-combo__menu" role="listbox">
          {menuItems.length === 0 ? (
            <li className="adm-combo__empty">Ketik nama kategori baru...</li>
          ) : (
            menuItems.map((entry, idx) => {
              const isSelected = value.trim().toLowerCase() === entry.value.toLowerCase();
              const isActive = idx === activeIdx;
              return (
                <li
                  key={`${entry.type}-${entry.value}`}
                  role="option"
                  aria-selected={isSelected}
                  className={`adm-combo__option${isActive ? ' active' : ''}${entry.type === 'create' ? ' adm-combo__option--create' : ''}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseDown={(e) => {
                    // Cegah blur sebelum seleksi tereksekusi
                    e.preventDefault();
                    selectValue(entry.value);
                  }}
                >
                  <span className="adm-combo__option-left">
                    {entry.type === 'create' ? <Plus size={14} /> : null}
                    <span>{entry.label}</span>
                  </span>
                  {entry.type === 'option' && isSelected && <Check size={14} />}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
