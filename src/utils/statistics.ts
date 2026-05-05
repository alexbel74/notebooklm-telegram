import { format } from "date-fns";
import type {
  ChatStatistics,
  AuthorStats,
  WordFrequency,
  TelegramExport,
} from "../types/telegram";
import {
  isServiceMessage,
  extractMessageText,
  getAuthorName,
  parseMessageDate,
  countWords,
  getUniqueAuthors,
} from "./parser";
import { STOP_WORDS } from "./stopwords";

export function calculateStatistics(data: TelegramExport): ChatStatistics {
  const messages = data.messages.filter((msg) => !isServiceMessage(msg));

  let totalWords = 0;
  const authorCounts = new Map<string, number>();
  const authorWords = new Map<string, number>();
  const dayCounts = new Map<string, number>();
  const hourCounts = new Map<number, number>();
  const wordCounts = new Map<string, number>();

  let minDate: Date | null = null;
  let maxDate: Date | null = null;

  messages.forEach((msg) => {
    const text = extractMessageText(msg);
    const words = countWords(text);
    totalWords += words;

    const author = getAuthorName(msg);
    if (author && author.trim().length > 0) {
      authorCounts.set(author, (authorCounts.get(author) || 0) + 1);
      authorWords.set(author, (authorWords.get(author) || 0) + words);
    }

    const date = parseMessageDate(msg);
    
    if (!minDate || date < minDate) minDate = date;
    if (!maxDate || date > maxDate) maxDate = date;

    const dayKey = format(date, "yyyy-MM-dd");
    dayCounts.set(dayKey, (dayCounts.get(dayKey) || 0) + 1);

    const hour = date.getHours();
    hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1);

    const textWords = text.toLowerCase().match(/[a-zа-яёїієґ]{4,}/g) || [];
    textWords.forEach((word) => {
      if (!STOP_WORDS.has(word)) {
        wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
      }
    });
  });

  const totalMessages = messages.length;

  const topAuthors: AuthorStats[] = Array.from(authorCounts.entries())
    .filter(([name]) => name && name.trim().length > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, messageCount]) => ({
      name,
      messageCount,
      percentage: Math.round((messageCount / totalMessages) * 100),
    }));

  const mostActiveEntry = Array.from(dayCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const mostActiveDay = mostActiveEntry
    ? { date: mostActiveEntry[0], count: mostActiveEntry[1] }
    : { date: "", count: 0 };

  const dayCount = dayCounts.size || 1;
  const averagePerDay = Math.round(totalMessages / dayCount);

  const peakHourEntry = Array.from(hourCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  )[0];
  const peakHour = peakHourEntry ? peakHourEntry[0] : 12;

  const wordCloud: WordFrequency[] = Array.from(wordCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word, count]) => ({ word, count }));

  const allAuthors = getUniqueAuthors(data.messages);

  // Детальная статистика по авторам
  const authorDetails = new Map<string, { messages: number; words: number }>();
  authorCounts.forEach((msgCount, author) => {
    if (author && author.trim().length > 0) {
      authorDetails.set(author, {
        messages: msgCount,
        words: authorWords.get(author) || 0,
      });
    }
  });

  return {
    chatName: data.name,
    chatType: data.type,
    totalMessages,
    totalWords,
    totalParticipants: authorCounts.size,
    dateRange: {
      from: minDate || new Date(),
      to: maxDate || new Date(),
    },
    topAuthors,
    mostActiveDay,
    averagePerDay,
    peakHour,
    wordCloud,
    allAuthors,
    authorDetails,
  };
}
