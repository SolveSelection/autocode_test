# SPEC: HTML to PDF File Converter

## Overview
A web application that converts HTML files and URLs to PDF format, supporting batch conversion with ZIP download. Hosted on Vercel.

## Tech Stack
- **Framework**: Next.js 14+ (App Router)
- **Frontend**: React, TailwindCSS
- **PDF Generation**: Puppeteer (via `@sparticuz/chromium` for serverless) or Playwright
- **ZIP Creation**: JSZip
- **Hosting**: Vercel (Serverless Functions)

## Features

### Input Methods
- **URL Input**: Users can paste one or more URLs to convert
- **File Upload**: Drag & drop zone + file picker button for one or more HTML files

### PDF Options (with defaults)
| Option | Default | Choices |
|--------|---------|---------|
| Page Size | A4 | Letter, A3, A4, A5, Legal |
| Orientation | Portrait | Portrait, Landscape |
| Margins | 1cm | Custom (top, right, bottom, left) |
| Print Background | Enabled | On / Off |

### Output
- **Default**: Single ZIP file containing all converted PDFs
- **Alternative**: Individual PDF downloads (user toggle)

### Conversion Limits (Vercel-compatible)
- Max files per batch: 10
- Max file size per upload: 4MB
- Function timeout: 60 seconds (Vercel Hobby limit)

### File Handling
- No server-side storage
- Temporary files cleaned up immediately after download or on function completion

## User Flow
1. User opens the web app
2. User adds URLs and/or uploads HTML files
3. User optionally adjusts PDF settings
4. User clicks "Convert"
5. App processes conversions server-side
6. User receives ZIP download (or individual PDFs if toggled)
7. All temporary files are cleaned up

## UI Layout
- **Header**: App title
- **Input Section**:
  - URL input field with "Add URL" button
  - File upload area (drag & drop zone + file picker button)
  - File list showing all uploaded files with checkboxes
    - Select individual files or "Select All" checkbox
    - "Remove Selected" button to delete checked files
    - "Remove All" button to clear entire file list
- **Settings Panel**: Collapsible section with PDF options
- **Output Toggle**: ZIP (default) / Individual PDFs
- **Convert Button**: Triggers conversion
- **Status/Progress**: Loading indicator during conversion

## Vercel Considerations
- Use `@sparticuz/chromium` for lightweight Chromium in serverless
- API routes handle conversion logic
- Response streaming or blob return for file download
- Respect Vercel payload size limits (4.5MB for serverless functions)

## Future Considerations (Out of Scope)
- User authentication
- Conversion history
- Server-side file storage
- Other input formats (Markdown, DOCX, etc.)
