import JSZip from "jszip";
import { saveAs } from "file-saver";
import { format } from "date-fns";
import type { OutputFile, ConversionResult } from "../types/telegram";

const BOM = "\uFEFF";

export async function createAndDownloadZip(
  result: ConversionResult
): Promise<void> {
  const zip = new JSZip();

  result.files.forEach((file) => {
    const isJson = file.name.endsWith(".json") || file.name.endsWith(".jsonl");
    // Добавляем BOM для текстовых файлов
    const content = isJson ? file.content : BOM + file.content;
    
    // Создаём Blob с явным указанием UTF-8
    const blob = new Blob([content], { 
      type: isJson ? "application/json;charset=utf-8" : "text/plain;charset=utf-8" 
    });
    
    zip.file(file.name, blob);
  });

  const dateStr = format(new Date(), "yyyy-MM-dd");
  const zipName = `${sanitizeFileName(result.chatName)}_${dateStr}.zip`;

  const blob = await zip.generateAsync({ 
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 }
  });
  
  saveAs(blob, zipName);
}

export function downloadSingleFile(file: OutputFile): void {
  const contentType = getContentType(file.name);
  const isJson = file.name.endsWith(".json") || file.name.endsWith(".jsonl");
  const content = isJson ? file.content : BOM + file.content;
  
  const blob = new Blob([content], { type: contentType });
  saveAs(blob, file.name);
}

function getContentType(fileName: string): string {
  if (fileName.endsWith(".json") || fileName.endsWith(".jsonl")) {
    return "application/json;charset=utf-8";
  }
  if (fileName.endsWith(".md")) {
    return "text/markdown;charset=utf-8";
  }
  return "text/plain;charset=utf-8";
}

function sanitizeFileName(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, "_")
    .replace(/\s+/g, "_")
    .substring(0, 50);
}
