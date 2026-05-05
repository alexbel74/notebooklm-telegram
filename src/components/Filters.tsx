import { useState } from "react";
import type { Filters } from "../types/telegram";
import { getDatePreset } from "../utils/filters";

interface FiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  allAuthors: string[];
  authorStats?: Map<string, { messages: number; words: number }>;
}

export function Filters({ filters, onChange, allAuthors, authorStats }: FiltersProps) {
  const [authorSearch, setAuthorSearch] = useState("");
  const [expandedAuthor, setExpandedAuthor] = useState<string | null>(null);

  const update = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const handlePreset = (preset: "month" | "3months" | "year" | "all") => {
    const { from, to } = getDatePreset(preset);
    onChange({ ...filters, dateFrom: from, dateTo: to });
  };

  const toggleAuthor = (author: string) => {
    const newAuthors = filters.authors.includes(author)
      ? filters.authors.filter((a) => a !== author)
      : [...filters.authors, author];
    update("authors", newAuthors);
  };

  const selectOnlyAuthor = (author: string) => {
    update("authors", [author]);
  };

  const selectAllAuthors = () => {
    update("authors", [...allAuthors]);
  };

  const clearAllAuthors = () => {
    update("authors", []);
  };

  // Фильтрация авторов по поиску
  const filteredAuthors = authorSearch
    ? allAuthors.filter((a) => a.toLowerCase().includes(authorSearch.toLowerCase()))
    : allAuthors;

  // Общая статистика для расчёта процентов
  const totalMessages = authorStats 
    ? Array.from(authorStats.values()).reduce((sum, s) => sum + s.messages, 0)
    : 0;
  const totalWords = authorStats
    ? Array.from(authorStats.values()).reduce((sum, s) => sum + s.words, 0)
    : 0;

  return (
    <div
      style={{
        backgroundColor: "var(--bg-secondary)",
        borderRadius: "16px",
        padding: "24px",
        border: "1px solid var(--border-color)",
      }}
    >
      <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
        🔍 Фильтры
      </h3>

      {/* Период */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "12px", fontSize: "14px", color: "#a0a0b0", fontWeight: 500 }}>
          Период
        </label>
        <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
          <PresetButton label="Месяц" onClick={() => handlePreset("month")} />
          <PresetButton label="3 месяца" onClick={() => handlePreset("3months")} />
          <PresetButton label="Год" onClick={() => handlePreset("year")} />
          <PresetButton label="Всё время" onClick={() => handlePreset("all")} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontSize: "12px", color: "#a0a0b0" }}>От</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => update("dateFrom", e.target.value)}
              style={{ width: "100%", padding: "10px 12px", backgroundColor: "#1a1a25", border: "1px solid #2a2a3a", borderRadius: "8px", color: "#ffffff", fontSize: "14px" }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontSize: "12px", color: "#a0a0b0" }}>До</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => update("dateTo", e.target.value)}
              style={{ width: "100%", padding: "10px 12px", backgroundColor: "#1a1a25", border: "1px solid #2a2a3a", borderRadius: "8px", color: "#ffffff", fontSize: "14px" }}
            />
          </div>
        </div>
      </div>

      {/* Авторы */}
      {allAuthors.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <label style={{ fontSize: "14px", color: "#a0a0b0", fontWeight: 500 }}>
              Авторы
              <span style={{ marginLeft: "8px", fontSize: "12px", color: "#6366f1" }}>
                {filters.authors.length} из {allAuthors.length}
              </span>
            </label>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={selectAllAuthors} style={{ background: "none", border: "none", color: "#6366f1", fontSize: "13px", cursor: "pointer", padding: 0 }}>
                Выбрать всех
              </button>
              <button onClick={clearAllAuthors} style={{ background: "none", border: "none", color: "#a0a0b0", fontSize: "13px", cursor: "pointer", padding: 0 }}>
                Сбросить
              </button>
            </div>
          </div>
          
          {/* Поиск по авторам */}
          <input
            type="text"
            value={authorSearch}
            onChange={(e) => setAuthorSearch(e.target.value)}
            placeholder="🔍 Найти автора..."
            style={{ width: "100%", padding: "10px 14px", backgroundColor: "#1a1a25", border: "1px solid #2a2a3a", borderRadius: "8px", color: "#ffffff", fontSize: "14px", marginBottom: "8px" }}
          />
          
          <div style={{ maxHeight: "300px", overflowY: "auto", backgroundColor: "#1a1a25", borderRadius: "10px", padding: "8px", border: "1px solid #2a2a3a" }}>
            {filteredAuthors.length === 0 ? (
              <div style={{ padding: "12px", textAlign: "center", color: "#a0a0b0", fontSize: "14px" }}>
                Авторы не найдены
              </div>
            ) : (
              filteredAuthors.map((author) => {
                const stats = authorStats?.get(author);
                const isSelected = filters.authors.includes(author);
                const isExpanded = expandedAuthor === author;
                const msgPercent = stats && totalMessages ? ((stats.messages / totalMessages) * 100).toFixed(1) : "0";
                const wordPercent = stats && totalWords ? ((stats.words / totalWords) * 100).toFixed(1) : "0";
                const avgWordsPerMsg = stats && stats.messages > 0 ? Math.round(stats.words / stats.messages) : 0;
                
                return (
                  <div key={author} style={{ marginBottom: "2px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px 12px",
                        borderRadius: "6px",
                        backgroundColor: isSelected ? "rgba(99, 102, 241, 0.2)" : isExpanded ? "rgba(99, 102, 241, 0.1)" : "transparent",
                        cursor: "pointer",
                      }}
                      onClick={() => setExpandedAuthor(isExpanded ? null : author)}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleAuthor(author);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        style={{ accentColor: "#6366f1", width: "18px", height: "18px", cursor: "pointer", flexShrink: 0 }}
                      />
                      <span style={{ flex: 1, fontSize: "14px", color: "#ffffff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {author}
                      </span>
                      {stats && (
                        <span style={{ fontSize: "12px", color: "#6366f1", flexShrink: 0 }}>
                          {stats.messages.toLocaleString()}
                        </span>
                      )}
                      <span style={{ fontSize: "12px", color: "#a0a0b0", flexShrink: 0 }}>
                        {isExpanded ? "▲" : "▼"}
                      </span>
                    </div>
                    
                    {/* Развёрнутая статистика автора */}
                    {isExpanded && stats && (
                      <div style={{
                        margin: "8px 0 12px 0",
                        padding: "16px",
                        background: "linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15))",
                        borderRadius: "12px",
                        border: "1px solid rgba(99, 102, 241, 0.3)",
                      }}>
                        <div style={{ fontSize: "15px", color: "#ffffff", marginBottom: "16px", fontWeight: 600 }}>
                          📊 Статистика: {author}
                        </div>
                        
                        {/* Метрики в сетке */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                          <div style={{ backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "8px", padding: "12px", textAlign: "center" }}>
                            <div style={{ fontSize: "24px", fontWeight: 700, color: "#6366f1" }}>
                              {stats.messages.toLocaleString()}
                            </div>
                            <div style={{ fontSize: "12px", color: "#a0a0b0" }}>сообщений</div>
                            <div style={{ fontSize: "11px", color: "#6366f1", marginTop: "4px" }}>
                              {msgPercent}% от всех
                            </div>
                          </div>
                          <div style={{ backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "8px", padding: "12px", textAlign: "center" }}>
                            <div style={{ fontSize: "24px", fontWeight: 700, color: "#a855f7" }}>
                              {stats.words.toLocaleString()}
                            </div>
                            <div style={{ fontSize: "12px", color: "#a0a0b0" }}>слов</div>
                            <div style={{ fontSize: "11px", color: "#a855f7", marginTop: "4px" }}>
                              {wordPercent}% от всех
                            </div>
                          </div>
                        </div>
                        
                        {/* Дополнительная статистика */}
                        <div style={{ backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "8px", padding: "12px", marginBottom: "16px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontSize: "13px", color: "#a0a0b0" }}>Среднее слов в сообщении:</span>
                            <span style={{ fontSize: "15px", fontWeight: 600, color: "#ffffff" }}>{avgWordsPerMsg}</span>
                          </div>
                        </div>
                        
                        {/* Кнопка экспорта */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            selectOnlyAuthor(author);
                          }}
                          style={{
                            width: "100%",
                            padding: "12px",
                            background: "linear-gradient(135deg, #6366f1, #a855f7)",
                            border: "none",
                            borderRadius: "8px",
                            color: "#ffffff",
                            fontSize: "14px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          📤 Экспортировать только сообщения {author.split(" ")[0]}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Ключевые слова */}
      <div>
        <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", color: "#a0a0b0", fontWeight: 500 }}>
          Ключевые слова
        </label>
        <input
          type="text"
          value={filters.keywords}
          onChange={(e) => update("keywords", e.target.value)}
          placeholder="слово1, слово2, слово3"
          style={{ width: "100%", padding: "12px 14px", backgroundColor: "#1a1a25", border: "1px solid #2a2a3a", borderRadius: "10px", color: "#ffffff", fontSize: "14px", marginBottom: "10px" }}
        />
        <div style={{ display: "flex", gap: "16px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "14px", color: filters.keywordMode === "include" ? "#6366f1" : "#a0a0b0" }}>
            <input type="radio" name="keywordMode" checked={filters.keywordMode === "include"} onChange={() => update("keywordMode", "include")} style={{ accentColor: "#6366f1" }} />
            Включить
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "14px", color: filters.keywordMode === "exclude" ? "#6366f1" : "#a0a0b0" }}>
            <input type="radio" name="keywordMode" checked={filters.keywordMode === "exclude"} onChange={() => update("keywordMode", "exclude")} style={{ accentColor: "#6366f1" }} />
            Исключить
          </label>
        </div>
      </div>
    </div>
  );
}

function PresetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{ padding: "8px 16px", backgroundColor: "#1a1a25", border: "1px solid #2a2a3a", borderRadius: "8px", color: "#ffffff", fontSize: "13px", cursor: "pointer" }}
    >
      {label}
    </button>
  );
}
