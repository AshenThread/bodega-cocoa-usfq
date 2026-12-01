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

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function itemDetail(item: NonNullable<Order['order_items']>[number]): string {
  const bits: string[] = []
  if (item.asset_id) bits.push(`unidad #${item.asset_id}`)
  if (item.kit_id) bits.push(`kit #${item.kit_id}`)
  if (item.stock_item_id) bits.push(`existencia #${item.stock_item_id}`)
  if (item.product_id) bits.push(`producto #${item.product_id}`)
  return bits.length > 0 ? bits.join(' · ') : 'Sin referencia de unidad'
}

function buildReceiptHtml(
  order: Order,
  party: ReceiptParty,
  generatedBy: string,
): string {
  const shortId = order.id.slice(0, 8).toUpperCase()
  const studentName =
    party.fullName?.trim() ||
    order.profiles?.full_name?.trim() ||
    'No registrado'
  const studentEmail =
    party.email?.trim() ||
    order.profiles?.email?.trim() ||
    order.user_id
  const items = order.order_items ?? []
  const rows = items
    .map(
      (item, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>
          <strong>${escapeHtml(item.label)}</strong>
          <div class="muted">${escapeHtml(itemDetail(item))}</div>
        </td>
        <td class="qty">${item.quantity}</td>
      </tr>`,
    )
    .join('')

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Recibo ${shortId}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 28px 32px;
      width: 740px;
      color: #231F20;
      background: #fff;
      font-family: "IBM Plex Sans", Helvetica, Arial, sans-serif;
      font-size: 13px;
      line-height: 1.45;
    }
    h1 {
      margin: 0;
      font-size: 22px;
      letter-spacing: 0.02em;
    }
    h2 {
      margin: 22px 0 8px;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      border-bottom: 2px solid #E11B22;
      padding-bottom: 4px;
    }
    .brand {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: flex-start;
      padding-bottom: 14px;
      border-bottom: 3px solid #231F20;
    }
    .brand__mark {
      color: #E11B22;
      font-weight: 700;
      font-size: 12px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px 18px;
      margin-top: 16px;
    }
    .meta-item label {
      display: block;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #5C5E60;
      margin-bottom: 2px;
    }
    .meta-item div { font-weight: 600; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
    }
    th, td {
      border-bottom: 1px solid #d8d8d8;
      padding: 8px 6px;
      text-align: left;
      vertical-align: top;
    }
    th {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #5C5E60;
    }
    .qty { text-align: right; width: 64px; font-variant-numeric: tabular-nums; }
    .muted { color: #5C5E60; font-weight: 400; font-size: 12px; margin-top: 2px; }
    .note {
      margin: 8px 0 0;
      padding: 10px 12px;
      background: #f6f6f6;
      border-left: 3px solid #E11B22;
      white-space: pre-wrap;
    }
    .footer {
      margin-top: 28px;
      padding-top: 12px;
      border-top: 1px solid #d8d8d8;
      color: #5C5E60;
      font-size: 11px;
    }
    .badge {
      display: inline-block;
      padding: 3px 8px;
      border: 1px solid #231F20;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
  </style>
</head>
<body>
  <div class="brand">
    <div>
      <div class="brand__mark">Bodega COCOA USFQ</div>
      <h1>Recibo de reserva</h1>
      <div class="muted">Plantilla básica para seguimiento, reclamos o devoluciones</div>
    </div>
    <div style="text-align:right">
      <div class="badge">${escapeHtml(ORDER_STATUS_LABEL[order.status])}</div>
      <div style="margin-top:8px"><strong>#${shortId}</strong></div>
    </div>
  </div>

  <div class="meta-grid">
    <div class="meta-item">
      <label>Solicitante</label>
      <div>${escapeHtml(studentName)}</div>
      <div class="muted">${escapeHtml(studentEmail)}</div>
    </div>
    <div class="meta-item">
      <label>ID completo del pedido</label>
      <div style="font-size:11px;word-break:break-all">${escapeHtml(order.id)}</div>
    </div>
    <div class="meta-item">
      <label>Fecha de solicitud</label>
      <div>${escapeHtml(fmtDate(order.created_at))}</div>
    </div>
    <div class="meta-item">
      <label>Decisión admin</label>
      <div>${escapeHtml(fmtDate(order.decided_at))}</div>
    </div>
    <div class="meta-item">
      <label>Retiro</label>
      <div>${escapeHtml(fmtDate(order.pickup_at))}</div>
    </div>
    <div class="meta-item">
      <label>Devolución máxima</label>
      <div>${escapeHtml(fmtDate(order.return_at))}</div>
    </div>
  </div>

  <h2>Ítems del pedido</h2>
  <table>
    <thead>
      <tr>
        <th style="width:36px">#</th>
        <th>Equipo / kit</th>
        <th class="qty">Cant.</th>
      </tr>
    </thead>
    <tbody>
      ${
        rows ||
        `<tr><td colspan="3">Sin ítems registrados en este pedido.</td></tr>`
      }
    </tbody>
  </table>

  <h2>Comentario de uso</h2>
  <div class="note">${escapeHtml(order.use_comment?.trim() || 'Sin comentario')}</div>

  <h2>Nota del administrador</h2>
  <div class="note">${escapeHtml(order.admin_note?.trim() || 'Sin nota')}</div>

  <div class="footer">
    Generado el ${escapeHtml(fmtDate(new Date().toISOString()))}
    por ${escapeHtml(generatedBy)}.
    Este documento es una plantilla provisional con la información disponible del pedido.
    No sustituye un comprobante fiscal ni un proceso formal de reclamos.
  </div>
</body>
</html>`
}

/**
 * Descarga un PDF A4 con la plantilla básica del recibo.
 * Motivo: el estudiante y el admin necesitan el mismo respaldo
 * para seguimiento, reclamos o devoluciones.
 */
export async function downloadOrderReceiptPdf(
  order: Order,
  options: {
    party?: ReceiptParty
    generatedBy: string
  },
): Promise<void> {
  const html = buildReceiptHtml(
    order,
    options.party ?? {},
    options.generatedBy,
  )

  const host = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  host.style.cssText =
    'position:fixed;left:-10000px;top:0;width:740px;pointer-events:none;opacity:0;'
  const frame = document.createElement('iframe')
  frame.style.cssText = 'width:740px;height:1100px;border:0;'
  host.appendChild(frame)
  document.body.appendChild(host)

  try {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import('html2canvas'),
      import('jspdf'),
    ])

    const doc = frame.contentDocument
    if (!doc) throw new Error('No se pudo preparar el recibo')
    doc.open()
    doc.write(html)
    doc.close()

    // Espera breve para tipografías/layout del iframe.
    await new Promise((resolve) => window.setTimeout(resolve, 80))

    const body = doc.body
    const canvas = await html2canvas(body, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      width: 740,
      windowWidth: 740,
    })

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 8
    const usableWidth = pageWidth - margin * 2
    const imgHeight = (canvas.height * usableWidth) / canvas.width
    const imgData = canvas.toDataURL('image/png')

    let heightLeft = imgHeight
    let position = margin
    pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight)
    heightLeft -= pageHeight - margin * 2

    while (heightLeft > 0) {
      position = margin - (imgHeight - heightLeft)
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight)
      heightLeft -= pageHeight - margin * 2
    }

    const shortId = order.id.slice(0, 8)
    pdf.save(`recibo-bodega-cocoa-${shortId}.pdf`)
  } finally {
    host.remove()
  }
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
