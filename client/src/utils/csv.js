const BOM = String.fromCharCode(0xfeff);

/**
 * One CSV cell. Text a spreadsheet would run as a formula (=, +, -, @, tab, CR)
 * gets a leading apostrophe. Same rule as server/src/utils/csv.js.
 */
function cell(value) {
  if (value === null || value === undefined) return '';
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV text for `rows`, without the BOM. */
export function toCsv(columns, rows) {
  return [columns.map((column) => cell(column.header)), ...rows.map((row) => columns.map((column) => cell(column.value(row))))]
    .map((cells) => cells.join(','))
    .join('\r\n');
}

/**
 * Download rows as a CSV file (opens fine in Excel / Google Sheets).
 * @param {string} filename
 * @param {Array<{ header: string, value: (row: any) => unknown }>} columns
 * @param {any[]} rows
 */
export function downloadCsv(filename, columns, rows) {
  // BOM so Excel detects UTF-8.
  downloadBlob(new Blob([`${BOM}${toCsv(columns, rows)}`], { type: 'text/csv;charset=utf-8' }), filename);
}

/**
 * Download several tables as one CSV file: each section starts with its title
 * on its own line and is followed by a blank line. Empty sections are skipped.
 * @param {string} filename
 * @param {Array<{ title: string, columns: Array<{ header: string, value: (row: any) => unknown }>, rows: any[] }>} sections
 */
export function downloadSectionsCsv(filename, sections) {
  downloadBlob(new Blob([`${BOM}${sectionsToCsv(sections)}`], { type: 'text/csv;charset=utf-8' }), filename);
}

/** The text of `downloadSectionsCsv`, without the BOM. */
export function sectionsToCsv(sections) {
  return sections
    .filter((section) => section.rows?.length)
    .map((section) => `${cell(section.title)}\r\n${toCsv(section.columns, section.rows)}`)
    .join('\r\n\r\n');
}

/**
 * A CSV section from the column list a report table already uses
 * (`{ key, label, csv? }`): raw values, so numbers stay numbers in a spreadsheet.
 */
export function tableSection(title, columns, rows) {
  return { title, rows: rows ?? [], columns: columns.map((column) => ({ header: column.label, value: column.csv ?? ((row) => row[column.key]) })) };
}

/** Save a Blob (e.g. an authenticated download) as a file. */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
