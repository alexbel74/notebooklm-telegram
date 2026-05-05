import type {
  TelegramExport,
  TelegramMessage,
  TextEntity,
  ProcessedMessage,
} from "../types/telegram";

export function parseTelegramExport(jsonString: string): TelegramExport {
  let data: unknown;
  
  try {
    data = JSON.parse(jsonString);
  } catch {
    throw new Error("Файл не является валидным JSON");
  }

  if (!data || typeof data !== "object") {
    throw new Error("Неверная структура файла");
  }

  const obj = data as Record<string, unknown>;

  if (!obj.name || !Array.isArray(obj.messages)) {
    throw new Error(
      "Неверная структура файла. Убедитесь, что это экспорт из Telegram Desktop"
    );
  }

  return data as TelegramExport;
}

export function extractMessageText(message: TelegramMessage): string {
  if (typeof message.text === "string") {
    return message.text;
  }

  if (Array.isArray(message.text)) {
    return message.text.map((entity: TextEntity) => entity.text).join("");
  }

  return "";
}

export function isServiceMessage(message: TelegramMessage): boolean {
  return message.type === "service";
}

export function getAuthorName(message: TelegramMessage): string {
  return message.from || message.actor || "Unknown";
}

export function countWords(text: string): number {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).length;
}

export function getUniqueAuthors(messages: TelegramMessage[]): string[] {
  const authors = new Set<string>();

  messages.forEach((msg) => {
    if (!isServiceMessage(msg)) {
      const author = getAuthorName(msg);
      if (author && author !== "Unknown") {
        authors.add(author);
      }
    }
  });

  return Array.from(authors).sort((a, b) =>
    a.toLowerCase().localeCompare(b.toLowerCase())
  );
}

export function parseMessageDate(message: TelegramMessage): Date {
  if (message.date_unixtime) {
    return new Date(parseInt(message.date_unixtime) * 1000);
  }
  return new Date(message.date);
}

export function processMessage(message: TelegramMessage): ProcessedMessage {
  return {
    id: message.id,
    date: parseMessageDate(message),
    author: getAuthorName(message),
    text: extractMessageText(message),
    forwarded_from: message.forwarded_from,
    reactions: message.reactions,
    poll: message.poll,
    mediaType: message.media_type,
    mediaFile: message.file || message.photo,
  };
}

export function getMessageCount(messages: TelegramMessage[]): number {
  return messages.filter((msg) => !isServiceMessage(msg)).length;
}
