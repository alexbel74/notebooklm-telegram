import type { ExportSettings } from "../types/telegram";

interface SettingsProps {
  settings: ExportSettings;
  onChange: (settings: ExportSettings) => void;
}

const WORD_LIMITS = [
  50000, 100000, 150000, 200000, 250000, 300000, 350000, 400000, 450000, 500000,
];

export function Settings({ settings, onChange }: SettingsProps) {
  const update = <K extends keyof ExportSettings>(
    key: K,
    value: ExportSettings[K]
  ) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div
      style={{
        backgroundColor: "var(--bg-secondary)",
        borderRadius: "12px",
        padding: "20px",
        border: "1px solid var(--border-color)",
      }}
    >
      <h3
        style={{
          margin: "0 0 16px 0",
          fontSize: "16px",
          fontWeight: 600,
        }}
      >
        Настройки экспорта
      </h3>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "20px",
        }}
      >
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "14px",
              color: "var(--text-secondary)",
            }}
          >
            Лимит слов на файл
          </label>
          <select
            value={settings.wordLimit}
            onChange={(e) => update("wordLimit", Number(e.target.value))}
            style={{
              width: "100%",
              padding: "10px 12px",
              backgroundColor: "var(--bg-tertiary)",
              border: "1px solid var(--border-color)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontSize: "14px",
            }}
          >
            {WORD_LIMITS.map((limit) => (
              <option key={limit} value={limit}>
                {(limit / 1000).toLocaleString()} 000 слов
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "14px",
              color: "var(--text-secondary)",
            }}
          >
            Формат даты
          </label>
          <select
            value={settings.dateFormat}
            onChange={(e) =>
              update("dateFormat", e.target.value as "DD.MM.YYYY" | "YYYY-MM-DD")
            }
            style={{
              width: "100%",
              padding: "10px 12px",
              backgroundColor: "var(--bg-tertiary)",
              border: "1px solid var(--border-color)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontSize: "14px",
            }}
          >
            <option value="DD.MM.YYYY">14.02.2020</option>
            <option value="YYYY-MM-DD">2020-02-14</option>
          </select>
        </div>

        <div>
          <label
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "14px",
              color: "var(--text-secondary)",
            }}
          >
            Формат файла
          </label>
          <select
            value={settings.outputFormat}
            onChange={(e) =>
              update(
                "outputFormat",
                e.target.value as "txt" | "md" | "json" | "jsonl"
              )
            }
            style={{
              width: "100%",
              padding: "10px 12px",
              backgroundColor: "var(--bg-tertiary)",
              border: "1px solid var(--border-color)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontSize: "14px",
            }}
          >
            <option value="txt">Текст (.txt)</option>
            <option value="md">Markdown (.md)</option>
            <option value="json">JSON (.json)</option>
            <option value="jsonl">JSONL (.jsonl)</option>
          </select>
        </div>

        <div>
          <label
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "14px",
              color: "var(--text-secondary)",
            }}
          >
            Разбивка
          </label>
          <select
            value={settings.splitMode}
            onChange={(e) =>
              update(
                "splitMode",
                e.target.value as "words" | "days" | "weeks" | "months"
              )
            }
            style={{
              width: "100%",
              padding: "10px 12px",
              backgroundColor: "var(--bg-tertiary)",
              border: "1px solid var(--border-color)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontSize: "14px",
            }}
          >
            <option value="words">По словам</option>
            <option value="days">По дням</option>
            <option value="weeks">По неделям</option>
            <option value="months">По месяцам</option>
          </select>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          paddingTop: "16px",
          borderTop: "1px solid var(--border-color)",
        }}
      >
        <Checkbox
          label="Дата и время"
          checked={settings.includeDate}
          onChange={(v) => update("includeDate", v)}
        />
        <Checkbox
          label="Имя автора"
          checked={settings.includeAuthor}
          onChange={(v) => update("includeAuthor", v)}
        />
        <Checkbox
          label="Реакции"
          checked={settings.includeReactions}
          onChange={(v) => update("includeReactions", v)}
        />
        <Checkbox
          label="Опросы"
          checked={settings.includePolls}
          onChange={(v) => update("includePolls", v)}
        />
        <Checkbox
          label="Пересланные"
          checked={settings.includeForwarded}
          onChange={(v) => update("includeForwarded", v)}
        />
        <Checkbox
          label="Ссылки на медиа"
          checked={settings.includeMediaLinks}
          onChange={(v) => update("includeMediaLinks", v)}
        />
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          paddingTop: "16px",
          marginTop: "16px",
          borderTop: "1px solid var(--border-color)",
        }}
      >
        <Checkbox
          label="Без форматирования"
          checked={settings.plainText}
          onChange={(v) => update("plainText", v)}
        />
        <Checkbox
          label="Анонимизировать авторов"
          checked={settings.anonymize}
          onChange={(v) => update("anonymize", v)}
        />
      </div>
    </div>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        fontSize: "14px",
        padding: "6px 12px",
        backgroundColor: checked ? "var(--bg-tertiary)" : "transparent",
        borderRadius: "6px",
        border: `1px solid ${checked ? "var(--accent)" : "var(--border-color)"}`,
        transition: "all 0.2s",
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{
          accentColor: "var(--accent)",
          width: "16px",
          height: "16px",
        }}
      />
      {label}
    </label>
  );
}
