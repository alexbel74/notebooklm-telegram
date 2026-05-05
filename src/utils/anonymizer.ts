import type { ProcessedMessage } from "../types/telegram";

export interface AnonymizeResult {
  messages: ProcessedMessage[];
  mapping: Map<string, string>;
}

export function anonymizeMessages(
  messages: ProcessedMessage[]
): AnonymizeResult {
  const mapping = new Map<string, string>();
  let counter = 1;

  const getAnonymousName = (originalName: string): string => {
    if (mapping.has(originalName)) {
      return mapping.get(originalName)!;
    }
    const anonymousName = `User${counter}`;
    mapping.set(originalName, anonymousName);
    counter++;
    return anonymousName;
  };

  const anonymizedMessages = messages.map((msg) => ({
    ...msg,
    author: getAnonymousName(msg.author),
    forwarded_from: msg.forwarded_from
      ? getAnonymousName(msg.forwarded_from)
      : undefined,
  }));

  return {
    messages: anonymizedMessages,
    mapping,
  };
}

export function createMappingFile(mapping: Map<string, string>): string {
  const lines = ["# Маппинг авторов", "# Original Name -> Anonymous Name", ""];

  mapping.forEach((anonymous, original) => {
    lines.push(`${original} -> ${anonymous}`);
  });

  return lines.join("\n");
}
