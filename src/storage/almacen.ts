// Guardado local de los cursos: una sola clave de localStorage con número de versión.
import type { Nodo, Reglas } from '../calculo.ts'

export type Curso = { id: string; nombre: string; reglas: Reglas; arbol: Nodo[] }
export type Datos = { version: number; cursos: Curso[] }

// Lo mínimo de localStorage que usamos; en los tests se pasa uno falso.
export type Almacen = {
  getItem(clave: string): string | null
  setItem(clave: string, valor: string): void
}

export const CLAVE = 'simula-notas'
export const CLAVE_DANADO = 'simula-notas.danado'
export const VERSION = 1

const vacio = (): Datos => ({ version: VERSION, cursos: [] })

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null

function esCurso(x: unknown): x is Curso {
  return esObjeto(x) && typeof x.id === 'string' && typeof x.nombre === 'string' && esObjeto(x.reglas) && Array.isArray(x.arbol)
}

// Convierte lo leído a la versión actual. Hoy solo existe la versión 1.
// Cuando cambie el formato: sube VERSION y agrega aquí un paso por cada versión vieja.
function migrar(crudo: unknown): Datos {
  if (!esObjeto(crudo)) throw new Error('Los datos guardados no tienen el formato esperado')
  if (crudo.version !== VERSION) throw new Error(`Versión de datos no soportada: ${String(crudo.version)}`)
  if (!Array.isArray(crudo.cursos) || !crudo.cursos.every(esCurso)) {
    throw new Error('Los cursos guardados no tienen el formato esperado')
  }
  return { version: VERSION, cursos: crudo.cursos }
}

// Lee los cursos. Si lo guardado no sirve, deja una copia intacta aparte y empieza vacío,
// para no pisar datos que quizá se puedan recuperar.
export function cargar(almacen: Almacen): Datos {
  const texto = almacen.getItem(CLAVE)
  if (texto === null) return vacio()
  try {
    return migrar(JSON.parse(texto))
  } catch {
    almacen.setItem(CLAVE_DANADO, texto)
    return vacio()
  }
}

// Puede lanzar error si el navegador no deja guardar (sin espacio, modo privado): la pantalla debe avisarlo.
export function guardar(almacen: Almacen, datos: Datos): void {
  almacen.setItem(CLAVE, JSON.stringify(datos))
}
