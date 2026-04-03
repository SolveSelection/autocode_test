"use client";

import { useState } from "react";
import { PdfOptions } from "@/lib/types";

interface SettingsPanelProps {
  options: PdfOptions;
  onChange: (options: PdfOptions) => void;
}

export default function SettingsPanel({ options, onChange }: SettingsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  const updateField = <K extends keyof PdfOptions>(key: K, value: PdfOptions[K]) => {
    onChange({ ...options, [key]: value });
  };

  const updateMargin = (key: keyof typeof options.margins, value: number) => {
    onChange({
      ...options,
      margins: { ...options.margins, [key]: value },
    });
  };

  return (
    <div className="rounded-lg border border-zinc-200 bg-white">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
      >
        <span>PDF Settings</span>
        <svg
          className={`w-5 h-5 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="border-t border-zinc-200 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Page Size</label>
              <select
                value={options.pageSize}
                onChange={(e) => updateField("pageSize", e.target.value as PdfOptions["pageSize"])}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="Letter">Letter</option>
                <option value="A3">A3</option>
                <option value="A4">A4</option>
                <option value="A5">A5</option>
                <option value="Legal">Legal</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Orientation</label>
              <select
                value={options.orientation}
                onChange={(e) => updateField("orientation", e.target.value as PdfOptions["orientation"])}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Margins (cm)</label>
            <div className="grid grid-cols-4 gap-3">
              {(["top", "right", "bottom", "left"] as const).map((side) => (
                <div key={side}>
                  <label className="block text-xs text-zinc-500 capitalize mb-1">{side}</label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    step={0.5}
                    value={options.margins[side]}
                    onChange={(e) => updateMargin(side, parseFloat(e.target.value) || 0)}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="printBackground"
              checked={options.printBackground}
              onChange={(e) => updateField("printBackground", e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="printBackground" className="text-sm text-zinc-700">
              Print Background
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
