import { useState, useCallback } from "react";

interface DropZoneProps {
  onFileLoad: (content: string, fileName: string) => void;
  isLoading: boolean;
  error: string | null;
}

export function DropZone({ onFileLoad, isLoading, error }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const processFile = useCallback(
    (file: File) => {
      if (!file.name.endsWith(".json")) {
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onFileLoad(content, file.name);
      };
      reader.readAsText(file);
    },
    [onFileLoad]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  return (
    <div
      className={`
        relative border-2 border-dashed rounded-2xl p-12
        flex flex-col items-center justify-center
        transition-all duration-200 cursor-pointer
        min-h-[200px] max-w-[600px] mx-auto
        ${
          isDragging
            ? "border-indigo-500 bg-indigo-500/10"
            : "border-[var(--border-color)] hover:border-indigo-500/50 hover:bg-[var(--bg-tertiary)]"
        }
        ${error ? "border-red-500/50" : ""}
      `}
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => document.getElementById("file-input")?.click()}
    >
      <input
        id="file-input"
        type="file"
        accept=".json"
        onChange={handleFileSelect}
        className="hidden"
      />

      {isLoading ? (
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-[var(--text-secondary)]">Загрузка файла...</p>
        </div>
      ) : (
        <>
          <div className="w-16 h-16 mb-4 text-[var(--text-secondary)]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
          </div>

          <p className="text-lg mb-2">
            Перетащите{" "}
            <code className="px-2 py-1 bg-[var(--bg-tertiary)] rounded text-indigo-400">
              result.json
            </code>{" "}
            сюда
          </p>

          <p className="text-[var(--text-secondary)] text-sm mb-4">
            или нажмите для выбора файла
          </p>

          <p className="text-[var(--text-secondary)] text-xs">
            Telegram Desktop → Экспорт чата → JSON
          </p>

          {error && <p className="mt-4 text-red-400 text-sm">{error}</p>}
        </>
      )}
    </div>
  );
}
