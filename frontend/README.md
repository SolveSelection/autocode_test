# HTML to PDF Converter

A web application that converts HTML files and URLs to PDF format, supporting batch conversion with ZIP download. Built with Next.js and designed for deployment on Vercel.

## Features

- **URL Input** — Paste one or more URLs to convert web pages to PDF
- **File Upload** — Drag & drop or browse to upload HTML files (max 10 files, 4MB each)
- **PDF Options** — Customize page size (Letter, A3, A4, A5, Legal), orientation (Portrait, Landscape), margins, and print background
- **Output Modes** — Download as a single ZIP archive (default) or individual PDF files
- **Serverless Ready** — Uses `@sparticuz/chromium` for lightweight headless browser in Vercel serverless functions
- **No Server Storage** — All processing happens in-memory with zero persistent storage

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Frontend:** React, TailwindCSS
- **PDF Generation:** Puppeteer + `@sparticuz/chromium`
- **ZIP Creation:** JSZip
- **Hosting:** Vercel (serverless)

## Getting Started

### Prerequisites

- Node.js 18+
- npm (or yarn / pnpm / bun)

### Local Development

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Note:** Local development uses a standard headless Chromium. For Vercel deployment, the app automatically switches to `@sparticuz/chromium` for the serverless environment.

### Build for Production

```bash
npm run build
npm run start
```

### Lint

```bash
npm run lint
```

## How It Works

1. **Add content** — Enter URLs and/or upload HTML files (up to 10 items per batch)
2. **Adjust settings** — Optionally customize PDF page size, orientation, margins, and background printing via the collapsible settings panel
3. **Choose output** — Select ZIP download (default) or individual PDFs
4. **Convert** — Click the Convert button; the app processes everything server-side using Puppeteer
5. **Download** — Receive your PDFs as a ZIP file or individual downloads

## Deploy to Vercel

The project includes a `vercel.json` that configures the convert API route with a 60-second timeout and 1024MB memory.

```bash
npx vercel
```

Or connect your GitHub repository to Vercel for automatic deployments.

## Project Structure

```
frontend/
├── app/
│   ├── api/convert/route.ts   # API route: orchestrates PDF conversion
│   ├── layout.tsx              # Root layout with fonts
│   ├── page.tsx                # Main page (client component)
│   └── globals.css             # TailwindCSS + global styles
├── components/
│   ├── Header.tsx              # App header
│   ├── UrlInput.tsx            # URL input with validation
│   ├── FileUploadZone.tsx      # Drag & drop + file list with selection
│   ├── SettingsPanel.tsx       # Collapsible PDF options panel
│   └── OutputToggle.tsx        # ZIP / Individual PDF toggle
├── hooks/
│   └── useFileUpload.ts        # File upload state management
├── lib/
│   └── types.ts                # Shared types and constants
└── vercel.json                 # Vercel serverless config
```
