import { format } from "date-fns";
import type {
  ProcessedMessage,
  ExportSettings,
  Poll,
  Reaction,
} from "../types/telegram";

export function formatMessage(
  msg: ProcessedMessage,
  settings: ExportSettings
): string {
  // JSON/JSONL — всегда структурированный формат
  if (settings.outputFormat === "json" || settings.outputFormat === "jsonl") {
    return formatAsJson(msg, settings);
  }

  // Без форматирования — чистый текст без Markdown, но с датой/автором если включены
  if (settings.plainText) {
    return formatAsPlainText(msg, settings);
  }

  // С форматированием
  if (settings.outputFormat === "md") {
    return formatAsMd(msg, settings);
  }

  return formatAsTxt(msg, settings);
}

function formatAsPlainText(msg: ProcessedMessage, settings: ExportSettings): string {
  const parts: string[] = [];

  // Заголовок с датой и автором (если включены)
  const header = buildHeader(msg, settings);
  if (header) {
    parts.push(header);
  }

  // Пересланное сообщение
  if (settings.includeForwarded && msg.forwarded_from) {
    parts.push(`↩ ответ на сообщение от ${msg.forwarded_from}`);
  }

  // Текст сообщения
  if (msg.text) {
    parts.push(msg.text);
  }

  // Опросы (простой текст)
  if (settings.includePolls && msg.poll) {
    parts.push(formatPollPlain(msg.poll));
  }

  // Реакции (простой текст)
  if (settings.includeReactions && msg.reactions?.length) {
    parts.push(formatReactionsPlain(msg.reactions));
  }

  return parts.join("\n") + "\n";
}

function formatAsTxt(msg: ProcessedMessage, settings: ExportSettings): string {
  const parts: string[] = [];

  const header = buildHeader(msg, settings);
  if (header) {
    parts.push(header);
  }

  if (settings.includeForwarded && msg.forwarded_from) {
    parts.push(`↩ ответ на сообщение от ${msg.forwarded_from}`);
  }

  if (msg.text) {
    parts.push(msg.text);
  }

  if (settings.includeMediaLinks && msg.mediaFile) {
    const label = getMediaLabel(msg.mediaType);
    parts.push(`[${label}: ${msg.mediaFile}]`);
  }

  if (settings.includePolls && msg.poll) {
    parts.push(formatPollTxt(msg.poll));
  }

  if (settings.includeReactions && msg.reactions?.length) {
    parts.push(formatReactionsTxt(msg.reactions));
  }

  return parts.join("\n") + "\n";
}

function formatAsMd(msg: ProcessedMessage, settings: ExportSettings): string {
  const parts: string[] = [];

  const header = buildHeader(msg, settings);
  if (header) {
    parts.push(`**${header}**`);
  }

  if (settings.includeForwarded && msg.forwarded_from) {
    parts.push(`> _Переслано от ${msg.forwarded_from}_`);
  }

  if (msg.text) {
    parts.push(msg.text);
  }

  if (settings.includeMediaLinks && msg.mediaFile) {
    const label = getMediaLabel(msg.mediaType);
    parts.push(`📎 _${label}: ${msg.mediaFile}_`);
  }

  if (settings.includePolls && msg.poll) {
    parts.push(formatPollMd(msg.poll));
  }

  if (settings.includeReactions && msg.reactions?.length) {
    parts.push(formatReactionsMd(msg.reactions));
  }

  return parts.join("\n") + "\n";
}

function formatAsJson(
  msg: ProcessedMessage,
  settings: ExportSettings
): string {
  const obj: Record<string, unknown> = {};

  if (settings.includeDate) {
    obj.date = msg.date.toISOString();
  }

  if (settings.includeAuthor) {
    obj.author = msg.author;
  }

  obj.text = msg.text;

  if (settings.includeForwarded && msg.forwarded_from) {
    obj.forwarded_from = msg.forwarded_from;
  }

  if (settings.includeMediaLinks && msg.mediaFile) {
    obj.media = {
      type: msg.mediaType,
      file: msg.mediaFile,
    };
  }

  if (settings.includePolls && msg.poll) {
    obj.poll = msg.poll;
  }

  if (settings.includeReactions && msg.reactions?.length) {
    obj.reactions = msg.reactions;
  }

  return JSON.stringify(obj);
}

function buildHeader(msg: ProcessedMessage, settings: ExportSettings): string {
  const parts: string[] = [];

  if (settings.includeDate) {
    const dateStr = formatDate(msg.date, settings.dateFormat);
    parts.push(`[${dateStr}]`);
  }

  if (settings.includeAuthor) {
    parts.push(`${msg.author}:`);
  }

  return parts.join(" ");
}

function formatDate(
  date: Date,
  dateFormat: "DD.MM.YYYY" | "YYYY-MM-DD"
): string {
  const pattern =
    dateFormat === "DD.MM.YYYY" ? "dd.MM.yyyy HH:mm" : "yyyy-MM-dd HH:mm";
  return format(date, pattern);
}

function getMediaLabel(mediaType?: string): string {
  const labels: Record<string, string> = {
    photo: "Фото",
    video_file: "Видео",
    video_message: "Видеосообщение",
    voice_message: "Голосовое сообщение",
    audio_file: "Аудио",
    sticker: "Стикер",
    animation: "GIF",
    document: "Документ",
  };
  return labels[mediaType || ""] || "Медиа";
}

function formatPollPlain(poll: Poll): string {
  const lines = [`Опрос: ${poll.question}`];
  poll.answers.forEach((answer) => {
    const percent =
      poll.total_voters > 0
        ? Math.round((answer.voters / poll.total_voters) * 100)
        : 0;
    lines.push(`  ${answer.text}: ${percent}% (${answer.voters})`);
  });
  lines.push(`  Всего голосов: ${poll.total_voters}`);
  return lines.join("\n");
}

function formatPollTxt(poll: Poll): string {
  const lines = [`📊 Опрос: ${poll.question}`];
  poll.answers.forEach((answer) => {
    const percent =
      poll.total_voters > 0
        ? Math.round((answer.voters / poll.total_voters) * 100)
        : 0;
    lines.push(`  • ${answer.text}: ${percent}% (${answer.voters})`);
  });
  lines.push(`  Всего голосов: ${poll.total_voters}`);
  return lines.join("\n");
}

function formatPollMd(poll: Poll): string {
  const lines = [`📊 **Опрос: ${poll.question}**`];
  poll.answers.forEach((answer) => {
    const percent =
      poll.total_voters > 0
        ? Math.round((answer.voters / poll.total_voters) * 100)
        : 0;
    lines.push(`- ${answer.text}: **${percent}%** (${answer.voters})`);
  });
  lines.push(`_Всего голосов: ${poll.total_voters}_`);
  return lines.join("\n");
}

function formatReactionsPlain(reactions: Reaction[]): string {
  const parts = reactions.map((r) => `${r.emoji || "+"} ${r.count}`);
  return parts.join(" ");
}

function formatReactionsTxt(reactions: Reaction[]): string {
  const parts = reactions.map((r) => `${r.emoji || "👍"} ${r.count}`);
  return `Реакции: ${parts.join(", ")}`;
}

function formatReactionsMd(reactions: Reaction[]): string {
  const parts = reactions.map((r) => `${r.emoji || "👍"} ×${r.count}`);
  return `_${parts.join(" ")}_`;
}

export function formatFileHeader(
  chatName: string,
  partNumber: number,
  totalParts: number,
  settings: ExportSettings,
  dateRange?: { from: Date; to: Date }
): string {
  // Без заголовка для JSON/JSONL
  if (settings.outputFormat === "json" || settings.outputFormat === "jsonl") {
    return "";
  }

  // Без форматирования — простой заголовок
  if (settings.plainText) {
    const lines: string[] = [];
    lines.push(chatName);
    lines.push(`Часть ${partNumber} из ${totalParts}`);
    if (dateRange) {
      const fromStr = format(dateRange.from, "dd.MM.yyyy");
      const toStr = format(dateRange.to, "dd.MM.yyyy");
      lines.push(`Период: ${fromStr} - ${toStr}`);
    }
    lines.push("");
    lines.push("---");
    lines.push("");
    return lines.join("\n");
  }

  const lines: string[] = [];

  if (settings.outputFormat === "md") {
    lines.push(`# ${chatName}`);
    lines.push(`**Часть ${partNumber} из ${totalParts}**`);
  } else {
    lines.push(chatName);
    lines.push(`Часть ${partNumber} из ${totalParts}`);
  }

  if (dateRange) {
    const fromStr = format(dateRange.from, "dd.MM.yyyy");
    const toStr = format(dateRange.to, "dd.MM.yyyy");
    lines.push(`Период: ${fromStr} — ${toStr}`);
  }

  lines.push("");
  lines.push("---");
  lines.push("");

  return lines.join("\n");
}

export function wrapJsonFile(
  messages: string[],
  chatName: string,
  partNumber: number,
  totalParts: number
): string {
  return JSON.stringify(
    {
      chat_name: chatName,
      part: partNumber,
      total_parts: totalParts,
      exported_at: new Date().toISOString(),
      messages: messages.map((m) => JSON.parse(m)),
    },
    null,
    2
  );
}
