const MINUS_SIGN = '−'

export function signedAmount(amount: number) {
  return amount < 0 ? `${MINUS_SIGN}${-amount}` : `+${amount}`
}
