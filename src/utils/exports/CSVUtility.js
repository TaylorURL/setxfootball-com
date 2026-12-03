const FORMULA_TRIGGER_PATTERN = /^[=+\-@\t\r]/;

// Blocks CSV formula injection (CWE-1236): a cell starting with = + - @ would run in a spreadsheet.
const sanitizeCsvCell = (value) => {
  const text = value == null ? "" : String(value);
  const guarded = FORMULA_TRIGGER_PATTERN.test(text) ? `'${text}` : text;
  return `"${guarded.replace(/"/g, '""')}"`;
};

export const toCsv = (rows) => rows.map((row) => row.map(sanitizeCsvCell).join(",")).join("\n");

export const downloadTextFile = (filename, content, mimeType = "text/csv") => {
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
};
