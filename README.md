# KOTOBA — Configuración inicial de moderación

Borrador para la primera etapa de moderación automática de comentarios en cuentas públicas.

## Archivos
- `categories.json`: categorías para el panel de moderación.
- `report-rules.json`: reglas iniciales, severidad, coincidencias y acción sugerida.

## Comportamiento previsto
- **Baja:** guardar una detección para revisión.
- **Media:** crear un reporte de moderación.
- **Alta:** crear un reporte prioritario para el equipo administrador.
- No borrar comentarios, suspender cuentas ni eliminar cuentas automáticamente.
- Toda sanción requiere revisión administrativa y el usuario debe poder apelar.

## Alcance inicial
Solo comentarios en cuentas públicas. No incluye mensajes privados ni publicaciones completas.

## Importante: todavía no está conectado
Subir estos JSON a GitHub **no activa** el detector. Hace falta código que lea las reglas, normalice el texto, evalúe coincidencias/patrones, cree reportes en el backend y los muestre en el panel de administración.

`same_link_repeated` y `repeated_reports_against_same_user` son patrones, no búsquedas de palabras; requieren lógica adicional en backend.

## Revisión antes de producción
Una frase puede aparecer citada, en broma o en una conversación legítima. Una coincidencia es una señal para revisar el contexto, no una prueba de infracción. Las reglas deberían poder editarse y desactivarse desde el panel.

No agregues contraseñas, datos personales ni secretos a estos archivos.
