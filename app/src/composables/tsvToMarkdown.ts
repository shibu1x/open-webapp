export type Alignment = 'none' | 'left' | 'center' | 'right'

export interface ConvertOptions {
  /** Treat the first row as the header. When false, a dummy header (Column 1, 2, ...) is generated. */
  hasHeader: boolean
  /** Column alignment applied to every column. */
  align: Alignment
  /** Pad columns to equal width so cells line up in a monospaced font. */
  pretty: boolean
  /** Trim leading/trailing whitespace from each cell. */
  trim: boolean
}

export const defaultOptions: ConvertOptions = {
  hasHeader: true,
  align: 'none',
  pretty: true,
  trim: true,
}

/** Split TSV text into a 2D array of cells. Empty lines are ignored. */
export function parseTsv(input: string): string[][] {
  return input
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter((line) => line.length > 0)
    .map((line) => line.split('\t'))
}

/** Approximate display width of a string: halfwidth = 1, fullwidth = 2 (used for pretty padding). */
export function displayWidth(text: string): number {
  let width = 0
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0
    const wide =
      (cp >= 0x1100 && cp <= 0x115f) ||
      cp === 0x2329 ||
      cp === 0x232a ||
      (cp >= 0x2e80 && cp <= 0x303e) ||
      (cp >= 0x3041 && cp <= 0x33ff) ||
      (cp >= 0x3400 && cp <= 0x4dbf) ||
      (cp >= 0x4e00 && cp <= 0x9fff) ||
      (cp >= 0xa000 && cp <= 0xa4cf) ||
      (cp >= 0xac00 && cp <= 0xd7a3) ||
      (cp >= 0xf900 && cp <= 0xfaff) ||
      (cp >= 0xfe30 && cp <= 0xfe4f) ||
      (cp >= 0xff00 && cp <= 0xff60) ||
      (cp >= 0xffe0 && cp <= 0xffe6) ||
      (cp >= 0x20000 && cp <= 0x3fffd)
    width += wide ? 2 : 1
  }
  return width
}

function escapeCell(value: string, trim: boolean): string {
  const base = trim ? value.trim() : value
  return base.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, '<br>')
}

function padCell(value: string, width: number, align: Alignment): string {
  const gap = Math.max(0, width - displayWidth(value))
  if (align === 'right') return ' '.repeat(gap) + value
  if (align === 'center') {
    const left = Math.floor(gap / 2)
    return ' '.repeat(left) + value + ' '.repeat(gap - left)
  }
  return value + ' '.repeat(gap)
}

function separatorCell(width: number, align: Alignment): string {
  const w = Math.max(width, align === 'center' ? 5 : align === 'none' ? 3 : 4)
  if (align === 'left') return ':' + '-'.repeat(w - 1)
  if (align === 'right') return '-'.repeat(w - 1) + ':'
  if (align === 'center') return ':' + '-'.repeat(w - 2) + ':'
  return '-'.repeat(w)
}

/** Convert TSV text into Markdown table text. */
export function tsvToMarkdown(input: string, options: ConvertOptions = defaultOptions): string {
  const rows = parseTsv(input)
  if (rows.length === 0) return ''

  const columnCount = rows.reduce((max, row) => Math.max(max, row.length), 0)

  const normalized = rows.map((row) =>
    Array.from({ length: columnCount }, (_, i) => escapeCell(row[i] ?? '', options.trim)),
  )

  const header = options.hasHeader
    ? normalized[0]
    : Array.from({ length: columnCount }, (_, i) => `Column ${i + 1}`)
  const body = options.hasHeader ? normalized.slice(1) : normalized

  const widths = Array.from({ length: columnCount }, (_, i) => {
    const source = options.pretty ? [header, ...body] : []
    return source.reduce((max, row) => Math.max(max, displayWidth(row[i] ?? '')), 3)
  })

  const renderRow = (cells: string[]) => {
    const rendered = cells.map((cell, i) =>
      options.pretty ? padCell(cell, widths[i], options.align) : cell,
    )
    return `| ${rendered.join(' | ')} |`
  }

  const separator = `| ${Array.from({ length: columnCount }, (_, i) =>
    separatorCell(options.pretty ? widths[i] : 3, options.align),
  ).join(' | ')} |`

  return [renderRow(header), separator, ...body.map(renderRow)].join('\n')
}
