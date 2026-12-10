"use client";

import {
  SPORT_CATEGORIES,
  CATEGORY_LABELS_ID,
  type SportCategory,
} from "@/lib/api";

interface SportTabsProps {
  activeCategory: SportCategory;
  onCategoryChange: (category: SportCategory) => void;
  counts?: Record<string, number>;
}

export default function SportTabs({
  activeCategory,
  onCategoryChange,
  counts,
}: SportTabsProps) {
  return (
    <div className="sport-tabs" id="sport-tabs" role="tablist" aria-label="Kategori Olahraga">
      {SPORT_CATEGORIES.map((cat) => {
        const count = counts?.[cat] ?? 0;
        const label = CATEGORY_LABELS_ID[cat] || cat;
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat}
            className={`sport-tab ${activeCategory === cat ? "active" : ""}`}
            onClick={() => onCategoryChange(cat)}
            id={`tab-${cat.toLowerCase()}`}
          >
            <span>{label}</span>
            {counts && <span className="tab-count">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
