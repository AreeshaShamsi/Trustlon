export function isPriceWithinGuardrails(pricePaise: number, minimumPaise: number, maximumPaise: number) { return pricePaise >= minimumPaise && pricePaise <= maximumPaise; }
export function isValidMoq(quantity: number, minimumQuantity: number) { return Number.isInteger(quantity) && quantity >= minimumQuantity; }
