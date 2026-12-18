import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./SearchableSelect.module.css";

export interface SearchableOption {
  value: string | number;
  label: string;
  meta?: string;
}

interface SearchableSelectProps {
  id?: string;
  options: SearchableOption[];
  value: string | number | null | undefined;
  onChange: (value: string | number) => void;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
}

export function SearchableSelect({
  id,
  options,
  value,
  onChange,
  placeholder = "Поиск...",
  emptyText = "Ничего не найдено",
  disabled = false,
  className,
}: SearchableSelectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.value) === String(value)) ?? null,
    [options, value]
  );

  const [query, setQuery] = useState("");
  const [isFiltering, setIsFiltering] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (!isFiltering) {
      setQuery(selectedOption?.label ?? "");
    }
  }, [selectedOption, isFiltering]);

  const filtered = useMemo(() => {
    if (!isFiltering || !query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.meta && opt.meta.toLowerCase().includes(q))
    );
  }, [options, query, isFiltering]);

  useEffect(() => {
    const onDocMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setIsFiltering(false);
        setQuery(selectedOption?.label ?? "");
      }
    };
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [selectedOption]);

  const selectOption = (opt: SearchableOption) => {
    onChange(opt.value);
    setQuery(opt.label);
    setIsFiltering(false);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0 && filtered[activeIndex]) {
      e.preventDefault();
      selectOption(filtered[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setIsFiltering(false);
      setQuery(selectedOption?.label ?? "");
    }
  };

  return (
    <div
      ref={containerRef}
      className={`${styles.root} ${className ?? ""}`}
    >
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        className={styles.input}
        value={query}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        onFocus={() => {
          if (disabled) return;
          setOpen(true);
          setIsFiltering(false);
          setActiveIndex(-1);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsFiltering(true);
          setOpen(true);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />

      {open && !disabled && (
        <div className={styles.menu} role="listbox">
          {filtered.length === 0 ? (
            <div className={styles.empty}>{emptyText}</div>
          ) : (
            filtered.map((opt, idx) => {
              const isSelected = String(opt.value) === String(value);
              const isActive = idx === activeIndex;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`${styles.option} ${isSelected ? styles.optionSelected : ""} ${isActive ? styles.optionActive : ""}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectOption(opt);
                  }}
                >
                  <span>{opt.label}</span>
                  {opt.meta && <span className={styles.meta}>{opt.meta}</span>}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}