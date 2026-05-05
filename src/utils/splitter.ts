import type {
  ProcessedMessage,
  ExportSettings,
  OutputFile,
} from "../types/telegram";
import { countWords } from "./parser";
import {
  formatMessage,
  formatFileHeader,
  wrapJsonFile,
} from "./formatters";
import { format, startOfWeek, startOfMonth } from "date-fns";

export function splitMessages(
  messages: ProcessedMessage[],
  settings: ExportSettings,
  chatName: string
): OutputFile[] {
  if (messages.length === 0) {
    return [];
  }

  switch (settings.splitMode) {
    case "days":
      return splitByPeriod(messages, settings, chatName, "day");
    case "weeks":
      return splitByPeriod(messages, settings, chatName, "week");
    case "months":
      return splitByPeriod(messages, settings, chatName, "month");
    case "words":
    default:
      return splitByWords(messages, settings, chatName);
  }
}

function splitByWords(
  messages: ProcessedMessage[],
  settings: ExportSettings,
  chatName: string
): OutputFile[] {
  const files: OutputFile[] = [];
  let currentContent: string[] = [];
  let currentWordCount = 0;
  let currentMessageCount = 0;
  let currentDateFrom: Date | null = null;
  let currentDateTo: Date | null = null;

  const saveCurrentFile = () => {
    if (currentContent.length === 0) return;

    const partNumber = files.length + 1;
    const dateRange =
      currentDateFrom && currentDateTo
        ? { from: currentDateFrom, to: currentDateTo }
        : undefined;

    let content: string;
    const fileExt = settings.outputFormat;

    if (settings.outputFormat === "json") {
      content = wrapJsonFile(
        currentContent,
        chatName,
        partNumber,
        -1
      );
    } else if (settings.outputFormat === "jsonl") {
      content = currentContent.join("\n");
    } else {
      const header = formatFileHeader(
        chatName,
        partNumber,
        -1,
        settings,
        dateRange
      );
      content = header + currentContent.join("\n\n");
    }

    files.push({
      name: `${sanitizeFileName(chatName)}_part_${String(partNumber).padStart(3, "0")}.${fileExt}`,
      content,
      wordCount: currentWordCount,
      messageCount: currentMessageCount,
      dateRange,
    });

    currentContent = [];
    currentWordCount = 0;
    currentMessageCount = 0;
    currentDateFrom = null;
    currentDateTo = null;
  };

  messages.forEach((msg) => {
    const formatted = formatMessage(msg, settings);
    const msgWordCount = countWords(formatted);

    if (
      currentWordCount + msgWordCount > settings.wordLimit &&
      currentContent.length > 0
    ) {
      saveCurrentFile();
    }

    currentContent.push(formatted);
    currentWordCount += msgWordCount;
    currentMessageCount++;

    if (!currentDateFrom || msg.date < currentDateFrom) {
      currentDateFrom = msg.date;
    }
    if (!currentDateTo || msg.date > currentDateTo) {
      currentDateTo = msg.date;
    }
  });

  saveCurrentFile();

  return updateTotalParts(files, settings, chatName);
}

function splitByPeriod(
  messages: ProcessedMessage[],
  settings: ExportSettings,
  chatName: string,
  period: "day" | "week" | "month"
): OutputFile[] {
  const groups = new Map<string, ProcessedMessage[]>();

  messages.forEach((msg) => {
    const key = getPeriodKey(msg.date, period);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(msg);
  });

  const sortedKeys = Array.from(groups.keys()).sort();

  const files: OutputFile[] = [];
  let currentContent: string[] = [];
  let currentWordCount = 0;
  let currentMessageCount = 0;
  let currentPeriodStart: string | null = null;
  let currentPeriodEnd: string | null = null;
  let currentDateFrom: Date | null = null;
  let currentDateTo: Date | null = null;

  const saveCurrentFile = () => {
    if (currentContent.length === 0) return;

    const partNumber = files.length + 1;
    const periodLabel =
      currentPeriodStart === currentPeriodEnd
        ? currentPeriodStart
        : `${currentPeriodStart}_to_${currentPeriodEnd}`;

    const dateRange =
      currentDateFrom && currentDateTo
        ? { from: currentDateFrom, to: currentDateTo }
        : undefined;

    let content: string;
    const fileExt = settings.outputFormat;

    if (settings.outputFormat === "json") {
      content = wrapJsonFile(currentContent, chatName, partNumber, -1);
    } else if (settings.outputFormat === "jsonl") {
      content = currentContent.join("\n");
    } else {
      const header = formatFileHeader(
        chatName,
        partNumber,
        -1,
        settings,
        dateRange
      );
      content = header + currentContent.join("\n\n");
    }

    files.push({
      name: `${sanitizeFileName(chatName)}_${periodLabel}.${fileExt}`,
      content,
      wordCount: currentWordCount,
      messageCount: currentMessageCount,
      dateRange,
    });

    currentContent = [];
    currentWordCount = 0;
    currentMessageCount = 0;
    currentPeriodStart = null;
    currentPeriodEnd = null;
    currentDateFrom = null;
    currentDateTo = null;
  };

  sortedKeys.forEach((key) => {
    const periodMessages = groups.get(key)!;
    const periodFormatted = periodMessages.map((msg) =>
      formatMessage(msg, settings)
    );
    const periodWordCount = periodFormatted.reduce(
      (sum, f) => sum + countWords(f),
      0
    );

    if (
      currentWordCount + periodWordCount > settings.wordLimit &&
      currentContent.length > 0
    ) {
      saveCurrentFile();
    }

    if (periodWordCount > settings.wordLimit && currentContent.length === 0) {
      currentContent = periodFormatted;
      currentWordCount = periodWordCount;
      currentMessageCount = periodMessages.length;
      currentPeriodStart = key;
      currentPeriodEnd = key;
      currentDateFrom = periodMessages[0].date;
      currentDateTo = periodMessages[periodMessages.length - 1].date;
      saveCurrentFile();
      return;
    }

    currentContent.push(...periodFormatted);
    currentWordCount += periodWordCount;
    currentMessageCount += periodMessages.length;

    if (!currentPeriodStart) {
      currentPeriodStart = key;
    }
    currentPeriodEnd = key;

    periodMessages.forEach((msg) => {
      if (!currentDateFrom || msg.date < currentDateFrom) {
        currentDateFrom = msg.date;
      }
      if (!currentDateTo || msg.date > currentDateTo) {
        currentDateTo = msg.date;
      }
    });
  });

  saveCurrentFile();

  return files;
}

function getPeriodKey(date: Date, period: "day" | "week" | "month"): string {
  switch (period) {
    case "day":
      return format(date, "yyyy-MM-dd");
    case "week":
      return format(startOfWeek(date, { weekStartsOn: 1 }), "yyyy-MM-dd");
    case "month":
      return format(startOfMonth(date), "yyyy-MM");
    default:
      return format(date, "yyyy-MM-dd");
  }
}

function updateTotalParts(
  files: OutputFile[],
  settings: ExportSettings,
  _chatName: string
): OutputFile[] {
  const totalParts = files.length;

  return files.map((file, index) => {
    let content = file.content;

    if (settings.outputFormat === "json") {
      const parsed = JSON.parse(content);
      parsed.total_parts = totalParts;
      content = JSON.stringify(parsed, null, 2);
    } else if (settings.outputFormat !== "jsonl") {
      content = content.replace(
        /Часть \d+ из -1/,
        `Часть ${index + 1} из ${totalParts}`
      );
    }

    return { ...file, content };
  });
}

function sanitizeFileName(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, "_")
    .replace(/\s+/g, "_")
    .substring(0, 50);
}
