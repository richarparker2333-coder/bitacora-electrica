# Historial de versiones — Bitácora Eléctrica

Cada entrega lleva un número. La versión actual se ve en el encabezado de la app (por ejemplo, "v1.1").

## 1.1 — Calculadora (2026-12-16)
- Corregido: ya no hace falta tocar "Calcular" dos veces cuando el teclado está abierto (también en otras pantallas con formularios).
- Los resultados se marcan con borde verde y se borran solos al cambiar un valor, así se puede recalcular sin limpiar.
- Los valores pequeños ya no se redondean a 0 (por ejemplo, 0.4 µA se muestra como 4.000e-7).
- Validación de números mal escritos y mensajes de error claros (dos valores, positivos, sin dividir entre cero).
- Fórmulas de ayuda ampliadas a 5 grupos: básicas, corriente alterna, transformadores, capacitores e inductores, y motores.
- Nueva ventana "¿Qué significa cada símbolo?" con símbolos, unidades y prefijos.
- La versión se muestra en el encabezado de la app.

## 1.0 — Noticias y Datos (2026-12-16)
- Pantalla de Noticias: titulares de electricidad guardados en Supabase y actualizados por la función `fetch-news`.
- Pantalla de Datos: 9 curiosidades de electricidad (también incluidas en la app para uso sin conexión).
- Migración 002 de Supabase: contadores de likes y comentarios, perfil automático al registrarse, almacenamiento más seguro, comentarios de usuarios bloqueados ocultos, borrar cuenta, tablas `news_items` y `facts`.

## Antes de 1.0
- Base de la app con Expo, esquema de Supabase y prototipo web.
