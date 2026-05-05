interface ProgressProps {
  progress: number;
  message?: string;
}

export function Progress({ progress, message }: ProgressProps) {
  return (
    <div className="bg-[var(--bg-secondary)] rounded-2xl p-8 text-center space-y-6">
      <div className="relative w-32 h-32 mx-auto">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r="56"
            stroke="var(--bg-tertiary)"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx="64"
            cy="64"
            r="56"
            stroke="var(--accent)"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 56}`}
            strokeDashoffset={`${2 * Math.PI * 56 * (1 - progress / 100)}`}
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold">{Math.round(progress)}%</span>
        </div>
      </div>

      <div>
        <p className="text-lg font-medium">
          {message || "Обработка данных..."}
        </p>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Все данные обрабатываются локально
        </p>
      </div>
    </div>
  );
}
