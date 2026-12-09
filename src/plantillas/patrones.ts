// Patrones de curso: estructuras de evaluación ya armadas para crear un curso rápido.
// Son solo datos (el mismo formato Nodo que usa el cálculo): agregar un patrón no toca la lógica.
import type { Nodo, Reglas } from '../calculo.ts'

export type Patron = {
  id: string
  nombre: string
  reglas: Reglas
  arbol: Nodo[] // sin notas: todo queda pendiente
}

// Valores del único caso verificado de InfoSIL; el alumno los puede cambiar después.
const reglasInfosil: Reglas = { notaMinima: 13, redondeoFinal: true }

export const patrones: Patron[] = [
  {
    id: 'infosil-ep-final',
    nombre: 'InfoSIL: Evaluación Permanente 70% + Final 30%',
    reglas: reglasInfosil,
    arbol: [
      {
        id: 'ep',
        nombre: 'Evaluación Permanente',
        peso: 70,
        redondear: true,
        hijos: [
          {
            id: 'pe',
            nombre: 'Promedio de Evaluaciones',
            peso: 100,
            hijos: [
              { id: 'e1', nombre: 'Evaluación 1', peso: 40 },
              { id: 'e2', nombre: 'Evaluación 2', peso: 60 },
            ],
          },
        ],
      },
      { id: 'fin', nombre: 'Evaluación Final', peso: 30 },
    ],
  },
  {
    id: 'vacio',
    nombre: 'Vacío (lo armo yo)',
    reglas: reglasInfosil,
    arbol: [],
  },
]

const copiar = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T

// Crea un curso nuevo a partir de un patrón. Devuelve copias: editarlas no cambia el patrón.
export function crearDesdePatron(id: string): { reglas: Reglas; arbol: Nodo[] } {
  const patron = patrones.find((p) => p.id === id)
  if (!patron) throw new Error(`No existe el patrón "${id}"`)
  return { reglas: copiar(patron.reglas), arbol: copiar(patron.arbol) }
}
