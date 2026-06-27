# NOTES

> Documentación de las correcciones realizadas y decisiones tomadas durante el desarrollo del challenge.

---

# Bugs encontrados (backend)

## 1. Listado de presupuestos

**Problema**

Los presupuestos recién creados no aparecían en el listado.

**Causa**

La consulta filtraba los presupuestos con estado `Borrador`, que es justamente el estado inicial al crear un presupuesto.

**Solución**

Se eliminó ese filtro para que los presupuestos creados puedan visualizarse correctamente desde el listado.

---

## 2. Validación de cantidades

**Problema**

La API aceptaba presupuestos con cantidades iguales o menores a cero.

**Causa**

No existía una validación de negocio antes de guardar el presupuesto.

**Solución**

Se agregó una validación que rechaza cantidades inválidas y devuelve un error al cliente.

---

## 3. Numeración de presupuestos

**Problema**

La numeración se obtenía utilizando la cantidad de registros existentes (`Count()`), lo que podía provocar reutilización de números luego de eliminar registros.

**Causa**

La cantidad de registros no representa necesariamente el último número asignado.

**Solución**

Se reemplazó el cálculo por `MAX(Numero) + 1`, manteniendo una numeración creciente sobre los registros existentes y siguiendo el mismo criterio utilizado para la numeración de facturas.

---

## 4. Cálculo de IVA

**Problema**

El IVA se calculaba aplicando el 21% sobre el subtotal completo.

**Causa**

No se respetaba la alícuota propia de cada artículo.

**Solución**

Se modificó el cálculo para obtener el subtotal e IVA por línea, aplicando la alícuota correspondiente y redondeando cada línea antes de acumular el total.

---

## 5. Doble facturación

**Problema**

Era posible facturar un presupuesto más de una vez.

**Causa**

No se validaba el estado del presupuesto antes de generar una nueva factura.

**Solución**

Se agregó una validación que impide volver a facturar presupuestos cuyo estado ya es `Facturado`.

---

## 6. Validación de stock

**Problema**

El stock podía comenzar a descontarse sin garantizar previamente que todos los artículos tuvieran stock suficiente.

**Causa**

No existía una validación previa de todos los artículos antes de realizar el descuento.

**Solución**

Se cargan primero todos los artículos involucrados, luego se valida el stock de todos ellos y, únicamente si todas las validaciones son correctas, se realiza el descuento correspondiente.

---

# Decisiones del cliente React

Para el cliente se utilizó **React + TypeScript** con **Vite**.

Se utilizaron las siguientes librerías:

- React Router para la navegación entre pantallas.
- Axios para el consumo de la API REST.
- Tailwind CSS para la construcción de la interfaz.
- react-hot-toast para las notificaciones de éxito.

La estructura del proyecto se organizó separando responsabilidades en carpetas:

- `api` para la configuración del cliente HTTP.
- `services` para encapsular el consumo de la API.
- `components` para componentes reutilizables.
- `pages` para las distintas pantallas.
- `types` para los modelos compartidos.
- `lib` para funciones auxiliares.

Los totales en vivo se calculan en el cliente mediante `lib/totales.ts`, replicando la misma lógica utilizada por el backend (subtotal por línea, descuento antes del IVA, cálculo del IVA por línea y redondeo). De esta manera, la información mostrada al usuario coincide con la fuente de verdad del servidor.

---

# Qué hice y qué dejé afuera

## Implementado

- Corrección de todos los bugs detectados en el backend.
- Todos los tests del backend pasando correctamente.
- Validación manual de los flujos principales utilizando Swagger y verificaciones sobre la base de datos SQLite.
- Cliente React completo con:
  - listado de presupuestos;
  - alta de presupuestos;
  - búsqueda de artículos;
  - cálculo de totales en vivo;
  - facturación desde la grilla;
  - eliminación de presupuestos;
  - validaciones básicas del formulario;
  - manejo de errores provenientes de la API;
  - notificaciones de éxito para las operaciones principales.

## Pendiente

No se implementaron los puntos opcionales (Stretch):

- Duplicar presupuesto.
- Reporte Top N de artículos.
- Tests adicionales del frontend.

Se priorizó completar correctamente todos los requerimientos obligatorios del challenge dentro del tiempo disponible.

---

# Cómo usé IA

Utilicé herramientas de IA (principalmente Claude y ChatGPT) como apoyo durante el desarrollo del challenge.

Las utilicé para:

- discutir alternativas de arquitectura y organización del proyecto;
- acelerar la implementación inicial de algunos componentes del cliente React;
- resolver dudas puntuales sobre React, TypeScript y Entity Framework Core;
- validar ideas y evaluar distintas alternativas antes de implementar una solución.

Todo el código sugerido por la IA fue revisado y probado manualmente antes de incorporarlo.

Las sugerencias se utilizaron como punto de partida y, cuando fue necesario, se adaptaron para respetar las reglas de negocio y los requerimientos del challenge.

---

# Qué haría con más tiempo / qué falta para producción

- Incorporar autenticación y autorización mediante JWT.
- Agregar pruebas unitarias para el frontend.
- Mejorar el manejo global de errores.
- Mejorar la documentación de la API mediante Swagger/OpenAPI.
- Mejorar la interfaz y la experiencia de usuario.
- Incorporar paginación y filtros desde el backend (estado, rango de fechas, cliente, etc.).
- Implementar Soft Delete para los presupuestos, preservando el historial de registros eliminados y mejorando la trazabilidad de las operaciones.
- Implementar las funcionalidades opcionales propuestas en la sección Stretch.