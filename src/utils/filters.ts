import type { TelegramMessage, Filters } from "../types/telegram";
import {
  isServiceMessage,
  extractMessageText,
  getAuthorName,
  parseMessageDate,
} from "./parser";

export function applyFilters(
  messages: TelegramMessage[],
  filters: Filters
): TelegramMessage[] {
  return messages.filter((msg) => {
    if (isServiceMessage(msg)) return false;

    if (!passesDateFilter(msg, filters)) return false;

    if (!passesAuthorFilter(msg, filters)) return false;

    if (!passesKeywordFilter(msg, filters)) return false;

    const text = extractMessageText(msg);
    if (!text.trim() && !msg.photo && !msg.file && !msg.poll) return false;

    return true;
  });
}

function passesDateFilter(msg: TelegramMessage, filters: Filters): boolean {
  if (!filters.dateFrom && !filters.dateTo) return true;

  const msgDate = parseMessageDate(msg);

  if (filters.dateFrom) {
    const fromDate = new Date(filters.dateFrom);
    fromDate.setHours(0, 0, 0, 0);
    if (msgDate < fromDate) return false;
  }

  if (filters.dateTo) {
    const toDate = new Date(filters.dateTo);
    toDate.setHours(23, 59, 59, 999);
    if (msgDate > toDate) return false;
  }

  return true;
}

function passesAuthorFilter(msg: TelegramMessage, filters: Filters): boolean {
  if (filters.authors.length === 0) return true;

  const author = getAuthorName(msg);
  return filters.authors.includes(author);
}

function passesKeywordFilter(msg: TelegramMessage, filters: Filters): boolean {
  if (!filters.keywords.trim()) return true;

  const text = extractMessageText(msg).toLowerCase();
  const keywords = filters.keywords
    .toLowerCase()
    .split(",")
    .map((k) => k.trim())
    .filter((k) => k);

  if (keywords.length === 0) return true;

  const hasKeyword = keywords.some((keyword) => text.includes(keyword));

  return filters.keywordMode === "include" ? hasKeyword : !hasKeyword;
}

export function getDatePreset(
  preset: "month" | "3months" | "year" | "all"
): { from: string; to: string } {
  const now = new Date();
  const to = now.toISOString().split("T")[0];

  let from: Date;
  switch (preset) {
    case "month":
      from = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      break;
    case "3months":
      from = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
      break;
    case "year":
      from = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
      break;
    case "all":
    default:
      return { from: "", to: "" };
  }

  return { from: from.toISOString().split("T")[0], to };
}
