import { NextRequest, NextResponse } from "next/server";
import chromium from "@sparticuz/chromium";
import puppeteer, { Browser } from "puppeteer-core";
import JSZip from "jszip";

interface PdfOptions {
  pageSize: string;
  orientation: "portrait" | "landscape";
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  printBackground: boolean;
}

interface ConversionRequest {
  urls: string[];
  files: { name: string; content: string }[];
  options: PdfOptions;
  outputMode: "zip" | "individual";
}

const MAX_FILES = 10;

async function getBrowser() {
  const isServerless = process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME;

  if (isServerless) {
    const executablePath = await chromium.executablePath();
    return puppeteer.launch({
      args: chromium.args,
      executablePath,
      headless: true,
      defaultViewport: { width: 1280, height: 800 },
    });
  }

  return puppeteer.launch({
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
    headless: true,
  });
}

async function convertUrlToPdf(
  browser: Browser,
  url: string,
  options: PdfOptions
): Promise<Buffer> {
  const page = await browser.newPage();

  try {
    await page.goto(url, { waitUntil: "networkidle0", timeout: 30000 });

    const pdf = await page.pdf({
      format: options.pageSize as "Letter" | "A3" | "A4" | "A5" | "Legal",
      landscape: options.orientation === "landscape",
      margin: {
        top: `${options.margins.top}cm`,
        right: `${options.margins.right}cm`,
        bottom: `${options.margins.bottom}cm`,
        left: `${options.margins.left}cm`,
      },
      printBackground: options.printBackground,
    });

    return Buffer.from(pdf);
  } finally {
    await page.close();
  }
}

async function convertHtmlToPdf(
  browser: Browser,
  htmlContent: string,
  options: PdfOptions
): Promise<Buffer> {
  const page = await browser.newPage();

  try {
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: options.pageSize as "Letter" | "A3" | "A4" | "A5" | "Legal",
      landscape: options.orientation === "landscape",
      margin: {
        top: `${options.margins.top}cm`,
        right: `${options.margins.right}cm`,
        bottom: `${options.margins.bottom}cm`,
        left: `${options.margins.left}cm`,
      },
      printBackground: options.printBackground,
    });

    return Buffer.from(pdf);
  } finally {
    await page.close();
  }
}

export async function POST(request: NextRequest) {
  let browser: Browser | null = null;

  try {
    const body: ConversionRequest = await request.json();

    const { urls, files, options, outputMode } = body;

    const totalItems = urls.length + files.length;

    if (totalItems === 0) {
      return NextResponse.json(
        { error: "No URLs or files provided" },
        { status: 400 }
      );
    }

    if (totalItems > MAX_FILES) {
      return NextResponse.json(
        { error: `Maximum ${MAX_FILES} items allowed per batch` },
        { status: 400 }
      );
    }

    browser = await getBrowser();

    const pdfResults: { fileName: string; data: Buffer }[] = [];

    for (const url of urls) {
      try {
        const pdfData = await convertUrlToPdf(browser, url, options);
        const fileName = new URL(url).hostname.replace(/[^a-z0-9]/gi, "_") + ".pdf";
        pdfResults.push({ fileName, data: pdfData });
      } catch (err) {
        console.error(`Failed to convert URL ${url}:`, err);
        return NextResponse.json(
          { error: `Failed to convert URL ${url}: ${err instanceof Error ? err.message : "Unknown error"}` },
          { status: 500 }
        );
      }
    }

    for (const file of files) {
      try {
        const pdfData = await convertHtmlToPdf(browser, file.content, options);
        const fileName = file.name.replace(/\.(html|htm)$/i, ".pdf");
        pdfResults.push({ fileName, data: pdfData });
      } catch (err) {
        console.error(`Failed to convert file ${file.name}:`, err);
        return NextResponse.json(
          { error: `Failed to convert file ${file.name}: ${err instanceof Error ? err.message : "Unknown error"}` },
          { status: 500 }
        );
      }
    }

    if (outputMode === "zip") {
      const zip = new JSZip();

      for (const { fileName, data } of pdfResults) {
        zip.file(fileName, data);
      }

      const zipBuffer = await zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });

      return new NextResponse(new Uint8Array(zipBuffer), {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": "attachment; filename=converted-pdfs.zip",
        },
      });
    } else {
      if (pdfResults.length === 1) {
        return new NextResponse(new Uint8Array(pdfResults[0].data), {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${pdfResults[0].fileName}"`,
          },
        });
      }

      const zip = new JSZip();

      for (const { fileName, data } of pdfResults) {
        zip.file(fileName, data);
      }

      const zipBuffer = await zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });

      return new NextResponse(new Uint8Array(zipBuffer), {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": "attachment; filename=converted-pdfs.zip",
        },
      });
    }
  } catch (err) {
    console.error("Conversion error:", err);
    return NextResponse.json(
      { error: `Conversion failed: ${err instanceof Error ? err.message : "Unknown error"}` },
      { status: 500 }
    );
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
