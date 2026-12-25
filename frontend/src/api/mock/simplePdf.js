// Builds a small text-only PDF, so that download links work with sample data.
const LINES_PER_PAGE = 46

function escapeText(text) {
  return String(text)
    .replace(/[–—]/g, '-')
    .replace(/[^\x20-\x7e]/g, '?')
    .replace(/[\\()]/g, '\\$&')
}

function wrap(line, width = 88) {
  const words = String(line).split(/\s+/)
  const lines = []
  let current = ''
  words.forEach((word) => {
    if (current && `${current} ${word}`.length > width) {
      lines.push(current)
      current = word
    } else {
      current = current ? `${current} ${word}` : word
    }
  })
  lines.push(current)
  return lines
}

export function createPdf(title, lines) {
  const wrapped = lines.flatMap((line) => wrap(line))
  const pages = []
  for (let i = 0; i < Math.max(1, wrapped.length); i += LINES_PER_PAGE) {
    pages.push(wrapped.slice(i, i + LINES_PER_PAGE))
  }

  const objects = []
  const pageIds = pages.map((_, i) => 4 + i * 2)
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  pages.forEach((pageLines, i) => {
    const text = pageLines.map((line) => `(${escapeText(line)}) Tj T*`).join('\n')
    const stream = `BT /F1 16 Tf 50 790 Td (${escapeText(title)}) Tj /F1 10 Tf 15 TL 0 -30 Td\n${text}\nET`
    objects[pageIds[i]] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${pageIds[i] + 1} 0 R >>`
    objects[pageIds[i] + 1] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
  })

  let pdf = '%PDF-1.4\n'
  const offsets = []
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = pdf.length
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`
  }
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
  for (let id = 1; id < objects.length; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return new Blob([pdf], { type: 'application/pdf' })
}
