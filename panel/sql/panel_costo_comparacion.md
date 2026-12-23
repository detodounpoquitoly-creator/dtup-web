# Comparación de costos (Ly 23/12, dibujo + tabla de comparaciones)
- panel_costo_comparacion(p_id): por producto del proveedor (public.productos.id_proveedor): Neto final = precios.costo_unitario + fecha_actualizacion; Ingreso = último renglón de comprobante APROBADO (misma regla que v_costos_comprobante) pasado por la tabla: Costo-01 = costo_x_renglon (sin desc, sin IVA), Desc-01 = descuento_renglon, Desc-02 (y Desc-03 si hay) del renglón, IVA % del renglón o del producto, PIIBB/PIVA % = percepción del comprobante / subtotal.
- Resultado Mayor/Menor/Igual (2 decimales). Manda la fecha más nueva (empate: Neto final). Para revisar: el más nuevo es el Ingreso y da Mayor o Menor (Ly 11:28 "Mayor y menor").
- Solo lectura. Aumentar/Bajar espera el costo único. Web: falta lectura en Chrome.
- Balros: 68; 12 para revisar, 1 igual, 23 con Neto más nuevo, 32 sin comprobante.
Worker vivo 71be2215a64723cd.
