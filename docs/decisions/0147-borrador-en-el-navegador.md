# 0147 — El borrador se guarda en el navegador

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Decidido por:** Ronald Cadiz
- **Referencias:** `odd/tasks/crear-factura-31-32.md` (S12, L2 decisión 11); tarea de Notion "T1 Register decisions as ADRs" (historia "Crear factura 31/32 con líneas, ITBIS y totales"); [0146](0146-borrador-autoguardado.md)

## Contexto

Con el borrador autoguardado (ADR 0146), había que decidir dónde se guarda.

## Opciones consideradas

1. **En el navegador (localStorage)** — a favor: instantáneo, funciona sin conexión, sin endpoints ni tablas nuevas / en contra: solo existe en ese navegador.
2. **En la API (mock, y una tabla en la Fase 3)** — a favor: sigue al usuario en cualquier equipo / en contra: una llamada de red por autoguardado, con espera y errores, y la historia crece con un endpoint y un modelo.

## Decisión

El borrador se guarda en `localStorage`, con una clave por usuario.

## Por qué

En palabras de Ronald: "Porque no es tan importante como para saturar la base de datos."

## Consecuencias

- Privacidad: `localStorage` no se borra al cerrar sesión. Para que en una computadora compartida nadie vea el borrador de otro, la clave lleva el id del usuario y el cierre de sesión borra el borrador.
- El borrador guarda el id del cliente (se vuelve a cargar al recuperar) y los valores de las líneas tal como se escribieron (el ADR 0048 copia el servicio en la línea).
