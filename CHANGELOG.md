# Historial de versiones — Bitácora Eléctrica

Cada entrega lleva un número. La versión actual se ve en el encabezado de la app (por ejemplo, "v1.1").

## 1.10 — Cuenta: inicio de sesión y registro (2026-12-22)
- Acceso obligatorio: al abrir la app sin sesión aparece **Iniciar sesión**. La sesión se guarda en el teléfono y se renueva sola.
- Pantallas nuevas: iniciar sesión, crear cuenta, código de verificación por correo (6 dígitos), recuperar contraseña con código, contraseña nueva y **Cuenta** (toca el rayo de arriba a la derecha) con cerrar sesión.
- Validaciones: correo con formato válido; contraseña de 8 a 72 caracteres con letra y número (con lista en vivo) y campo de confirmación; usuario de 3 a 20 caracteres (letras, números y _) con aviso de si está disponible; código de 6 dígitos.
- Mensajes de error en español para credenciales incorrectas, correo ya registrado, código incorrecto o vencido, demasiadas solicitudes y falta de internet. Nunca se muestran textos técnicos.
- Protecciones: bloqueo de 30 s tras 5 contraseñas incorrectas, espera de 60 s para pedir otro código, botones que no se pueden tocar dos veces, y la recuperación de contraseña no revela si un correo existe.
- Si Supabase no está configurado, la app sigue en modo local y no pide cuenta.
- Sin migración de base de datos: el perfil se crea con el trigger que ya existía. Requiere editar 2 plantillas de correo en Supabase (ver `supabase/AUTH_CONFIG.md`).
- No se modificó ninguna otra pantalla.

## 1.9 — Normativa eléctrica (NEC y otros) (2026-12-22)
- La pestaña **Ejemplos** se reemplaza por **Normativa** (NEC y otros). Se quitan los ejemplos de mediciones; los registros ya guardados no se pierden.
- Consulta por organismo (NFPA, IEC, IEEE, Honduras), norma, edición, categoría, tipo de contenido y especialidad. Buscador sin acentos con filtros combinables.
- Cada artículo muestra organismo, norma, edición, número de artículo, fuente, tipo de contenido y estado de verificación. Las explicaciones se marcan como originales (no oficiales) y se separan en explicación, ejemplo educativo y notas técnicas.
- Contenido de partida: 20 referencias del NEC 2026 (a nivel de artículo, sin texto protegido; numeración pendiente de verificar), 10 explicaciones originales y 4 documentos oficiales de Honduras abiertos y verificados (LGIE, Ley de la ENEE, CREE-25-2022 y CREE-64-2023). IEC e IEEE quedan registradas como normas, sin ediciones todavía.
- Licenciamiento: no se almacena texto de NFPA, IEC ni IEEE. El contenido marcado como licenciado solo se muestra con una licencia activa y sesión iniciada.
- Supabase: migración 007 (14 tablas, RLS, tabla de administradores, búsqueda de texto completo con pg_trgm y `search_standards`). Incluye reversa en `supabase/rollback/`. Probada en un Postgres de prueba, dos veces seguidas. La app funciona igual si la migración no se ha ejecutado.
- Pendiente (v1.10): arquitectura de proveedores API (NFPA, IEC, IEEE) en estado `pending`.

## 1.8 — Datos: Ingeniería eléctrica, Electrónica e Instalaciones (2026-12-22)
- 24 datos nuevos (de 22 a 46): 8 en Ingeniería eléctrica, 8 en Electrónica y 8 en Instalaciones eléctricas, la mitad curiosidades y la mitad fichas técnicas.
- Investigación con ChatGPT, revisada antes de cargarla. Las cifras y normas se citan sin números de artículo.
- Ya vienen incluidos en la app. Migración opcional 006 para tenerlos también en Supabase (requiere la 005).
- No se modificó ninguna otra pantalla.

## 1.7 — Biblioteca técnica de Datos (2026-12-22)
- Datos reorganizada como biblioteca técnica: **12 categorías** (Ingeniería eléctrica, Máquinas eléctricas, Transformadores, Instalaciones, Protecciones, Electrónica, Electrónica digital, Automatización y control, Mediciones, Mantenimiento industrial, Fenómenos electromagnéticos y Energías renovables) y dos tipos de contenido: **curiosidades** y **fichas técnicas**.
- Filtros que se combinan entre sí: buscador + tipo (Todo, Curiosidades, Fichas técnicas) + categoría + ★ Guardados. Ejemplo: Curiosidades + Transformadores.
- Las categorías sin datos se ven atenuadas. Los números de cada selector se ajustan a los filtros activos.
- Tarjetas distintas según el tipo: las curiosidades con franja de color y letra de periódico; las fichas técnicas con encabezado de ficha y marco de color.
- Vista predeterminada con todo el contenido y el **Dato del día**. Se conservan ★ Guardados, "Otro dato" y Compartir.
- Estado vacío con botón "Limpiar filtros", indicador de carga y aviso con "Reintentar" si falla la nube. Si Supabase no responde, se usan los datos incluidos en la app.
- 13 datos nuevos (de 9 a 22), ya clasificados. Los 9 anteriores se conservan y se clasifican por categoría y tipo.
- Supabase: migración 005 (tabla `fact_categories`, columnas `categoria_id` y `tipo` en `facts`, índices, lectura pública y clasificación). Incluye script de reversa en `supabase/rollback/`. La app funciona igual si la migración todavía no se ejecutó.
- No se modificaron Registros, Ejemplos, Calculadora, Noticias, Reels ni la comunidad.

## 1.6 — Noticias como portada de periódico (2026-12-19)
- Noticias rediseñada como una página de noticias en el celular: cabecera con el nombre de la sección y la fecha de hoy, líneas separadoras y menú de categorías.
- Menú de categorías (Todas, Honduras, Solar, Eólica, Industria) que filtra los titulares. Cada categoría tiene su color y su símbolo.
- Noticia principal grande, con su categoría, titular en letra de periódico, medio, hora relativa ("hace 3 h") y "Leer artículo".
- Lista "Últimas noticias" con cuadro de color y símbolo a un lado, porque la fuente no trae fotos.
- Se ocultan los titulares repetidos de distintos medios que cuentan la misma noticia.
- Botón redondo de actualizar arriba, y al final el número de titulares y la última actualización.
- Categoría nueva **Hidro** (energía hidroeléctrica) junto a Honduras, Solar, Eólica e Industria. Las pestañas están siempre, aunque no tengan noticias todavía.
- Selector de ámbito en Honduras: **Nacional** o **por municipio**. El selector trae los 18 departamentos con sus municipios principales, y también deja escribir cualquier lugar. Si no hay noticias recientes de ese lugar, las pide en el momento.
- Buscador por tema, región o medio, con el mismo estilo. Muestra cuántos resultados hay y tiene el botón "Buscar en línea" para traer noticias nuevas de ese texto.
- Supabase: migración 003 (columna `region` y tabla `fetch_log`) y función `fetch-news` actualizada con los modos de región y búsqueda. Hay que ejecutar la migración y volver a desplegar la función.

## 1.5 — Nuevo diseño oscuro con turquesa (2026-12-18)
- Tema oscuro con acentos turquesa en toda la app (fondo oscuro, tarjetas con relieve, botones turquesa). Ahora siempre se ve en oscuro.
- Cada magnitud tiene su color en la calculadora: voltaje turquesa, corriente lila, resistencia durazno y potencia rosa.
- Calculadora con pantalla de lista y una pantalla independiente por calculadora, con botón para volver y deslizado suave al entrar.
- Ley de Ohm con casillas de colores, unidad que se cambia en cada casilla, botón Limpiar y ejemplo de la plancha.
- Resultados en tarjeta apilada con cifras grandes y las demás cifras debajo.
- Medidor del factor de potencia en las calculadoras de potencia y de motor.
- Dibujos de serie y paralelo con colores por componente y fondo de vidrio.
- Fórmulas de ayuda en su propia pantalla, con grupos desplegables y ventana de símbolos con colores por magnitud.
- Las tarjetas de inicio tienen relieve y el ícono redondo turquesa.

## 1.4 — Unidad por valor y dibujos de conexión (2026-12-18)
- Resistencias y capacitores en serie o paralelo: cada valor tiene su propia unidad, así puedes mezclar, por ejemplo, 1 kΩ con 220 Ω, o 100 µF con 4700 nF.
- Al agregar un valor nuevo, empieza con la misma unidad que el anterior.
- Dibujo del circuito que cambia al elegir "En serie" o "En paralelo" y se ajusta al número de valores (de 2 a 8). Resistencias como rectángulos y capacitores como dos placas, con una frase que explica qué pasa con la corriente y la tensión.
- Los ejemplos de serie y paralelo ahora muestran unidades mezcladas.

## 1.3 — Más claridad en las calculadoras (2026-12-17)
- Resistencias y capacitores: ahora se elige "En serie" o "En paralelo" con un selector, y aparece una explicación de cada conexión.
- Cada valor se escribe en su propio campo (Resistencia 1, Resistencia 2…), con botones para agregar o quitar hasta 8.
- Todas las calculadoras tienen botones de **ejemplo** con una situación real o hipotética que explica el contexto; con "Usar estos valores" se cargan y se calculan solos.
- La ley de Ohm también tiene su ejemplo (una plancha).

## 1.2 — Calculadoras de fórmulas (2026-12-17)
- La calculadora ya no solo resuelve la ley de Ohm: ahora calcula 13 fórmulas más, cada una con sus campos y resultados.
  - Resistencias y capacitores en serie y paralelo.
  - Potencia monofásica y trifásica (activa, reactiva, aparente y ángulo).
  - Corrección del factor de potencia (cuánto capacitor poner, en monofásico, delta o estrella).
  - Reactancia, impedancia y resonancia de un circuito RLC.
  - Transformador: relación y corrientes nominales; eficiencia y regulación.
  - Capacitor: constante de tiempo RC; carga y energía.
  - Motor: velocidad síncrona, deslizamiento y frecuencia del rotor; potencia y eficiencia (con HP).
  - Cable: resistencia y caída de tensión (cobre o aluminio, monofásico o trifásico).
- Cada campo tiene unidades que se cambian con un toque (mA, A, kA; µF, nF…).
- Los resultados se muestran con el prefijo adecuado (por ejemplo, 18.8 mW o 4.7 kΩ).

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
