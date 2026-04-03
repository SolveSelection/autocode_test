"use client";

interface OutputToggleProps {
  mode: "zip" | "individual";
  onChange: (mode: "zip" | "individual") => void;
}

export default function OutputToggle({ mode, onChange }: OutputToggleProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-zinc-600">Output:</span>
      <div className="flex rounded-lg border border-zinc-300 overflow-hidden">
        <button
          onClick={() => onChange("zip")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            mode === "zip"
              ? "bg-zinc-900 text-white"
              : "bg-white text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          ZIP Download
        </button>
        <button
          onClick={() => onChange("individual")}
          className={`px-4 py-2 text-sm font-medium transition-colors border-l border-zinc-300 ${
            mode === "individual"
              ? "bg-zinc-900 text-white"
              : "bg-white text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          Individual PDFs
        </button>
      </div>
    </div>
  );
}
