import { ORDER_STATUS_LABEL, type Order } from '../types/orders'

export type ReceiptParty = {
  fullName?: string | null
  email?: string | null
}

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return 'No indicado'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'No indicado'
  return d.toLocaleString('es-EC', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function itemDetail(item: NonNullable<Order['order_items']>[number]): string {
  const bits: string[] = []
  if (item.asset_id) bits.push(`unidad #${item.asset_id}`)
  if (item.kit_id) bits.push(`kit #${item.kit_id}`)
  if (item.stock_item_id) bits.push(`existencia #${item.stock_item_id}`)
  if (item.product_id) bits.push(`producto #${item.product_id}`)
  return bits.length > 0 ? bits.join(' · ') : 'Sin referencia de unidad'
}

type Rgb = [number, number, number]

/**
 * Descarga el comprobante en A5.
 * La página es A5 para que dos copias quepan en una hoja A4 al imprimir.
 * Helvetica va embebida en el PDF: no depende de la fuente web.
 */
export async function downloadOrderReceiptPdf(
  order: Order,
  options: {
    party?: ReceiptParty
    generatedBy: string
  },
): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const party = options.party ?? {}
  const shortId = order.id.slice(0, 8).toUpperCase()
  const studentName =
    party.fullName?.trim() || order.profiles?.full_name?.trim() || 'No registrado'
  const studentEmail =
    party.email?.trim() || order.profiles?.email?.trim() || order.user_id
  const items = order.order_items ?? []

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' })
  const pageW = pdf.internal.pageSize.getWidth()
  const pageH = pdf.internal.pageSize.getHeight()
  const margin = 12
  const width = pageW - margin * 2
  const black: Rgb = [35, 31, 32]
  const red: Rgb = [225, 27, 34]
  const grey: Rgb = [92, 94, 96]
  let y = 14

  function need(height: number) {
    if (y + height > pageH - 12) {
      pdf.addPage()
      y = 14
    }
  }

  function write(
    text: string,
    size: number,
    color: Rgb,
    style: 'normal' | 'bold' = 'normal',
  ) {
    pdf.setFont('helvetica', style)
    pdf.setFontSize(size)
    pdf.setTextColor(color[0], color[1], color[2])
    const lines = pdf.splitTextToSize(text, width) as string[]
    const lineHeight = size * 0.42
    need(lines.length * lineHeight)
    pdf.text(lines, margin, y)
    y += lines.length * lineHeight + 1.6
  }

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(9)
  pdf.setTextColor(red[0], red[1], red[2])
  pdf.text('Bodega COCOA USFQ', margin, y)
  y += 6
  pdf.setTextColor(black[0], black[1], black[2])
  pdf.setFontSize(16)
  pdf.text('Recibo de reserva', margin, y)
  pdf.setFontSize(11)
  pdf.text(`#${shortId}`, pageW - margin, y, { align: 'right' })
  y += 5
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9)
  pdf.setTextColor(grey[0], grey[1], grey[2])
  pdf.text(ORDER_STATUS_LABEL[order.status], pageW - margin, y, { align: 'right' })
  y += 3
  pdf.setDrawColor(black[0], black[1], black[2])
  pdf.setLineWidth(0.5)
  pdf.line(margin, y, pageW - margin, y)
  y += 6

  const fields: Array<[string, string]> = [
    ['Solicitante', studentName],
    ['Correo', studentEmail],
    ['Pedido', order.id],
    ['Solicitud', fmtDate(order.created_at)],
    ['Decisión', fmtDate(order.decided_at)],
    ['Retiro', fmtDate(order.pickup_at)],
    ['Devolución', fmtDate(order.return_at)],
  ]
  for (const [label, value] of fields) {
    write(label, 8, grey, 'bold')
    y -= 1
    write(value, 10, black)
  }

  write('Equipos', 12, black, 'bold')
  pdf.setDrawColor(red[0], red[1], red[2])
  pdf.setLineWidth(0.4)
  need(2)
  pdf.line(margin, y - 1, margin + 22, y - 1)
  y += 2

  if (items.length === 0) {
    write('Sin ítems registrados en este pedido.', 10, black)
  } else {
    items.forEach((item, index) => {
      write(`${index + 1}. ${item.label}  x${item.quantity}`, 10, black, 'bold')
      y -= 1
      write(itemDetail(item), 8, grey)
    })
  }

  write('Uso', 12, black, 'bold')
  write(order.use_comment?.trim() || 'Sin comentario', 10, black)
  write('Nota del administrador', 12, black, 'bold')
  write(order.admin_note?.trim() || 'Sin nota', 10, black)

  y += 1
  need(16)
  pdf.setDrawColor(216, 216, 216)
  pdf.setLineWidth(0.2)
  pdf.line(margin, y, pageW - margin, y)
  y += 5
  write(
    `Generado el ${fmtDate(new Date().toISOString())} por ${options.generatedBy}. Comprobante A5 de la Bodega COCOA USFQ.`,
    8,
    grey,
  )

  pdf.save(`recibo-bodega-cocoa-${order.id.slice(0, 8)}.pdf`)
}

/** Exporta reservas filtradas a CSV (abre en Excel). */
export function downloadOrdersCsv(orders: Order[], filenamePrefix = 'reservas'): void {
  const header = [
    'id',
    'estado',
    'solicitante',
    'email',
    'creado',
    'retiro',
    'devolucion',
    'items',
    'comentario_uso',
    'nota_admin',
  ]

  const lines = orders.map((order) => {
    const items = (order.order_items ?? [])
      .map((i) => `${i.label} x${i.quantity}`)
      .join('; ')
    return [
      order.id,
      ORDER_STATUS_LABEL[order.status],
      order.profiles?.full_name ?? '',
      order.profiles?.email ?? '',
      order.created_at,
      order.pickup_at ?? '',
      order.return_at ?? '',
      items,
      order.use_comment ?? '',
      order.admin_note ?? '',
    ]
      .map(csvCell)
      .join(',')
  })

  const csv = `\uFEFF${[header.join(','), ...lines].join('\n')}`
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const stamp = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `${filenamePrefix}-${stamp}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function csvCell(value: string): string {
  const escaped = value.replaceAll('"', '""')
  return `"${escaped}"`
}
