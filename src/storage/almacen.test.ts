import { describe, expect, it } from 'vitest'
import { crearDesdePatron } from '../plantillas/patrones.ts'
import { CLAVE, CLAVE_DANADO, type Curso, VERSION, cargar, guardar } from './almacen.ts'

function almacenFalso(inicial: Record<string, string> = {}) {
  const datos = new Map(Object.entries(inicial))
  return {
    getItem: (clave: string) => datos.get(clave) ?? null,
    setItem: (clave: string, valor: string) => {
      datos.set(clave, valor)
    },
  }
}

function cursoDePrueba(): Curso {
  return { id: 'c1', nombre: 'Curso de prueba', ...crearDesdePatron('infosil-ep-final') }
}

describe('almacen', () => {
  it('sin nada guardado devuelve datos vacíos de la versión actual', () => {
    expect(cargar(almacenFalso())).toEqual({ version: VERSION, cursos: [] })
  })

  it('lo que se guarda se vuelve a leer igual', () => {
    const almacen = almacenFalso()
    const datos = { version: VERSION, cursos: [cursoDePrueba()] }
    guardar(almacen, datos)
    expect(cargar(almacen)).toEqual(datos)
  })

  it('guarda todo en una sola clave con la versión', () => {
    const almacen = almacenFalso()
    guardar(almacen, { version: VERSION, cursos: [] })
    expect(JSON.parse(almacen.getItem(CLAVE) ?? '')).toEqual({ version: 1, cursos: [] })
  })

  it('un JSON dañado empieza vacío y deja una copia intacta', () => {
    const texto = '{esto no es json'
    const almacen = almacenFalso({ [CLAVE]: texto })
    expect(cargar(almacen)).toEqual({ version: VERSION, cursos: [] })
    expect(almacen.getItem(CLAVE_DANADO)).toBe(texto)
  })

  it('una versión futura empieza vacío y deja una copia intacta', () => {
    const texto = JSON.stringify({ version: 99, cursos: [] })
    const almacen = almacenFalso({ [CLAVE]: texto })
    expect(cargar(almacen)).toEqual({ version: VERSION, cursos: [] })
    expect(almacen.getItem(CLAVE_DANADO)).toBe(texto)
  })

  it('si cursos no es una lista empieza vacío y deja una copia intacta', () => {
    const texto = JSON.stringify({ version: VERSION, cursos: 'nada' })
    const almacen = almacenFalso({ [CLAVE]: texto })
    expect(cargar(almacen)).toEqual({ version: VERSION, cursos: [] })
    expect(almacen.getItem(CLAVE_DANADO)).toBe(texto)
  })

  it('un curso sin árbol de evaluaciones se rechaza y deja una copia intacta', () => {
    const texto = JSON.stringify({
      version: VERSION,
      cursos: [{ id: 'c1', nombre: 'Sin árbol', reglas: { notaMinima: 13, redondeoFinal: true } }],
    })
    const almacen = almacenFalso({ [CLAVE]: texto })
    expect(cargar(almacen)).toEqual({ version: VERSION, cursos: [] })
    expect(almacen.getItem(CLAVE_DANADO)).toBe(texto)
  })
})
