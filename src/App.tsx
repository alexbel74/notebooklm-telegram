import { useState } from "react";
import type {
  TelegramExport,
  ExportSettings,
  Filters,
  ChatStatistics,
  ConversionResult,
  AppState,
} from "./types/telegram";
import { parseTelegramExport } from "./utils/parser";
import { calculateStatistics } from "./utils/statistics";
import { useConverter } from "./hooks/useConverter";
import { DropZone } from "./components/DropZone";
import { PrivacyBadge } from "./components/PrivacyBadge";
import { Footer } from "./components/Footer";
import { Particles } from "./components/Particles";
import { useCounter, CounterDisplay } from "./components/Counter";
import { Statistics } from "./components/Statistics";
import { Settings } from "./components/Settings";
import { Filters as FiltersComponent } from "./components/Filters";
import { Progress } from "./components/Progress";
import { Result } from "./components/Result";
import { Confetti } from "./components/Confetti";

const DEFAULT_SETTINGS: ExportSettings = {
  wordLimit: 50000,
  dateFormat: "DD.MM.YYYY",
  outputFormat: "txt",
  splitMode: "words",
  includeDate: true,
  includeAuthor: true,
  includeReactions: true,
  includePolls: true,
  includeForwarded: true,
  includeMediaLinks: false,
  anonymize: false,
  plainText: false,
};

const DEFAULT_FILTERS: Filters = {
  dateFrom: "",
  dateTo: "",
  authors: [],
  keywords: "",
  keywordMode: "include",
};

export default function App() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [data, setData] = useState<TelegramExport | null>(null);
  const [statistics, setStatistics] = useState<ChatStatistics | null>(null);
  const [settings, setSettings] = useState<ExportSettings>(DEFAULT_SETTINGS);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const { convert, download, progress } = useConverter();
  const { count, increment } = useCounter();

  const handleFileLoad = async (content: string, _fileName: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const parsed = parseTelegramExport(content);
      const stats = calculateStatistics(parsed);

      setData(parsed);
      setStatistics(stats);
      setAppState("loaded");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка при парсинге файла");
    } finally {
      setIsLoading(false);
    }
  };

  const handleWordClick = (word: string) => {
    setFilters((prev) => ({
      ...prev,
      keywords: prev.keywords ? `${prev.keywords}, ${word}` : word,
      keywordMode: "include",
    }));
  };

  const handleConvert = async () => {
    if (!data) return;

    setAppState("processing");
    setError(null);

    try {
      const conversionResult = await convert(data, settings, filters);
      setResult(conversionResult);
      setAppState("completed");
      setShowConfetti(true);
      increment();
      setTimeout(() => setShowConfetti(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка при конвертации");
      setAppState("loaded");
    }
  };

  const handleDownload = () => {
    if (result) {
      download(result);
    }
  };

  const handleReset = () => {
    setAppState("idle");
    setData(null);
    setStatistics(null);
    setResult(null);
    setError(null);
    setSettings(DEFAULT_SETTINGS);
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px 20px",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      <Confetti trigger={showConfetti} />
      <Particles />

      <header style={{ textAlign: "center", marginBottom: "32px" }}>
        <img 
          src="https://i.ibb.co/MmB2wh0/Neyrocommunity-pro-logo-3.png" 
          alt="Neyro Community" className="logo-pulse" 
          style={{ 
            width: "100px", 
            height: "100px", 
            margin: "0 auto 16px", 
            display: "block",
            filter: "drop-shadow(0 0 25px rgba(212, 175, 55, 0.6))", borderRadius: "50%"
          }} 
        />
        <h1
          style={{
            fontSize: "36px",
            fontWeight: 700,
            marginBottom: "12px",
            color: "white",
          }}
        >
          Telegram → NotebookLM
        </h1>
        <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "16px", marginBottom: "8px" }}>
          Конвертируйте ваши данные в интеллектуальный формат.
        </p>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "14px", fontStyle: "italic" }}>
          Оптимизировано для нейросетевого анализа.
        </p>
        <CounterDisplay count={count} />
      </header>
      {error && (
        <div
          style={{
            backgroundColor: "rgba(239, 68, 68, 0.1)",
            border: "1px solid var(--error)",
            borderRadius: "8px",
            padding: "12px 16px",
            marginBottom: "20px",
            color: "var(--error)",
          }}
        >
          {error}
        </div>
      )}

      {appState === "idle" && (
        <>
        <PrivacyBadge />
        <DropZone
          onFileLoad={handleFileLoad}
          isLoading={isLoading}
          error={error}
        />
        </>
      )}

      {appState === "loaded" && statistics && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <Statistics stats={statistics} onWordClick={handleWordClick} />
          <Settings settings={settings} onChange={setSettings} />
          <FiltersComponent
            filters={filters}
            onChange={setFilters}
            allAuthors={statistics.allAuthors} authorStats={statistics.authorDetails}
          />

          <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
            <button
              onClick={handleReset}
              style={{
                padding: "12px 24px",
                backgroundColor: "var(--bg-tertiary)",
                border: "1px solid var(--border-color)",
                borderRadius: "8px",
                color: "var(--text-primary)",
                fontSize: "16px",
                cursor: "pointer",
              }}
            >
              ← Другой файл
            </button>
            <button
              onClick={handleConvert}
              style={{
                padding: "12px 32px",
                background: "linear-gradient(135deg, #6366f1, #a855f7)",
                border: "none",
                borderRadius: "8px",
                color: "white",
                fontSize: "16px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Конвертировать
            </button>
          </div>
        </div>
      )}

      {appState === "processing" && <Progress progress={progress} />}

      {appState === "completed" && result && (
        <Result
          result={result}
          onDownload={handleDownload}
          onReset={handleReset}
        />
      )}
      <Footer />
    </div>
  );
}
