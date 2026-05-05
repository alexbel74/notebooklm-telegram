export interface TelegramExport {
  name: string;
  type: ChatType;
  id: number;
  messages: TelegramMessage[];
}

export type ChatType =
  | "personal_chat"
  | "private_group"
  | "public_group"
  | "public_supergroup"
  | "private_supergroup"
  | "public_channel"
  | "private_channel"
  | "saved_messages"
  | "bot_chat";

export interface TelegramMessage {
  id: number;
  type: "message" | "service";
  date: string;
  date_unixtime?: string;
  from?: string;
  from_id?: string;
  actor?: string;
  actor_id?: string;
  action?: ServiceAction;
  text: string | TextEntity[];
  text_entities?: TextEntity[];
  reply_to_message_id?: number;
  forwarded_from?: string;
  photo?: string;
  file?: string;
  thumbnail?: string;
  media_type?: MediaType;
  mime_type?: string;
  duration_seconds?: number;
  width?: number;
  height?: number;
  poll?: Poll;
  reactions?: Reaction[];
  edited?: string;
  edited_unixtime?: string;
  message_id?: number;
  contact_information?: ContactInfo;
  location_information?: LocationInfo;
}

export type ServiceAction =
  | "invite_members"
  | "remove_members"
  | "join_group_by_link"
  | "leave_group"
  | "pin_message"
  | "unpin_message"
  | "edit_group_title"
  | "edit_group_photo"
  | "delete_group_photo"
  | "create_group"
  | "create_channel"
  | "migrate_to_supergroup"
  | "migrate_from_group"
  | "phone_call"
  | "score_in_game"
  | "bot_allowed"
  | "topic_created"
  | "topic_edited";

export interface TextEntity {
  type: TextEntityType;
  text: string;
  href?: string;
  document_id?: string;
  user_id?: string;
  language?: string;
}

export type TextEntityType =
  | "plain"
  | "link"
  | "text_link"
  | "bold"
  | "italic"
  | "underline"
  | "strikethrough"
  | "code"
  | "pre"
  | "blockquote"
  | "mention"
  | "mention_name"
  | "hashtag"
  | "cashtag"
  | "bot_command"
  | "email"
  | "phone"
  | "spoiler"
  | "custom_emoji";

export type MediaType =
  | "photo"
  | "video_file"
  | "video_message"
  | "voice_message"
  | "audio_file"
  | "sticker"
  | "animation"
  | "document";

export interface Poll {
  question: string;
  closed: boolean;
  total_voters: number;
  answers: PollAnswer[];
}

export interface PollAnswer {
  text: string;
  voters: number;
  chosen: boolean;
}

export interface Reaction {
  type: "emoji" | "custom_emoji";
  count: number;
  emoji?: string;
  document_id?: string;
}

export interface ContactInfo {
  first_name?: string;
  last_name?: string;
  phone_number?: string;
}

export interface LocationInfo {
  latitude: number;
  longitude: number;
}

export interface ExportSettings {
  wordLimit: number;
  dateFormat: DateFormat;
  outputFormat: OutputFormat;
  splitMode: SplitMode;
  includeDate: boolean;
  includeAuthor: boolean;
  includeReactions: boolean;
  includePolls: boolean;
  includeForwarded: boolean;
  includeMediaLinks: boolean;
  anonymize: boolean;
  plainText: boolean;
}

export type DateFormat = "DD.MM.YYYY" | "YYYY-MM-DD";
export type OutputFormat = "txt" | "md" | "json" | "jsonl";
export type SplitMode = "words" | "days" | "weeks" | "months";

export interface Filters {
  dateFrom: string;
  dateTo: string;
  authors: string[];
  keywords: string;
  keywordMode: "include" | "exclude";
}

export interface ChatStatistics {
  chatName: string;
  chatType: ChatType;
  totalMessages: number;
  totalWords: number;
  totalParticipants: number;
  dateRange: {
    from: Date;
    to: Date;
  };
  topAuthors: AuthorStats[];
  mostActiveDay: {
    date: string;
    count: number;
  };
  averagePerDay: number;
  peakHour: number;
  wordCloud: WordFrequency[];
  allAuthors: string[];
  authorDetails?: Map<string, { messages: number; words: number }>;
}

export interface AuthorStats {
  name: string;
  messageCount: number;
  percentage: number;
}

export interface WordFrequency {
  word: string;
  count: number;
}

export interface ConversionResult {
  success: boolean;
  files: OutputFile[];
  stats: {
    processedMessages: number;
    skippedMessages: number;
    totalWords: number;
    totalFiles: number;
  };
  chatName: string;
}

export interface OutputFile {
  name: string;
  content: string;
  wordCount: number;
  messageCount: number;
  dateRange?: {
    from: Date;
    to: Date;
  };
}

export type AppState = "idle" | "loaded" | "processing" | "completed";

export interface ProcessedMessage {
  id: number;
  date: Date;
  author: string;
  text: string;
  forwarded_from?: string;
  reactions?: Reaction[];
  poll?: Poll;
  mediaType?: MediaType;
  mediaFile?: string;
}
