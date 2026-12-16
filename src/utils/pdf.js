import { fechaDMY, hoyISO } from '@/utils/format'

// Exporta una tabla a PDF (A4) con encabezado de CanchaYa, filtros aplicados, resumen y pie con paginación.
// Las librerías se cargan solo cuando el usuario pide el PDF.
export async function exportarPdf({
  titulo, filtros = [], resumen = [], columnas, filas, pie = null, archivo, usuario = '', columnasDerecha = []
}) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

  const horizontal = columnas.length > 5
  const doc = new jsPDF({ orientation: horizontal ? 'landscape' : 'portrait', unit: 'pt', format: 'a4' })
  const ancho = doc.internal.pageSize.getWidth()
  const alto = doc.internal.pageSize.getHeight()
  const margen = 40

  // Banda superior
  doc.setFillColor(11, 58, 48)
  doc.rect(0, 0, ancho, 62, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(21)
  doc.text('CanchaYa', margen, 39)
  doc.setFontSize(13)
  doc.text(titulo, ancho - margen, 39, { align: 'right' })

  // Filtros aplicados
  let y = 88
  doc.setTextColor(72, 90, 82)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  filtros.forEach(([etiqueta, valor]) => {
    doc.setFont('helvetica', 'bold')
    doc.text(`${etiqueta}:`, margen, y)
    doc.setFont('helvetica', 'normal')
    doc.text(String(valor), margen + 95, y)
    y += 15
  })

  // Resumen
  if (resumen.length) {
    y += 6
    const w = (ancho - 2 * margen) / resumen.length
    resumen.forEach(([etiqueta, valor], i) => {
      const x = margen + i * w
      doc.setFillColor(226, 240, 232)
      doc.roundedRect(x, y, w - 8, 44, 4, 4, 'F')
      doc.setTextColor(11, 58, 48)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(15)
      doc.text(String(valor), x + 10, y + 21)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(72, 90, 82)
      doc.text(etiqueta, x + 10, y + 35)
    })
    y += 60
  } else {
    y += 8
  }

  autoTable(doc, {
    startY: y,
    head: [columnas],
    body: filas.length ? filas : [[{ content: 'No hay datos para los filtros elegidos.', colSpan: columnas.length, styles: { halign: 'center', textColor: [111, 128, 120] } }]],
    foot: pie ? [pie] : undefined,
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 5, textColor: [20, 38, 31], lineColor: [217, 225, 219], lineWidth: 0.5 },
    headStyles: { fillColor: [11, 58, 48], textColor: [255, 255, 255], fontStyle: 'bold' },
    footStyles: { fillColor: [226, 240, 232], textColor: [11, 58, 48], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [241, 244, 239] },
    columnStyles: Object.fromEntries(columnasDerecha.map(i => [i, { halign: 'right' }])),
    didParseCell: d => {
      if (d.section !== 'body' && columnasDerecha.includes(d.column.index)) d.cell.styles.halign = 'right'
    },
    margin: { left: margen, right: margen, bottom: 46 }
  })

  // Pie de página con paginación
  const paginas = doc.getNumberOfPages()
  const generado = new Date()
  const hora = `${String(generado.getHours()).padStart(2, '0')}:${String(generado.getMinutes()).padStart(2, '0')}`
  for (let i = 1; i <= paginas; i++) {
    doc.setPage(i)
    doc.setDrawColor(217, 225, 219)
    doc.line(margen, alto - 34, ancho - margen, alto - 34)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(111, 128, 120)
    doc.text(`Generado el ${fechaDMY(hoyISO())} a las ${hora}${usuario ? ` por ${usuario}` : ''}`, margen, alto - 20)
    doc.text(`Página ${i} de ${paginas}`, ancho - margen, alto - 20, { align: 'right' })
  }

  doc.save(archivo)
}
