# Imágenes de productos DTup (copia local reutilizable)

Copia descargada de las URLs que había en `productos.imagen_url`, generada por
`scripts/descargar-imagenes-productos.mjs`. Cada archivo se llama por el hash
SHA-256 de su contenido (primeros 16 caracteres), así dos productos con la misma
foto comparten un único archivo.

- `manifest.json` — índice completo por URL original: productos (`id_producto`,
  nombre, marca), archivo local, hash, peso, tipo, URL pública en el bucket
  `productos` de Supabase Storage y error de descarga si lo hubo.
- El bucket público `productos` (Supabase Storage) sirve estas mismas imágenes;
  `productos.imagen_url` apunta ahí y la URL original quedó en
  `productos.imagen_url_opcion` como respaldo (revertir = volver a ese valor).

## Cómo se regenera / se continúa

Requiere `.env.local` con `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`:

```bash
node scripts/descargar-imagenes-productos.mjs            # descarga las que falten
node scripts/descargar-imagenes-productos.mjs --upload   # sube al bucket
node scripts/descargar-imagenes-productos.mjs --update-db --dry-run
node scripts/descargar-imagenes-productos.mjs --update-db
```

Las URLs que no pudieron descargarse quedan con `estado: "error"` en el
manifiesto y conservan su URL externa en la base (no se tocaron). Volver a correr
el script reintenta esas solas.
