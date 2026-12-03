/** Adds up a list of prices in cents. */
export function total(prices: number[]): number {
  let sum = 0;
  for (const price of prices) {
    sum += price;
  }
  return sum;
}

/** Formats cents as dollars: 1250 becomes "$12.50". */
export function dollars(cents: number): string {
  return "$" + (cents / 100).toFixed(2);
}
