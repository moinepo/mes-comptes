import type { PdfTextItem } from './pdf-lbp';

/** Extraction du texte d'un PDF avec pdf.js, chargé seulement quand on en a besoin. */
export async function extractPdfText(bytes: Uint8Array): Promise<PdfTextItem[][]> {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({ data: bytes });
  const doc = await task.promise;
  const pages: PdfTextItem[][] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    pages.push(
      tc.items
        .filter((i): i is typeof i & { str: string; transform: number[]; width: number } => 'str' in i)
        .map((i) => ({ str: i.str, x: i.transform[4], y: i.transform[5], width: i.width })),
    );
  }
  await task.destroy();
  return pages;
}
