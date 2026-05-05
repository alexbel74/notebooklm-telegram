import { format } from "date-fns";
import type { ChatStatistics } from "../types/telegram";

interface StatisticsProps {
  stats: ChatStatistics;
  onWordClick?: (word: string) => void;
}

export function Statistics({ stats, onWordClick }: StatisticsProps) {
  const formatDate = (date: Date) => format(date, "dd.MM.yyyy");
  const formatNumber = (num: number) => num.toLocaleString("ru-RU");

  const daysDiff = Math.ceil(
    (stats.dateRange.to.getTime() - stats.dateRange.from.getTime()) /
      (1000 * 60 * 60 * 24)
  ) + 1;

  return (
    <div
      style={{
        background: "linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)",
        borderRadius: "16px",
        padding: "24px",
        border: "1px solid rgba(99, 102, 241, 0.2)",
      }}
    >
      {/* Заголовок */}
      <div style={{ marginBottom: "24px" }}>
        <h2
          style={{
            margin: "0 0 4px 0",
            fontSize: "24px",
            fontWeight: 700,
            background: "linear-gradient(135deg, #6366f1, #a855f7)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {stats.chatName}
        </h2>
        <p style={{ margin: 0, fontSize: "14px", color: "var(--text-secondary)" }}>
          {formatDate(stats.dateRange.from)} — {formatDate(stats.dateRange.to)}
        </p>
      </div>

      {/* Метрики */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <MetricCard icon="💬" value={formatNumber(stats.totalMessages)} label="Сообщений" color="#6366f1" />
        <MetricCard icon="📝" value={formatNumber(stats.totalWords)} label="Слов" color="#8b5cf6" />
        <MetricCard icon="👥" value={formatNumber(stats.totalParticipants)} label="Участников" color="#a855f7" />
        <MetricCard icon="📅" value={formatNumber(daysDiff)} label="Дней" color="#d946ef" />
      </div>

      {/* Топ авторов и Активность */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        {/* Топ авторов */}
        {stats.topAuthors.length > 0 && (
          <div
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.2)",
              borderRadius: "12px",
              padding: "16px",
            }}
          >
            <h4 style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              🏆 Топ авторов
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {stats.topAuthors.slice(0, 5).map((author, index) => (
                <div key={author.name} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span
                    style={{
                      width: "24px",
                      height: "24px",
                      borderRadius: "50%",
                      background: index === 0 ? "linear-gradient(135deg, #fbbf24, #f59e0b)" : index === 1 ? "linear-gradient(135deg, #9ca3af, #6b7280)" : index === 2 ? "linear-gradient(135deg, #cd7c2f, #b45309)" : "var(--bg-tertiary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: 600,
                    }}
                  >
                    {index + 1}
                  </span>
                  <span style={{ flex: 1, fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {author.name}
                  </span>
                  <span style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
                    {formatNumber(author.messageCount)}
                  </span>
                  <span style={{ fontSize: "12px", padding: "2px 8px", backgroundColor: "rgba(99, 102, 241, 0.2)", borderRadius: "10px", color: "#818cf8" }}>
                    {author.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Активность */}
        <div style={{ backgroundColor: "rgba(0, 0, 0, 0.2)", borderRadius: "12px", padding: "16px" }}>
          <h4 style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            📈 Активность
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <ActivityItem icon="🔥" label="Самый активный день" value={stats.mostActiveDay.date} subvalue={`${formatNumber(stats.mostActiveDay.count)} сообщ.`} />
            <ActivityItem icon="📊" label="Среднее в день" value={`${formatNumber(stats.averagePerDay)} сообщ.`} />
            <ActivityItem icon="⏰" label="Пиковый час" value={`${stats.peakHour}:00 – ${stats.peakHour + 1}:00`} />
          </div>
        </div>
      </div>

      {/* Популярные слова */}
      {stats.wordCloud.length > 0 && (
        <div style={{ backgroundColor: "rgba(0, 0, 0, 0.2)", borderRadius: "12px", padding: "16px" }}>
          <h4 style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            ☁️ Популярные слова
          </h4>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {stats.wordCloud.slice(0, 20).map((item, index) => (
              <button
                key={item.word}
                onClick={() => onWordClick?.(item.word)}
                style={{
                  padding: "6px 14px",
                  background: index < 3 ? "linear-gradient(135deg, rgba(99, 102, 241, 0.3), rgba(168, 85, 247, 0.3))" : "rgba(255, 255, 255, 0.05)",
                  border: index < 3 ? "1px solid rgba(99, 102, 241, 0.5)" : "1px solid var(--border-color)",
                  borderRadius: "20px",
                  color: "var(--text-primary)",
                  fontSize: index < 3 ? "14px" : "13px",
                  fontWeight: index < 3 ? 600 : 400,
                  cursor: "pointer",
                }}
              >
                {item.word}
                <span style={{ marginLeft: "6px", opacity: 0.6, fontSize: "12px" }}>{formatNumber(item.count)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({ icon, value, label, color }: { icon: string; value: string; label: string; color: string }) {
  return (
    <div style={{ backgroundColor: "rgba(0, 0, 0, 0.2)", borderRadius: "12px", padding: "16px", textAlign: "center", borderLeft: `3px solid ${color}` }}>
      <div style={{ fontSize: "24px", marginBottom: "4px" }}>{icon}</div>
      <div style={{ fontSize: "28px", fontWeight: 700, marginBottom: "2px" }}>{value}</div>
      <div style={{ fontSize: "13px", color: "var(--text-secondary)" }}>{label}</div>
    </div>
  );
}

function ActivityItem({ icon, label, value, subvalue }: { icon: string; label: string; value: string; subvalue?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <span style={{ fontSize: "18px" }}>{icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{label}</div>
        <div style={{ fontSize: "14px", fontWeight: 500 }}>
          {value}
          {subvalue && <span style={{ marginLeft: "8px", fontSize: "12px", color: "var(--text-secondary)" }}>{subvalue}</span>}
        </div>
      </div>
    </div>
  );
}
