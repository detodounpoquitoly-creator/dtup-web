# Comparación de costos (Ly 23/12, dibujo + tabla de comparaciones)
- panel_costo_comparacion(p_id): por producto del proveedor (public.productos.id_proveedor): Neto final = precios.costo_unitario + fecha_actualizacion; Ingreso = último renglón de comprobante APROBADO (misma regla que v_costos_comprobante) pasado por la tabla: Costo-01 = costo_x_renglon (sin desc, sin IVA), Desc-01 = descuento_renglon, Desc-02 (y Desc-03 si hay) del renglón, IVA % del renglón o del producto, PIIBB/PIVA % = percepción del comprobante / subtotal.
- Resultado Mayor/Menor/Igual (2 decimales). Manda la fecha más nueva (empate: Neto final). Para revisar: el más nuevo es el Ingreso y da Mayor o Menor (Ly 11:28 "Mayor y menor").
- Solo lectura. Aumentar/Bajar espera el costo único. Web: falta lectura en Chrome.
- Balros: 68; 12 para revisar, 1 igual, 23 con Neto más nuevo, 32 sin comprobante.
Worker vivo 71be2215a64723cd.

## Aumentar / Bajar (Ly 23/12 11:38: "cambia costo sin impuestos ni descuentos y recalcula")
- panel_costo_ingreso_decidir(p_prod, p_item, 'aplicar'|'dejar'): solo absoluta; verifica que el item sea el último comprobante; aplicar = productos.costo_base := Costo-01 del comprobante + recalcular_producto (lo existente: descuentos e impuestos del producto, Neto final y precios). Dejar = sale de revisión hasta otro comprobante. Tabla panel_costo_decision + auditoría.
- Comparación: 'pred' (Neto final que quedaría), pd1/pd2 (descuentos del producto), 'dejados'.
- Pantalla: columna Decidir primero; cartel de confirmación en la fila (Sí, cambiar / Cancelar) que avisa si el descuento del comprobante difiere del del producto.
Worker vivo 8aed6ffe16e8ea53.

## Descuento del comprobante pasa al producto (Ly 23/12 13:16 "Sí, también el descuento"; aplicado 17:58)
- panel_costo_ingreso_decidir 'aplicar': además de costo_base, pone descuento_pct/02/03 del renglón del comprobante; auditoría guarda descuentos antes/después.
- panel_costo_comparacion: 'pred' usa los descuentos del comprobante.
- Texto del cartel parcheado directo sobre el vivo (18d3b93e → 7b804609). OJO: el vivo incluye la columna Web de otra tarea (tabla panel_costo_web); las fuentes locales no la tienen.

## Manda el más nuevo entre Neto final, Ingreso y Web + 3 renglones (Ly 23/12 15:10 y 15:14)
- panel_costo_comparacion: 'nuevo' = neto|ingreso|web (fecha más nueva; empate: Neto, después Ingreso); res_nuevo; rev sobre el más nuevo; 'sis' (renglón Neto final con Costo-01 del sistema), web.calc (renglón Web: precio sin IVA + descuentos del producto); fraccionados ('hijo'): precio web tal cual, sin renglones ni botón.
- panel_costo_web_decidir(p_prod, aplicar|dejar): Costo-01 = precio web sin IVA, descuentos del producto quedan, recalcular_producto; solo Ly; fraccionados rechazados.
- Pantalla: botón según el más nuevo ("Según Web/Ingreso"), cartel para web, Ver cálculo con 3 renglones (Neto final, Ingreso, Web).
- Balros: 65; 58 mandan por Web (leída 23/12); 18 para revisar (7 Mayor, 11 Menor), 40 iguales, 7 no encontrados. Simulación de los 18: Neto = previsión, revisión 0.
Worker vivo f7aa71e142100a80 (sobre 7b804609; ahora las fuentes locales incluyen la columna Web).
