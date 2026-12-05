import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

if (pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
}

export interface PdfPositionedTextItem {
  str: string;
  x: number;
  y: number;
}

const ROW_Y_TOLERANCE = 4;

interface PositionedRow {
  y: number;
  items: PdfPositionedTextItem[];
}

function groupItemsIntoRows(items: readonly PdfPositionedTextItem[]): PositionedRow[] {
  const nonEmpty = items
    .filter((item) => item.str.trim().length > 0)
    .sort((a, b) => b.y - a.y || a.x - b.x);

  const rows: PositionedRow[] = [];
  for (const item of nonEmpty) {
    const lastRow = rows[rows.length - 1];
    if (lastRow && Math.abs(item.y - lastRow.y) <= ROW_Y_TOLERANCE) {
      lastRow.items.push(item);
    } else {
      rows.push({ y: item.y, items: [item] });
    }
  }

  for (const row of rows) {
    row.items.sort((a, b) => a.x - b.x);
  }

  return rows;
}

function rowsToLines(rows: readonly PositionedRow[]): string[] {
  return rows.map((row) =>
    row.items
      .map((item) => item.str.trim())
      .filter((s) => s.length > 0)
      .join(' ')
  );
}

/**
 * Reconstructs reading-order lines from positioned PDF text items.
 * Handles two-column KMITL transcripts (left column top-to-bottom, then right column)
 * so courses sharing the same Y-coordinate across columns are never merged onto one line.
 */
export function extractLinesFromPageItems(
  items: readonly PdfPositionedTextItem[],
  pageWidth: number
): string {
  const allRows = groupItemsIntoRows(items);
  if (allRows.length === 0) {
    return '';
  }

  const dualHeaderRow = allRows.find((row) => {
    const courseTitleHeaders = row.items.filter((item) =>
      /^COURSE\s+TITLE$/i.test(item.str.trim())
    );
    return courseTitleHeaders.length >= 2;
  });

  if (!dualHeaderRow) {
    return rowsToLines(allRows).join('\n');
  }

  const courseTitleHeaders = dualHeaderRow.items.filter((item) =>
    /^COURSE\s+TITLE$/i.test(item.str.trim())
  );
  const leftTitleX = courseTitleHeaders[0].x;
  const rightTitleX = courseTitleHeaders[1].x;
  const leftGradeHeader = dualHeaderRow.items.find(
    (item) =>
      /^GRADE$/i.test(item.str.trim()) && item.x > leftTitleX && item.x < rightTitleX
  );

  const splitX = leftGradeHeader
    ? Math.max(pageWidth / 2, leftGradeHeader.x + 14)
    : pageWidth / 2;

  const headerCutoffY = dualHeaderRow.y - ROW_Y_TOLERANCE;
  const headerItems = items.filter((item) => item.y >= headerCutoffY);
  const bodyItems = items.filter((item) => item.y < headerCutoffY);

  const leftItems = bodyItems.filter((item) => item.x < splitX);
  const rightItems = bodyItems.filter((item) => item.x >= splitX);

  return [
    ...rowsToLines(groupItemsIntoRows(headerItems)),
    ...rowsToLines(groupItemsIntoRows(leftItems)),
    ...rowsToLines(groupItemsIntoRows(rightItems)),
  ].join('\n');
}

/**
 * Extracts plain text lines from an uploaded transcript PDF File.
 * Preserves two-column KMITL transcript reading order across course rows.
 *
 * @param file Uploaded PDF File object
 * @returns Concatenated plain text representation of the PDF
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;
  const pagesText: string[] = [];

  for (let i = 1; i <= pdfDoc.numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();
    const positionedItems: PdfPositionedTextItem[] = [];

    for (const item of textContent.items) {
      if ('str' in item && item.transform) {
        positionedItems.push({
          str: item.str,
          x: item.transform[4],
          y: item.transform[5],
        });
      }
    }

    const pageText = extractLinesFromPageItems(positionedItems, viewport.width);
    if (pageText) {
      pagesText.push(pageText);
    }
  }

  return pagesText.join('\n');
}
