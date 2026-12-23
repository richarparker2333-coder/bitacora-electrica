# Configuración de cuentas en Supabase (v1.10)

La app usa **códigos de 6 dígitos** enviados por correo (sin enlaces). Hay que cambiar 2 plantillas de correo.
No hay que ejecutar ninguna migración.

## 1. Plantillas de correo
Panel de Supabase → **Authentication** → **Emails** (o *Email Templates*).

### Confirm signup
- Asunto: `Tu código de Bitácora Eléctrica`
- Cuerpo:
```html
<h2>Confirma tu correo</h2>
<p>Tu código de verificación es:</p>
<h1 style="letter-spacing:6px">{{ .Token }}</h1>
<p>Escríbelo en la app. Si tú no creaste esta cuenta, ignora este mensaje.</p>
```

### Reset password
- Asunto: `Código para cambiar tu contraseña`
- Cuerpo:
```html
<h2>Cambiar contraseña</h2>
<p>Tu código es:</p>
<h1 style="letter-spacing:6px">{{ .Token }}</h1>
<p>Escríbelo en la app para elegir una contraseña nueva. Si tú no lo pediste, ignora este mensaje.</p>
```

La variable `{{ .Token }}` es la que muestra el código. Si la plantilla solo trae `{{ .ConfirmationURL }}`, el correo llegará con un enlace y no con el código.

## 2. Ajustes recomendados
- **Confirm email**: debe estar activado (Authentication → Sign In / Providers → Email).
- **Longitud mínima de contraseña**: 8 (la app ya lo exige; esto lo refuerza en el servidor).
- **Correos**: el servicio de correo integrado de Supabase tiene un límite muy bajo de envíos por hora. Para uso real conviene configurar un SMTP propio (Authentication → SMTP Settings).
- El código vence por defecto en 1 hora.

## 3. Probar
1. Crea una cuenta en la app con un correo tuyo.
2. Debe llegar un correo con el código de 6 dígitos.
3. Escríbelo en la app: entras a la pantalla de inicio.
4. Prueba también "¿Olvidaste tu contraseña?".
