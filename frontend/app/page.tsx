"use client";

import { useState } from "react";
import Header from "@/components/Header";
import UrlInput from "@/components/UrlInput";
import FileUploadZone from "@/components/FileUploadZone";
import SettingsPanel from "@/components/SettingsPanel";
import OutputToggle from "@/components/OutputToggle";
import { useFileUpload } from "@/hooks/useFileUpload";
import { PdfOptions, DEFAULT_PDF_OPTIONS } from "@/lib/types";
import JSZip from "jszip";

export default function Home() {
  const [urls, setUrls] = useState<string[]>([]);
  const [options, setOptions] = useState<PdfOptions>(DEFAULT_PDF_OPTIONS);
  const [outputMode, setOutputMode] = useState<"zip" | "individual">("zip");
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const {
    files,
    error: fileError,
    inputRef,
    removeSelected,
    removeAll,
    toggleFile,
    toggleSelectAll,
    handleDrop,
    handleDragOver,
    handleFileInput,
  } = useFileUpload();

  const addUrl = (url: string) => {
    setUrls((prev) => [...prev, url]);
  };

  const removeUrl = (index: number) => {
    setUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const getTotalItems = () => {
    return urls.length + files.filter((f) => f.selected).length;
  };

  const handleConvert = async () => {
    const selectedFiles = files.filter((f) => f.selected);
    const totalItems = urls.length + selectedFiles.length;

    if (totalItems === 0) {
      setError("Please add at least one URL or HTML file");
      return;
    }

    setIsConverting(true);
    setProgress(0);
    setStatusMessage("Starting conversion...");
    setError(null);

    try {
      const selectedFileData = selectedFiles.map((f) => ({
        name: f.name,
        content: f.content,
      }));

      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          urls,
          files: selectedFileData,
          options,
          outputMode,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Conversion failed");
      }

      if (outputMode === "zip") {
        setStatusMessage("Downloading ZIP...");
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "converted-pdfs.zip";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        setStatusMessage("Downloading individual PDFs...");
        const contentType = response.headers.get("content-type");

        if (contentType?.includes("application/zip")) {
          const blob = await response.blob();
          const zip = await JSZip.loadAsync(blob);

          for (const [fileName, fileData] of Object.entries(zip.files)) {
            if (!fileData.dir) {
              const content = await fileData.async("blob");
              const url = URL.createObjectURL(content);
              const a = document.createElement("a");
              a.href = url;
              a.download = fileName;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              await new Promise((r) => setTimeout(r, 300));
            }
          }
        }
      }

      setProgress(100);
      setStatusMessage("Conversion complete!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
      setStatusMessage("");
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />

      <main className="mx-auto max-w-3xl px-6 py-8 space-y-6">
        <UrlInput urls={urls} onAddUrl={addUrl} onRemoveUrl={removeUrl} />

        <FileUploadZone
          files={files}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onFileInput={handleFileInput}
          onToggleSelectAll={toggleSelectAll}
          onToggleFile={toggleFile}
          onRemoveSelected={removeSelected}
          onRemoveAll={removeAll}
          error={fileError}
          inputRef={inputRef as React.RefObject<HTMLInputElement>}
        />

        <SettingsPanel options={options} onChange={setOptions} />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <OutputToggle mode={outputMode} onChange={setOutputMode} />

          <button
            onClick={handleConvert}
            disabled={isConverting || getTotalItems() === 0}
            className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isConverting ? "Converting..." : `Convert (${getTotalItems()})`}
          </button>
        </div>

        {isConverting && (
          <div className="space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-zinc-600">{statusMessage}</p>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
      </main>
    </div>
  );
}
