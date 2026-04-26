import Decimal from 'decimal.js'

export function parseAmount(value: string) {
  try {
    const amount = new Decimal(value)
    if (!amount.isFinite() || amount.lte(0)) {
      throw new Error('Amount must be greater than zero.')
    }
    return amount
  } catch {
    throw new Error('Enter a valid decimal amount.')
  }
}

export function formatAmount(value: Decimal.Value, fractionDigits = 2) {
  const amount = new Decimal(value)
  return amount.toFixed(fractionDigits).replace(/\.?0+$/, '')
}

export function formatAmountLabel(value: Decimal.Value, symbol: string, fractionDigits = 2) {
  return `${formatAmount(value, fractionDigits)} ${symbol.toUpperCase()}`
}
