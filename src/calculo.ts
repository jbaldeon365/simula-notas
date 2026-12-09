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
