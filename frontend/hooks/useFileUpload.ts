"use client";

import { useState, useCallback, useRef } from "react";
import { UploadedFile, MAX_FILES, MAX_FILE_SIZE } from "@/lib/types";

export function useFileUpload() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((newFiles: File[]) => {
    setError(null);

    if (files.length + newFiles.length > MAX_FILES) {
      setError(`Maximum ${MAX_FILES} files allowed`);
      return;
    }

    const uploadedFiles: UploadedFile[] = [];

    for (const file of newFiles) {
      if (file.size > MAX_FILE_SIZE) {
        setError(`File "${file.name}" exceeds 4MB limit`);
        continue;
      }

      if (!file.name.endsWith(".html") && !file.name.endsWith(".htm")) {
        setError(`File "${file.name}" is not an HTML file`);
        continue;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        uploadedFiles.push({
          id: crypto.randomUUID(),
          name: file.name,
          content,
          size: file.size,
          selected: true,
        });

        if (uploadedFiles.length === newFiles.length) {
          setFiles((prev) => [...prev, ...uploadedFiles]);
        }
      };
      reader.readAsText(file);
    }
  }, [files.length]);

  const removeSelected = useCallback(() => {
    setFiles((prev) => prev.filter((f) => !f.selected));
  }, []);

  const removeAll = useCallback(() => {
    setFiles([]);
  }, []);

  const toggleFile = useCallback((id: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, selected: !f.selected } : f))
    );
  }, []);

  const toggleSelectAll = useCallback(() => {
    setFiles((prev) => {
      const allSelected = prev.every((f) => f.selected);
      return prev.map((f) => ({ ...f, selected: !allSelected }));
    });
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const droppedFiles = Array.from(e.dataTransfer.files);
      addFiles(droppedFiles);
    },
    [addFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(e.target.files || []);
      addFiles(selectedFiles);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    },
    [addFiles]
  );

  return {
    files,
    error,
    inputRef,
    addFiles,
    removeSelected,
    removeAll,
    toggleFile,
    toggleSelectAll,
    handleDrop,
    handleDragOver,
    handleFileInput,
  };
}
