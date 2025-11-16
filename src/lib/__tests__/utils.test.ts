import { calculateTotal } from '../utils'

describe('utils.calculateTotal', () => {
  it('calculates total as quantity * unitPrice', () => {
    const total = calculateTotal(3, 4.5)
    expect(total).toBeCloseTo(13.5)
  })
})
