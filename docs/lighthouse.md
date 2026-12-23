# Mediciones de Lighthouse

Meta: ADR [0218](decisions/0218-meta-de-lighthouse.md) y [0230](decisions/0230-meta-de-lighthouse-ajustada.md). Cada nota es la mediana de cinco pasadas, desde el mismo equipo y con la cuenta demo.

## 2026-12-23 — antes de publicar

Rendimiento en la vista previa del PR #11 (`47c8a1f`) y en la versión publicada ese día:

| Pantalla | Vista previa, móvil | Vista previa, escritorio | Publicada, móvil | Publicada, escritorio |
|---|---|---|---|---|
| Login | 94 | 100 | 94 | sin medir |
| Facturas | 63 | 93 | 63 | 93 |
| Nueva factura | 75 | 99 | 75 | 92 |

- Accesibilidad y buenas prácticas: 100 en todo lo medido.
- SEO: solo cuenta en la versión publicada, porque Vercel impide que los buscadores indexen las vistas previas. La publicada daba 91, solo por la falta de descripción, que este PR añade.
- Se descartaron las pasadas con el equipo lento (`benchmarkIndex` del informe, que mide el equipo y no la página, por debajo de 1.400), sin mirar su nota.
