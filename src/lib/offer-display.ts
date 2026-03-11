export type OfferAction = 'buy' | 'sell'

interface CurrencyPair {
  fromCurrency: string
  toCurrency: string
}

export interface OfferDisplayContext extends CurrencyPair {
  rawAction: OfferAction
  displayAction: OfferAction
  tradeCurrency: string
  liquidityCurrency: string
  tradeLimitCurrency: string
}

export function parseOfferAction(value: string): OfferAction {
  return value.toLowerCase().includes('buy') ? 'buy' : 'sell'
}

export function splitCurrencyPair(pair: string): CurrencyPair {
  const [fromCurrency = '', toCurrency = ''] = pair
    .split('/')
    .map((part) => part.trim().toUpperCase())

  return { fromCurrency, toCurrency }
}

export function getOfferDisplayContext(pair: string, rawType: string): OfferDisplayContext {
  const rawAction = parseOfferAction(rawType)
  const { fromCurrency, toCurrency } = splitCurrencyPair(pair)

  const tradeCurrency =
    fromCurrency === 'XAF'
      ? toCurrency
      : toCurrency === 'XAF'
        ? fromCurrency
        : toCurrency || fromCurrency

  return {
    rawAction,
    displayAction: rawAction === 'buy' ? 'sell' : 'buy',
    tradeCurrency,
    liquidityCurrency: fromCurrency,
    tradeLimitCurrency: toCurrency,
    fromCurrency,
    toCurrency,
  }
}

export function relabelAmountCurrency(value: string, currency: string): string {
  if (!value) return 'N/A'

  const normalizedValue = value.trim().replace(/\s+[A-Z]{3}$/, '')
  return currency ? `${normalizedValue} ${currency}` : normalizedValue
}
