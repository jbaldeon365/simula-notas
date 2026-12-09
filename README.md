# simula-notas

Calculadora de notas para estudiantes. Registra tus evaluaciones y sus pesos, simula las notas que te faltan y descubre **cuánto necesitas para aprobar**, o si conviene retirar el curso.

> Proyecto en construcción. Todavía no hay versión publicada.

## Idea

- **Registro rápido:** pega la tabla de notas de tu plataforma, sube una captura o arma el curso con patrones.
- **Tres estados por nota:** pendiente, simulada y oficial (bloqueada).
- **Dos promedios:** *actual* (solo notas oficiales) y *simulado* (oficiales + simuladas).
- **Sin cuenta y sin servidor:** tus datos se guardan en tu dispositivo. Puedes exportar un respaldo o compartir solo el esquema (sin notas).
- **Para cualquier universidad:** escala, nota mínima, redondeo y fecha de retiro son configurables. La USIL será el primer perfil de ejemplo.

> Los resultados son una **orientación**, no una decisión oficial. Consulta siempre el reglamento de tu universidad.

## Stack

React + Vite + TypeScript, Zustand, Dexie (IndexedDB), PWA. Pruebas con Vitest y Playwright.

## Desarrollo

```bash
npm install
npm run dev        # servidor de desarrollo
npm test           # pruebas
npm run build      # compilar
```

## Estructura

```
src/
  core/        lógica pura de cálculo y reglas (sin React ni almacenamiento)
  storage/     acceso a datos detrás de una interfaz
  ui/          pantallas y componentes
  i18n/        textos de la interfaz
  plantillas/  patrones de cursos y perfiles de universidad
tests/fixtures/  muestras reales (anonimizadas) de tablas para probar el lector
```

## Licencia

[AGPL-3.0](LICENSE). Si ofreces este software como servicio web, debes publicar tus cambios.
