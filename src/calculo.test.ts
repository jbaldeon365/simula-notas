import { describe, expect, it } from 'vitest'
import { type Nodo, type Reglas, promedio, redondearMedio, validarPesos } from './calculo.ts'

const hoja = (id: string, nombre: string, peso: number, nota?: number): Nodo => ({ id, nombre, peso, nota })

// Árbol de la captura de InfoSIL: Evaluación Permanente 70% (Eval 1 40%, Eval 2 60%) y Final 30%.
function arbolInfosil(notaFinal?: number, redondearEP = true): Nodo[] {
  return [
    {
      id: 'ep',
      nombre: 'Evaluación Permanente',
      peso: 70,
      redondear: redondearEP,
      hijos: [
        {
          id: 'pe',
          nombre: 'Promedio de Evaluaciones',
          peso: 100,
          hijos: [hoja('e1', 'Evaluación 1', 40, 18), hoja('e2', 'Evaluación 2', 60, 19)],
        },
      ],
    },
    hoja('fin', 'Evaluación Final', 30, notaFinal),
  ]
}

const reglasEnteras: Reglas = { notaMinima: 13, redondeoFinal: true }
const reglasDecimales: Reglas = { notaMinima: 13, redondeoFinal: false }

describe('redondearMedio', () => {
  it('12.5 sube a 13', () => {
    expect(redondearMedio(12.5)).toBe(13)
  })

  it('12.4 baja a 12', () => {
    expect(redondearMedio(12.4)).toBe(12)
  })
})

describe('promedio', () => {
  it('caso InfoSIL: el grupo 18.6 pasa a 19 y el final 18.7 pasa a 19', () => {
    expect(promedio(arbolInfosil(18), reglasEnteras)).toBe(19)
  })

  it('el grupo se redondea antes de promediar (0.7 x 19 + 0.3 x 18 = 18.7)', () => {
    expect(promedio(arbolInfosil(18), reglasDecimales)).toBe(18.7)
  })

  it('sin ningún redondeo usa decimales (0.7 x 18.6 + 0.3 x 18 = 18.42)', () => {
    expect(promedio(arbolInfosil(18, false), reglasDecimales)).toBe(18.42)
  })

  it('lanza error si falta una nota', () => {
    expect(() => promedio(arbolInfosil(), reglasEnteras)).toThrow('Falta la nota de "Evaluación Final"')
  })
})

describe('validarPesos', () => {
  it('sin errores cuando cada grupo suma 100%', () => {
    expect(validarPesos(arbolInfosil(18))).toEqual([])
  })

  it('reporta el grupo cuyos pesos no suman 100%', () => {
    const arbol: Nodo[] = [
      {
        id: 'ep',
        nombre: 'Evaluación Permanente',
        peso: 70,
        hijos: [hoja('e1', 'Evaluación 1', 40, 18), hoja('e2', 'Evaluación 2', 50, 19)],
      },
      hoja('fin', 'Evaluación Final', 30, 18),
    ]
    expect(validarPesos(arbol)).toEqual(['"Evaluación Permanente": los pesos suman 90% y deben sumar 100%'])
  })
})
