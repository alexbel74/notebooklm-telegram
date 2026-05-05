import type { ConversionResult } from "../types/telegram";

interface ResultProps {
  result: ConversionResult;
  onDownload: () => void;
  onReset: () => void;
}

export function Result({ result, onDownload, onReset }: ResultProps) {
  const formatNumber = (num: number) => num.toLocaleString("ru-RU");

  return (
    <div className="bg-[var(--bg-secondary)] rounded-2xl p-8 text-center space-y-6">
      <div className="w-16 h-16 mx-auto bg-green-500/20 rounded-full flex items-center justify-center">
        <svg
          className="w-8 h-8 text-green-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>

      <div>
        <h2 className="text-2xl font-bold">Успешно!</h2>
        <p className="text-[var(--text-secondary)] mt-1">{result.chatName}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
        <StatBox
          label="Сообщений"
          value={formatNumber(result.stats.processedMessages)}
        />
        <StatBox
          label="Пропущено"
          value={formatNumber(result.stats.skippedMessages)}
        />
        <StatBox label="Файлов" value={formatNumber(result.stats.totalFiles)} />
        <StatBox label="Слов" value={formatNumber(result.stats.totalWords)} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
        <button
          onClick={onDownload}
          className="px-8 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Скачать ZIP
        </button>
        <button
          onClick={onReset}
          className="px-8 py-3 bg-[var(--bg-tertiary)] hover:bg-[var(--border-color)] rounded-xl font-semibold transition-colors"
        >
          Ещё файл
        </button>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[var(--bg-tertiary)] rounded-xl p-4">
      <div className="text-2xl font-bold text-indigo-400">{value}</div>
      <div className="text-xs text-[var(--text-secondary)] mt-1">{label}</div>
    </div>
  );
}
