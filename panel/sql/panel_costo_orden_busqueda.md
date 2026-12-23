# Orden de búsqueda del costo (Ly 23/12)
1. Web del proveedor registrado. 2. Si no está, el opcional "Buscar también en". 3. Si no, "No encontrado" (decide Ly).
- panel_costo_diferencia: fuente_proveedor, costo_web nullable, tipo NO_ENCONTRADO.
- panel_costo_corrida.n_no_encontrados.
- panel_costo_cargar: items {id_producto,costo,proveedor} o {id_producto,no_encontrado:true}; igual costo = pasa de largo (cualquier fuente).
- panel_costo_resolver: confirmar no toca NO_ENCONTRADO; dejar sí.
- panel_costo_estado: difs con 'fte' (nombre de la web donde se encontró) y ultima.nf.
Worker vivo e9fd2e87ab2ce0c7 (parches anclados sobre 086eb75c, aplicados en orden inverso).
