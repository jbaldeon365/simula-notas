import { describe, expect, it } from 'vitest'

// Test de humo (H0): confirma que Vitest descubre y ejecuta pruebas, para que el CI no falle sin tests.
// Se elimina en H1.1, cuando llegue el primer test real del núcleo.
describe('humo', () => {
  it('Vitest ejecuta pruebas', () => {
    expect(1 + 1).toBe(2)
  })
})
