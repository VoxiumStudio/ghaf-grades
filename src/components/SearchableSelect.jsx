import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

export default function SearchableSelect({ label, value, options, onChange, placeholder = "Search players…", emptyLabel = "No matching players" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const selected = options.find((option) => option.value === value);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;
    return options.filter((option) => `${option.label} ${option.searchText || ""}`.toLowerCase().includes(term));
  }, [options, query]);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  function choose(option) {
    onChange(option.value);
    setQuery("");
    setOpen(false);
  }

  return <div className="searchable-select" ref={rootRef}>
    {label && <span className="searchable-select-label">{label}</span>}
    <div className={`searchable-select-control${open ? " is-open" : ""}`}>
      <Search size={15} aria-hidden="true" />
      <input
        value={open ? query : (selected?.label || "")}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
        onFocus={() => { setQuery(""); setOpen(true); }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
          if (event.key === "Enter" && filtered.length === 1) { event.preventDefault(); choose(filtered[0]); }
        }}
        placeholder={open ? placeholder : (selected?.label || placeholder)}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-label={label || placeholder}
      />
      <button type="button" className="searchable-select-toggle" onClick={() => setOpen((current) => !current)} aria-label={`Toggle ${label || "options"}`}><ChevronDown size={15} /></button>
    </div>
    {open && <div className="searchable-select-menu" role="listbox">
      {filtered.length ? filtered.slice(0, 80).map((option) => <button type="button" role="option" aria-selected={option.value === value} className="searchable-select-option" key={option.value} onMouseDown={(event) => event.preventDefault()} onClick={() => choose(option)}>
        <span>{option.label}</span>{option.value === value && <Check size={14} />}
      </button>) : <div className="searchable-select-empty">{emptyLabel}</div>}
      {filtered.length > 80 && <div className="searchable-select-empty">Type a little more to narrow the list.</div>}
    </div>}
  </div>;
}
