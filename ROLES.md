# Specialist Roles: HTML to PDF File Converter

## pdf_conversion_engine
**Complexity:** HEAVY
**Responsibility:** Implement core PDF generation using Puppeteer/Playwright with @sparticuz/chromium for serverless environments, handling all PDF options and input sources.
**Recommended model:** qwen/qwen3.6-plus
**Reason:** Requires complex serverless browser automation architecture, timeout optimization for Vercel's 60s limit, and robust error handling for malformed HTML and unreachable URLs.
**Tasks:**
- Integrate @sparticuz/chromium with Puppeteer or Playwright for serverless PDF generation
- Configure PDF options: page size, orientation, margins, print background
- Handle URL-based conversion (fetch remote HTML and render to PDF)
- Handle file-based conversion (process uploaded HTML content to PDF)
- Implement error handling for failed conversions with graceful degradation
- Optimize performance to stay within 60-second Vercel function timeout
**Merge candidate:** none (specialized browser automation logic that should remain isolated)

---

## api_routes
**Complexity:** MEDIUM
**Responsibility:** Build Next.js API routes that orchestrate the conversion pipeline, handle mixed inputs, enforce limits, and manage response delivery.
**Recommended model:** qwen/qwen3-coder
**Reason:** Standard API route patterns with file upload parsing, batch orchestration, and blob response handling — no complex algorithms required.
**Tasks:**
- Create API route accepting mixed input (URLs and uploaded HTML files)
- Enforce max 10 files per batch and 4MB per file server-side
- Respect Vercel 4.5MB payload size limit for serverless functions
- Orchestrate batch conversion with per-file error handling
- Handle response streaming or blob return for ZIP and individual PDF downloads
- Ensure temporary files are cleaned up after conversion or on failure
**Merge candidate:** zip_output_handler (tightly coupled — API route directly controls whether to return ZIP blob or individual PDF responses)

---

## frontend_ui
**Complexity:** MEDIUM
**Responsibility:** Build all React UI components including URL input, drag-and-drop upload, file list with selection controls, settings panel, and conversion status.
**Recommended model:** qwen/qwen3-coder
**Reason:** Non-trivial client-side state management for file lists, drag-and-drop events, checkbox selection logic, and collapsible panel state.
**Tasks:**
- Implement header with app title
- Build URL input field with "Add URL" button and validation
- Implement drag-and-drop zone with visual feedback and file picker button
- Build file list with individual checkboxes, "Select All", "Remove Selected", and "Remove All"
- Create collapsible settings panel with PDF option controls (page size, orientation, margins, print background)
- Add output toggle (ZIP default / Individual PDFs), convert button with loading state, and progress indicator
**Merge candidate:** none

---

## output_handler
**Complexity:** LIGHT
**Responsibility:** Package converted PDFs into ZIP archives using JSZip and handle client-side download triggering.
**Recommended model:** openrouter/meta-llama/llama-3.3-70b-instruct
**Reason:** Straightforward JSZip library integration with standard blob download patterns — minimal complexity.
**Tasks:**
- Integrate JSZip for batch PDF packaging into ZIP archive
- Generate ZIP with appropriately named PDF files
- Set correct Content-Type and Content-Disposition headers for responses
- Support individual PDF download mode (non-ZIP response)
- Handle client-side download initiation from API response blobs
**Merge candidate:** api_routes (ZIP creation happens server-side in the API route, merging keeps output logic co-located with the handler that produces it)

---

## project_config
**Complexity:** LIGHT
**Responsibility:** Set up project scaffolding, build configuration, Vercel deployment config, and development tooling.
**Recommended model:** openrouter/meta-llama/llama-3.3-70b-instruct
**Reason:** Boilerplate configuration files with well-documented patterns and no custom business logic.
**Tasks:**
- Initialize Next.js 14+ project with App Router structure
- Configure TailwindCSS and set up base layout/styling
- Create vercel.json with serverless function timeout and memory config
- Set up package.json with all required dependencies (Puppeteer, JSZip, @sparticuz/chromium)
- Configure TypeScript and ESLint
**Merge candidate:** frontend_ui (config files are small and frontend developers typically handle project setup alongside component work)

---
