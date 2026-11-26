const MAMMOTH_CDN =
  'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js';
const PDFJS_CDN =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFJS_WORKER_CDN =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

interface MammothGlobal {
  extractRawText: (input: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }>;
}

interface PdfTextItem {
  str?: string;
  hasEOL?: boolean;
  transform?: number[];
}

interface PdfPage {
  getTextContent: () => Promise<{ items: PdfTextItem[] }>;
}

interface PdfDocument {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfPage>;
}

interface PdfJsGlobal {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (params: { data: ArrayBuffer }) => { promise: Promise<PdfDocument> };
}

declare global {
  interface Window {
    mammoth?: MammothGlobal;
    pdfjsLib?: PdfJsGlobal;
  }
}

function loadExternalScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error(`Không thể tải thư viện từ ${src}`)),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Không thể tải thư viện từ ${src}`));
    document.head.appendChild(script);
  });
}

async function ensureMammoth(): Promise<MammothGlobal> {
  if (window.mammoth) return window.mammoth;
  await loadExternalScript(MAMMOTH_CDN);
  // Wait briefly if script tag was already loading asynchronously
  for (let i = 0; i < 20; i++) {
    if (window.mammoth) return window.mammoth;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(
    'Không thể khởi tạo thư viện đọc file Word (mammoth.js). Vui lòng kiểm tra kết nối mạng.'
  );
}

async function ensurePdfJs(): Promise<PdfJsGlobal> {
  if (!window.pdfjsLib) {
    await loadExternalScript(PDFJS_CDN);
    for (let i = 0; i < 20; i++) {
      if (window.pdfjsLib) break;
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  if (!window.pdfjsLib) {
    throw new Error(
      'Không thể khởi tạo thư viện đọc file PDF (pdf.js). Vui lòng kiểm tra kết nối mạng.'
    );
  }
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
  return window.pdfjsLib;
}

function reconstructPageLines(items: PdfTextItem[]): string {
  const lines: string[] = [];
  let currentLine = '';
  let lastY: number | null = null;

  for (const item of items) {
    const text = item.str ?? '';
    const y = Array.isArray(item.transform) ? item.transform[5] : null;

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 3) {
      if (currentLine.trim().length > 0) {
        lines.push(currentLine.trim());
      }
      currentLine = text;
    } else {
      if (
        currentLine.length > 0 &&
        text.length > 0 &&
        !currentLine.endsWith(' ') &&
        !text.startsWith(' ')
      ) {
        currentLine += ' ';
      }
      currentLine += text;
    }

    lastY = y;

    if (item.hasEOL) {
      if (currentLine.trim().length > 0) {
        lines.push(currentLine.trim());
      }
      currentLine = '';
      lastY = null;
    }
  }

  if (currentLine.trim().length > 0) {
    lines.push(currentLine.trim());
  }

  return lines.join('\n');
}

export async function extractTextFromDocx(file: File): Promise<string> {
  const mammoth = await ensureMammoth();
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const text = (result?.value ?? '').trim();
  if (!text) {
    throw new Error('File Word (.docx) không chứa nội dung văn bản đọc được.');
  }
  return text;
}

export async function extractTextFromPdf(
  file: File,
  onProgress?: (currentPage: number, totalPages: number) => void
): Promise<string> {
  const pdfjs = await ensurePdfJs();
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const totalPages = pdfDoc.numPages;

  const pageTexts: string[] = [];
  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    onProgress?.(pageNum, totalPages);
    const page = await pdfDoc.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = reconstructPageLines(content.items);
    if (pageText.trim()) {
      pageTexts.push(pageText);
    }
  }

  const combined = pageTexts.join('\n').trim();
  if (!combined) {
    throw new Error(
      'File PDF không có lớp văn bản (có thể là file ảnh scan). Vui lòng dùng PDF có thể bôi đen chữ.'
    );
  }
  return combined;
}

export async function extractTextFromFile(
  file: File,
  onProgress?: (statusText: string) => void
): Promise<{ kind: 'text' | 'json'; content: string }> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.docx')) {
    onProgress?.('Đang trích xuất dữ liệu từ file Word (.docx)...');
    const content = await extractTextFromDocx(file);
    return { kind: 'text', content };
  }

  if (lowerName.endsWith('.pdf')) {
    onProgress?.('Đang trích xuất dữ liệu từ file PDF...');
    const content = await extractTextFromPdf(file, (page, total) => {
      onProgress?.(`Đang trích xuất dữ liệu từ file PDF (trang ${page}/${total})...`);
    });
    return { kind: 'text', content };
  }

  if (lowerName.endsWith('.json')) {
    onProgress?.('Đang đọc file JSON...');
    const content = await file.text();
    return { kind: 'json', content };
  }

  if (lowerName.endsWith('.txt') || file.type.startsWith('text/')) {
    onProgress?.('Đang đọc file văn bản (.txt)...');
    const content = await file.text();
    return { kind: 'text', content };
  }

  if (lowerName.endsWith('.doc')) {
    throw new Error(
      'Định dạng .doc cũ chưa được hỗ trợ trực tiếp trên trình duyệt. Vui lòng lưu lại thành .docx hoặc .pdf.'
    );
  }

  throw new Error('Định dạng file không được hỗ trợ. Vui lòng chọn file .docx, .pdf, .txt hoặc .json.');
}
