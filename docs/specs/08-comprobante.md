# Spec: comprobante descargable

**Historia:** US-4.2  
**Estado:** implementada en A5  
**Dónde sale:** Mis reservas y el panel de pedidos

## Comportamiento

- `downloadOrderReceiptPdf` dibuja el comprobante con jsPDF, sin rasterizar HTML.
- La página es A5 vertical, margen de 12 mm. Si el texto no cabe, sigue en otra página A5.
- Incluye identificador corto, nombre, correo, líneas, retiro, devolución, estado y uso. Si no hay uso, el texto es "Sin comentario".
- La fuente del PDF es Helvetica, embebida por jsPDF, para que el papel no dependa de la carga de la fuente web.
- El archivo se llama `recibo-bodega-cocoa-` más el id corto.
- Mientras genera, el botón queda ocupado (`pdfBusyId`) para no disparar dos descargas.
- Si falla, la pantalla muestra el error.

## Impresión

La bodega imprime dos copias en una hoja A4. Con la página en A5, eso se hace en el diálogo de impresión eligiendo dos páginas por hoja.

## Verificación

1. Desde Mis reservas, descargar una solicitud y abrir el PDF: se leen las líneas y las fechas, y el tamaño de página es A5.
2. Desde el admin, el mismo pedido descarga con el nombre del solicitante.
3. Una solicitud sin uso dice "Sin comentario".
