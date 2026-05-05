import { useState, useCallback } from "react";
import type {
  TelegramExport,
  TelegramMessage,
  ExportSettings,
  Filters,
  ConversionResult,
  ProcessedMessage,
} from "../types/telegram";
import { applyFilters } from "../utils/filters";
import { processMessage } from "../utils/parser";
import { anonymizeMessages } from "../utils/anonymizer";
import { splitMessages } from "../utils/splitter";
import { createAndDownloadZip } from "../utils/zipper";

interface UseConverterReturn {
  convert: (
    data: TelegramExport,
    settings: ExportSettings,
    filters: Filters
  ) => Promise<ConversionResult>;
  download: (result: ConversionResult) => Promise<void>;
  isProcessing: boolean;
  progress: number;
}

export function useConverter(): UseConverterReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const convert = useCallback(
    async (
      data: TelegramExport,
      settings: ExportSettings,
      filters: Filters
    ): Promise<ConversionResult> => {
      setIsProcessing(true);
      setProgress(0);

      try {
        await sleep(10);
        const filteredMessages = applyFilters(data.messages, filters);
        setProgress(20);

        await sleep(10);
        let processedMessages: ProcessedMessage[] = filteredMessages.map(
          (msg: TelegramMessage) => processMessage(msg)
        );
        setProgress(40);

        processedMessages.sort((a, b) => a.date.getTime() - b.date.getTime());

        await sleep(10);
        if (settings.anonymize) {
          const anonymized = anonymizeMessages(processedMessages);
          processedMessages = anonymized.messages;
        }
        setProgress(50);

        await sleep(10);
        const files = splitMessages(processedMessages, settings, data.name);
        setProgress(80);

        const totalWords = files.reduce((sum, f) => sum + f.wordCount, 0);
        const skippedMessages = data.messages.length - filteredMessages.length;
        setProgress(100);

        return {
          success: true,
          files,
          stats: {
            processedMessages: filteredMessages.length,
            skippedMessages,
            totalWords,
            totalFiles: files.length,
          },
          chatName: data.name,
        };
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const download = useCallback(
    async (result: ConversionResult): Promise<void> => {
      await createAndDownloadZip(result);
    },
    []
  );

  return {
    convert,
    download,
    isProcessing,
    progress,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
