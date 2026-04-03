"use client";

import { UploadedFile, MAX_FILES } from "@/lib/types";

interface FileUploadZoneProps {
  files: UploadedFile[];
  onDrop: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onFileInput: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleSelectAll: () => void;
  onToggleFile: (id: string) => void;
  onRemoveSelected: () => void;
  onRemoveAll: () => void;
  error: string | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export default function FileUploadZone({
  files,
  onDrop,
  onDragOver,
  onFileInput,
  onToggleSelectAll,
  onToggleFile,
  onRemoveSelected,
  onRemoveAll,
  error,
  inputRef,
}: FileUploadZoneProps) {
  const allSelected = files.length > 0 && files.every((f) => f.selected);
  const selectedCount = files.filter((f) => f.selected).length;

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-zinc-700">HTML Files</label>

      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50 px-6 py-8 transition-colors hover:border-zinc-400"
      >
        <svg className="w-10 h-10 text-zinc-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <p className="text-sm text-zinc-600">Drag & drop HTML files here</p>
        <p className="text-xs text-zinc-400 mt-1">or</p>
        <button
          onClick={() => inputRef.current?.click()}
          className="mt-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
        >
          Browse Files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".html,.htm"
          multiple
          onChange={onFileInput}
          className="hidden"
        />
        <p className="text-xs text-zinc-400 mt-2">Max {MAX_FILES} files, 4MB each</p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-zinc-700">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAll}
                className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
              />
              Select All
            </label>
            <div className="flex gap-2">
              <button
                onClick={onRemoveSelected}
                disabled={selectedCount === 0}
                className="rounded-md px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Remove Selected ({selectedCount})
              </button>
              <button
                onClick={onRemoveAll}
                className="rounded-md px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                Remove All
              </button>
            </div>
          </div>

          <ul className="space-y-1 max-h-48 overflow-y-auto rounded-lg border border-zinc-200 bg-white">
            {files.map((file) => (
              <li
                key={file.id}
                className="flex items-center gap-2 px-3 py-2 hover:bg-zinc-50"
              >
                <input
                  type="checkbox"
                  checked={file.selected}
                  onChange={() => onToggleFile(file.id)}
                  className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                />
                <svg className="w-4 h-4 text-zinc-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="truncate text-sm text-zinc-700">{file.name}</span>
                <span className="ml-auto text-xs text-zinc-400 shrink-0">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
