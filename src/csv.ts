/** A CSV file as read: the names of its columns, and its rows by column name. */
export type Table = { columns: string[]; rows: Record<string, string>[] };

/** The file has something no report can be made of. The message is for the person who gave the file. */
export class CsvError extends Error {
  override readonly name = 'CsvError';
}

/**
 * Splits CSV text into lines of cells. A cell in double quotes may hold the delimiter, a line break, or a double quote
 * written twice. Empty lines are left out.
 */
export function splitCsv(text: string, delimiter = ','): string[][] {
  const lines: string[][] = [];
  let cells: string[] = [];
  let cell = '';
  let quoted = false;

  const endCell = () => {
    cells.push(cell);
    cell = '';
  };
  const endLine = () => {
    endCell();
    if (cells.length > 1 || cells[0] !== '') lines.push(cells);
    cells = [];
  };

  for (let at = 0; at < text.length; at += 1) {
    const char = text[at];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[at + 1] === '"') {
        cell += '"';
        at += 1;
      } else quoted = false;
    } else if (char === '"' && cell === '') quoted = true;
    else if (char === delimiter) endCell();
    else if (char === '\n') endLine();
    else cell += char;
  }
  if (quoted) throw new CsvError('A quoted cell is never closed');
  if (cell !== '' || cells.length) endLine();
  return lines;
}

/** Reads CSV text whose first line names the columns. A short row gets empty cells; a long one is refused. */
export function parseCsv(text: string, delimiter = ','): Table {
  const [columns, ...lines] = splitCsv(text, delimiter);
  if (!columns) throw new CsvError('The file is empty');
  const twice = columns.find((name, at) => columns.indexOf(name) !== at);
  if (twice !== undefined) throw new CsvError(`Two columns are named "${twice}"`);

  const rows = lines.map((cells, at) => {
    if (cells.length > columns.length) {
      throw new CsvError(`Row ${at + 1} has ${cells.length} cells, but there are ${columns.length} columns`);
    }
    return Object.fromEntries(columns.map((name, column) => [name, cells[column] ?? '']));
  });
  return { columns, rows };
}

/** One cell as CSV: in quotes only when it has to be. */
export function csvCell(value: string, delimiter = ','): string {
  const special = value.includes(delimiter) || /["\r\n]/.test(value);
  return special ? `"${value.replaceAll('"', '""')}"` : value;
}
