import { describe, expect, it } from 'vitest'
import { type Nodo, type Reglas, notaNecesaria, promedio, redondearMedio, validarPesos, veredicto } from './calculo.ts'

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

describe('notaNecesaria', () => {
  it('para llegar a 18 se necesita 14 en el final', () => {
    expect(notaNecesaria(arbolInfosil(), 'fin', 18, reglasEnteras, 20)).toBe(14)
  })

  it('para llegar a 15 se necesita 4 en el final', () => {
    expect(notaNecesaria(arbolInfosil(), 'fin', 15, reglasEnteras, 20)).toBe(4)
  })

  it('devuelve 0 si ya se llega a la meta sin nota en el final', () => {
    expect(notaNecesaria(arbolInfosil(), 'fin', 11, reglasEnteras, 20)).toBe(0)
  })

  it('devuelve null si ni con la nota máxima se llega a la meta', () => {
    expect(notaNecesaria(arbolInfosil(), 'fin', 20, reglasEnteras, 20)).toBeNull()
  })

  it('lanza error si la evaluación no existe', () => {
    expect(() => notaNecesaria(arbolInfosil(), 'xx', 15, reglasEnteras, 20)).toThrow('No existe la evaluación "xx"')
  })
})

describe('veredicto', () => {
  it('asegurado: aprueba aunque saque 0 en el final (13.3 se redondea a 13)', () => {
    expect(veredicto(arbolInfosil(), reglasEnteras, 20)).toEqual({ estado: 'asegurado', minimo: 13, maximo: 19 })
  })

  it('posible: depende de lo que saque en el final', () => {
    expect(veredicto(arbolInfosil(), { ...reglasEnteras, notaMinima: 15 }, 20)).toEqual({ estado: 'posible', minimo: 13, maximo: 19 })
  })

  it('imposible: ni con 20 en el final alcanza la nota mínima', () => {
    expect(veredicto(arbolInfosil(), { ...reglasEnteras, notaMinima: 20 }, 20)).toEqual({ estado: 'imposible', minimo: 13, maximo: 19 })
  })

  it('con todo definido el mínimo y el máximo coinciden', () => {
    expect(veredicto(arbolInfosil(18), reglasEnteras, 20)).toEqual({ estado: 'asegurado', minimo: 19, maximo: 19 })
  })
})
