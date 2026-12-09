import { describe, expect, it } from 'vitest'
import { type Nodo, validarPesos, veredicto } from '../calculo.ts'
import { crearDesdePatron, patrones } from './patrones.ts'

const hojas = (nodos: Nodo[]): Nodo[] => nodos.flatMap((n) => (n.hijos?.length ? hojas(n.hijos) : [n]))

describe('patrones', () => {
  it('los ids de los patrones no se repiten', () => {
    const ids = patrones.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('los patrones con evaluaciones suman 100% en cada grupo', () => {
    const conEvaluaciones = patrones.filter((p) => p.arbol.length > 0)
    expect(conEvaluaciones.length).toBeGreaterThan(0)
    for (const p of conEvaluaciones) {
      expect(validarPesos(p.arbol)).toEqual([])
    }
  })

  it('ningún patrón trae notas: todo queda pendiente', () => {
    for (const p of patrones) {
      expect(hojas(p.arbol).filter((h) => h.nota !== undefined)).toEqual([])
    }
  })

  it('el patrón InfoSIL sin notas es posible: de 0 a 20', () => {
    const curso = crearDesdePatron('infosil-ep-final')
    expect(veredicto(curso.arbol, curso.reglas, 20)).toEqual({ estado: 'posible', minimo: 0, maximo: 20 })
  })

  it('el patrón vacío no trae evaluaciones y usa las reglas por defecto', () => {
    const curso = crearDesdePatron('vacio')
    expect(curso.arbol).toEqual([])
    expect(curso.reglas).toEqual({ notaMinima: 13, redondeoFinal: true })
  })

  it('un patrón que no existe lanza error', () => {
    expect(() => crearDesdePatron('nope')).toThrow('No existe el patrón "nope"')
  })

  it('crearDesdePatron devuelve una copia: editarla no cambia el patrón', () => {
    const a = crearDesdePatron('infosil-ep-final')
    hojas(a.arbol)[0].nota = 15
    a.reglas.notaMinima = 10
    const b = crearDesdePatron('infosil-ep-final')
    expect(hojas(b.arbol)[0].nota).toBeUndefined()
    expect(b.reglas.notaMinima).toBe(13)
  })
})
