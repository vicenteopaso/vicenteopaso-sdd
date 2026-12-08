---
name: Política de cookies
title: Política de cookies
slug: cookie-policy
description: "Política de cookies de opa.so y consulting.opa.so: qué cookies y almacenamiento local utilizan los sitios, para qué y cómo gestionarlos conforme al RGPD."
---

## ¿Qué son las cookies?

Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo. Algunas son esenciales para la seguridad o el funcionamiento del sitio web; otras (que no se utilizan aquí) registran el comportamiento con fines analíticos o publicitarios.

## Cookies utilizadas en este sitio web

Esta política cubre opa.so y consulting.opa.so. Entre los dos establecen **cuatro cookies** propias: una de seguridad (solo en el formulario de contacto de opa.so) y tres para recordar tus preferencias de visualización e idioma. Ninguna se utiliza para hacer seguimiento. Cal.com, nuestro proveedor de agenda, establece sus propias cookies solo después de que pulses un botón de reserva en consulting.opa.so (consulta el apartado 3).

### 1. Cookie de seguridad estrictamente necesaria (Cloudflare Turnstile)

- Finalidad: verificar a los visitantes legítimos y bloquear a los bots en el formulario de contacto.
- Establecida por: Cloudflare, solo cuando se carga la verificación Turnstile del formulario de contacto.
- Ejemplo de cookie: `cf_clearance`
- Datos personales tratados: datos técnicos mínimos necesarios para la verificación.
- Necesidad: necesaria para la seguridad y el funcionamiento del sitio web.
- Base jurídica: **Interés legítimo** (artículo 6, apartado 1, letra f, del RGPD).

### 2. Cookies funcionales (preferencias de visualización e idioma)

Estas tres cookies se establecen en el dominio opa.so y las comparten opa.so y consulting.opa.so, de modo que una elección hecha en un sitio también se aplica en el otro.

| Nombre           | Finalidad                                                                                               | Valores                   |
| ---------------- | ------------------------------------------------------------------------------------------------------- | ------------------------- |
| `opaso-theme`    | Recuerda el tema claro, oscuro o del sistema.                                                           | `light`, `dark`, `system` |
| `opaso-contrast` | Recuerda si el modo de alto contraste está activado.                                                    | `more`, `default`         |
| `opaso-locale`   | Recuerda tu idioma, para que en tu próxima visita se muestre el idioma correcto sin redireccionamiento. | `en`, `es`                |

- **Establecidas por**: El propio sitio web: `opaso-locale` cuando visitas cualquier página, y las otras dos cuando usas el selector de tema o de alto contraste.
- **Caducidad**: 1 año (`max-age=31536000`).
- **Datos personales tratados**: Ninguno; solo almacenan los valores anteriores.
- **Base jurídica**: **Interés legítimo** (artículo 6, apartado 1, letra f, del RGPD): necesario para mostrar el sitio en el idioma y con la configuración de visualización que elegiste.

Las versiones anteriores del sitio usaban la cookie `preferred-locale` para el idioma. En tu próxima visita, su valor pasa a `opaso-locale` y la cookie antigua se elimina.

### 3. Reservar una llamada en consulting.opa.so (Cal.com)

Los botones de reserva de consulting.opa.so abren Cal.com, nuestro proveedor de agenda. Hasta que pulsas uno, no se carga nada de Cal.com y Cal.com no establece ninguna cookie. Cal.com sirve entonces su página de reserva, en una ventana emergente o, si la ventana no puede abrirse, en una pestaña nueva, y establece estas cookies en su propio dominio:

| Nombre                 | Dónde                     | Finalidad                                                                           | Caducidad              |
| ---------------------- | ------------------------- | ----------------------------------------------------------------------------------- | ---------------------- |
| `uid`                  | `app.cal.com` (ventana)   | Un identificador aleatorio de tu sesión de reserva mientras eliges hora y reservas. | Al cerrar el navegador |
| `cal_region`, `cal_us` | `cal.com` (pestaña nueva) | Dirigirte a la región de Cal.com que te da servicio.                                | 24 horas               |
| `cal_signed_in`        | `cal.com` (pestaña nueva) | Indica si has iniciado sesión en Cal.com.                                           | 5 minutos              |

- **Las establece**: Cal.com, solo después de que pulses un botón de reserva.
- **Datos personales tratados**: `uid` es un identificador aleatorio; las otras tres solo guardan una región o un valor sí/no.
- **Necesidad**: Necesarias para mostrar la página de reserva que pediste y completar la reserva. Cal.com indica que sus páginas de reserva usan cookies solo para el inicio de sesión, las preferencias y la seguridad, sin cookies publicitarias de terceros; sus cookies de análisis y publicidad solo funcionan en su web comercial, con tu consentimiento.
- **Base jurídica**: Estrictamente necesarias para un servicio que solicitas expresamente, por lo que no requieren consentimiento (artículo 22.2 de la LSSI-CE y artículo 5, apartado 3, de la Directiva sobre la privacidad y las comunicaciones electrónicas).

Cal.com no documenta estas cookies una a una. Las finalidades anteriores se deducen de lo que guarda cada cookie y de cuándo se establece, comprobado el 8 de diciembre de 2026; Cal.com puede cambiarlas. Si prefieres evitar las cookies de Cal.com, escríbenos por correo: la dirección está junto a cada botón de reserva.

### Sin cookies de análisis, marketing ni seguimiento

No utilizamos Google Analytics, rastreadores de marketing ni cookies publicitarias de terceros. La medición de visitas y rendimiento (Vercel Web Analytics en opa.so y Speed Insights en ambos sitios) no utiliza cookies.

## Almacenamiento local y de sesión

El sitio también guarda algunas preferencias en el almacenamiento de tu navegador. Estos valores permanecen en tu dispositivo y no se envían a nuestros servidores:

- `theme` (almacenamiento local): copia de la cookie `opaso-theme` que lee el selector de tema. Se conserva hasta que borres los datos del sitio.
- `sentryReplaySession` (almacenamiento de sesión): agrupa los datos de reproducción de sesiones de una misma visita, solo cuando se graba una reproducción (consulta la [Política de privacidad](/es/privacy-policy)). Se conserva hasta que cierres la pestaña.

Las versiones anteriores del sitio también guardaban `contrast` y `preferred-locale` en el almacenamiento local. En tu próxima visita, sus valores pasan a las cookies anteriores y las entradas antiguas se eliminan.

## Gestión de cookies

La cookie de Turnstile es esencial para la protección contra bots y no se puede desactivar sin afectar al funcionamiento del formulario de contacto.

Puedes eliminar en cualquier momento las cookies de preferencias y las entradas de almacenamiento anteriores desde la configuración de datos de sitios de tu navegador. El sitio volverá entonces al idioma de tu navegador y a la configuración de visualización predeterminada.

## Más información

Cookies de Cloudflare: https://www.cloudflare.com/cookies/  
Política de privacidad de Cloudflare: https://www.cloudflare.com/privacypolicy/  
Seguridad de Formspree: https://formspree.io/security/  
Privacidad de Cal.com: https://cal.com/privacy

_Última actualización: 8 de diciembre de 2026_
