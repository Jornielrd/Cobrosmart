import { describe, it, expect } from 'vitest'
import { formatCurrency, formatDate, cn } from '@/lib/utils'

describe('formatCurrency', () => {
  it('formatea correctamente pesos dominicanos', () => {
    const result = formatCurrency(1500.5)
    expect(result).toContain('1')
    expect(result).toContain('500')
    expect(result).toContain('50')
  })

  it('maneja valores de cero', () => {
    const result = formatCurrency(0)
    expect(result).toContain('0')
  })

  it('maneja valores negativos', () => {
    const result = formatCurrency(-500)
    expect(result).toContain('500')
  })
})

describe('formatDate', () => {
  it('formatea una fecha correctamente', () => {
    const result = formatDate('2026-04-28')
    expect(result).toContain('2026')
  })

  it('acepta objetos Date', () => {
    const result = formatDate(new Date(2026, 3, 28))
    expect(result).toContain('2026')
  })
})

describe('cn', () => {
  it('combina clases correctamente', () => {
    const result = cn('px-4', 'py-2', 'text-sm')
    expect(result).toBe('px-4 py-2 text-sm')
  })

  it('resuelve conflictos de tailwind', () => {
    const result = cn('px-4', 'px-2')
    expect(result).toBe('px-2')
  })

  it('maneja valores condicionales', () => {
    const result = cn('base', false && 'hidden', true && 'visible')
    expect(result).toBe('base visible')
  })
})
