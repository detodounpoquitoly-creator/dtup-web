# Panel De Todo Un Poquito (primer panel real)

Copia del código publicado en Cloudflare (worker `dtup-panel`, cuenta Detodounpoquito.ly@gmail.com's Account), 19/12/2026.
Trabaja sobre la base real (Supabase dtup-petshop): ventas de mostrador, stock y precios reales.

- Perfiles: tabla `public.panel_perfiles` (absoluta, administrador, vendedor_a, vendedor_b). No toca `perfiles` de la web.
- Vendedor A: Vender y Mis ventas. Vendedor B: además Stock rápido. Administrador y Total: Vender, Ventas de todos y Stock rápido.
- Funciones: panel_yo, panel_vender_datos, panel_crear_venta (Público/Reventa, descuenta stock), panel_ventas, panel_estado_venta (Anulada devuelve stock), panel_contar_stock.
