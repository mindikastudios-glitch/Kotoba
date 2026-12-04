# KOTOBA — Feed v2 test

Esta carpeta es un espacio experimental aislado dentro del repositorio.

## Archivos
- `feed-ranker.js`: módulo de ranking cliente. Solo ordena publicaciones ya cargadas e hidratadas.
- `index-test.html`: página mínima de prueba con datos ficticios; no sustituye el `index.html` principal.

## Límites de esta etapa
- No realiza consultas ni escrituras en Supabase.
- No modifica tablas, políticas, funciones ni Storage.
- No modifica el `index.html` de producción.
- No despliega ni publica cambios.
- El ranking se aplica solo al conjunto de publicaciones que la aplicación le entregue.

## Fórmula provisional
- 40 puntos: actualidad (decaimiento con semivida de 24 horas).
- 30 puntos: relación (autor seguido).
- 20 puntos: interacciones (likes y respuestas, con topes).
- 10 puntos: descubrimiento (menos publicaciones del mismo autor dentro del lote actual).

Se limita a dos publicaciones consecutivas por autor cuando hay alternativas. No elimina publicaciones. Los empates se resuelven cronológicamente y los IDs duplicados se descartan.

**Nota:** el componente de descubrimiento cuenta publicaciones por autor dentro del lote cargado, no todo el historial de KOTOBA. No debe interpretarse como una medida global de novedad.

## Siguiente paso
Para integrar la prueba con la interfaz real, se necesita una copia reciente del `index.html` proporcionada por el usuario. Esa copia se colocará aquí como `index-test.html` y se adaptará sin sobrescribir el archivo original.
