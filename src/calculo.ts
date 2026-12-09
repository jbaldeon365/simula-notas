// Núcleo de cálculo de notas: lógica pura, sin React ni almacenamiento.
// Los pesos son porcentajes (0-100).

export type Nodo = {
  id: string
  nombre: string
  peso: number
  nota?: number // solo hojas; sin valor = pendiente
  hijos?: Nodo[] // solo grupos
  redondear?: boolean // grupos: redondea a entero antes de entrar al promedio
}

export type Reglas = {
  notaMinima: number
  redondeoFinal: boolean // true: promedio final entero; false: 2 decimales
}

// asegurado: aprueba aunque saque 0 en lo pendiente; imposible: no aprueba ni con la nota máxima.
export type Estado = 'asegurado' | 'posible' | 'imposible'

const EPS = 1e-9

// Redondeo "medio arriba" (12.5 -> 13). EPS absorbe el error de coma flotante.
export function redondearMedio(n: number): number {
  return Math.floor(n + 0.5 + EPS)
}

const dosDecimales = (n: number) => Math.round((n + EPS) * 100) / 100

function valorNodo(nodo: Nodo): number {
  if (!nodo.hijos || nodo.hijos.length === 0) {
    if (nodo.nota === undefined) throw new Error(`Falta la nota de "${nodo.nombre}"`)
    return nodo.nota
  }
  const suma = nodo.hijos.reduce((acc, h) => acc + (valorNodo(h) * h.peso) / 100, 0)
  return nodo.redondear ? redondearMedio(suma) : dosDecimales(suma)
}

// Promedio final del curso. Lanza error si queda alguna nota pendiente.
export function promedio(raiz: Nodo[], reglas: Reglas): number {
  const suma = raiz.reduce((acc, n) => acc + (valorNodo(n) * n.peso) / 100, 0)
  return reglas.redondeoFinal ? redondearMedio(suma) : dosDecimales(suma)
}

// Devuelve un mensaje por cada grupo cuyos pesos no suman 100%.
export function validarPesos(raiz: Nodo[]): string[] {
  const errores: string[] = []
  const revisar = (nodos: Nodo[], donde: string) => {
    const total = nodos.reduce((acc, n) => acc + n.peso, 0)
    if (Math.abs(total - 100) > 0.01) {
      errores.push(`${donde}: los pesos suman ${dosDecimales(total)}% y deben sumar 100%`)
    }
    for (const n of nodos) {
      if (n.hijos?.length) revisar(n.hijos, `"${n.nombre}"`)
    }
  }
  revisar(raiz, 'Curso')
  return errores
}

function existeHoja(nodos: Nodo[], id: string): boolean {
  return nodos.some((n) => (n.hijos?.length ? existeHoja(n.hijos, id) : n.id === id))
}

// Copia del árbol con la nota de la hoja `id` fijada en `nota`.
function conNota(nodos: Nodo[], id: string, nota: number): Nodo[] {
  return nodos.map((n) => {
    if (n.id === id) return { ...n, nota }
    return n.hijos ? { ...n, hijos: conNota(n.hijos, id, nota) } : n
  })
}

// Copia del árbol con todas las hojas pendientes fijadas en `valor`.
function rellenarPendientes(nodos: Nodo[], valor: number): Nodo[] {
  return nodos.map((n) => {
    if (n.hijos?.length) return { ...n, hijos: rellenarPendientes(n.hijos, valor) }
    return n.nota === undefined ? { ...n, nota: valor } : n
  })
}

// Nota mínima (en pasos de 0.01) que necesitas en la hoja `id` para llegar a `meta`.
// Devuelve 0 si ya llegas sin esa nota y null si ni con `notaMaxima` llegas.
// Las demás hojas deben tener nota; si no, lanza error.
export function notaNecesaria(raiz: Nodo[], id: string, meta: number, reglas: Reglas, notaMaxima: number): number | null {
  if (!existeHoja(raiz, id)) throw new Error(`No existe la evaluación "${id}"`)
  for (let i = 0; i <= notaMaxima * 100; i++) {
    const nota = i / 100
    if (promedio(conNota(raiz, id, nota), reglas) >= meta) return nota
  }
  return null
}

// Resultado posible del curso: promedio con 0 en lo pendiente (mínimo) y con la nota máxima (máximo).
export function veredicto(raiz: Nodo[], reglas: Reglas, notaMaxima: number): { estado: Estado; minimo: number; maximo: number } {
  const minimo = promedio(rellenarPendientes(raiz, 0), reglas)
  const maximo = promedio(rellenarPendientes(raiz, notaMaxima), reglas)
  let estado: Estado = 'posible'
  if (minimo >= reglas.notaMinima) estado = 'asegurado'
  else if (maximo < reglas.notaMinima) estado = 'imposible'
  return { estado, minimo, maximo }
}
