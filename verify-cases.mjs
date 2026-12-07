import assert from "node:assert/strict"

function percentOfMinorUnits(baseUnits, ratePercent) {
  return Math.round((baseUnits * ratePercent) / 100)
}

function allocateLargestRemainder(totalUnits, weights) {
  const totalWeight = weights.reduce((sum, w) => sum + w, 0)
  const effective = totalWeight > 0 ? weights : weights.map(() => 1)
  const effectiveSum = effective.reduce((sum, w) => sum + w, 0)
  const raw = effective.map((w) => (totalUnits * w) / effectiveSum)
  const alloc = raw.map((v) => Math.floor(v))
  const remainder = totalUnits - alloc.reduce((sum, v) => sum + v, 0)

  raw
    .map((v, index) => ({ frac: v - Math.floor(v), index }))
    .sort((a, b) => b.frac - a.frac || a.index - b.index)
    .slice(0, remainder)
    .forEach(({ index }) => {
      alloc[index] += 1
    })

  return alloc
}

function calculateBill({
  subtotal,
  taxRate = 0,
  taxDirect,
  discount = 0,
  serviceCharge = 0,
  tipRate,
  basis = "subtotal",
  people = 1,
}) {
  const tax = taxDirect !== undefined ? taxDirect : percentOfMinorUnits(subtotal, taxRate)
  const tipBase = basis === "after-tax" ? subtotal + discount + tax : subtotal + discount
  const tip = percentOfMinorUnits(tipBase, tipRate)
  const total = subtotal + tax + serviceCharge + tip
  const shares = allocateLargestRemainder(total, Array.from({ length: people }, () => 1))
  return { tax, tip, total, shares }
}

// 1. Pre-tax tip: $100, 8% tax, 20% tip -> $20 tip, $128 total
const preTax = calculateBill({ subtotal: 10000, taxRate: 8, tipRate: 20, basis: "subtotal" })
assert.equal(preTax.tax, 800)
assert.equal(preTax.tip, 2000)
assert.equal(preTax.total, 12800)

// 2. After-tax tip: $100, 8% tax, 20% tip -> $21.60 tip, $129.60 total
const afterTax = calculateBill({ subtotal: 10000, taxRate: 8, tipRate: 20, basis: "after-tax" })
assert.equal(afterTax.tip, 2160)
assert.equal(afterTax.total, 12960)

// 3. Service charge separation: $100 + $5 fee, 20% tip -> $125 total
const withFee = calculateBill({ subtotal: 10000, serviceCharge: 500, tipRate: 20 })
assert.equal(withFee.tip, 2000)
assert.equal(withFee.total, 12500)

// 4. Three-person equal split: $100 / 3 -> $33.34, $33.33, $33.33
const equal3 = allocateLargestRemainder(10000, [1, 1, 1])
assert.deepEqual(equal3, [3334, 3333, 3333])
assert.equal(equal3.reduce((a, b) => a + b, 0), 10000)

// 5. Coupon / pre-discount tip: $80 subtotal + $20 discount + $6.60 tax + 20% pre-tax tip -> $20 tip, $106.60 total
const coupon = calculateBill({ subtotal: 8000, discount: 2000, taxDirect: 660, tipRate: 20 })
assert.equal(coupon.tip, 2000)
assert.equal(coupon.total, 10660)

// 6. Zero-decimal currency (JPY): ¥5,000 + 10% tip / 3 -> ¥1,834, ¥1,833, ¥1,833
const jpy = calculateBill({ subtotal: 5000, tipRate: 10, people: 3 })
assert.equal(jpy.tip, 500)
assert.equal(jpy.total, 5500)
assert.deepEqual(jpy.shares, [1834, 1833, 1833])

// 7. Uneven split benchmark ($145.80): $24/$52/$19 personal + $15 shared + $8.80 tax + $5 fee + $22 tip
const shared = allocateLargestRemainder(1500, [1, 1, 1])
const subtotals = [2400 + shared[0], 5200 + shared[1], 1900 + shared[2]]
assert.deepEqual(subtotals, [2900, 5700, 2400])
const taxes = allocateLargestRemainder(880, subtotals)
const fees = allocateLargestRemainder(500, subtotals)
const tips = allocateLargestRemainder(2200, subtotals)
const personTotals = subtotals.map((s, i) => s + taxes[i] + fees[i] + tips[i])
assert.deepEqual(taxes, [232, 456, 192])
assert.deepEqual(fees, [132, 259, 109])
assert.deepEqual(tips, [580, 1140, 480])
assert.deepEqual(personTotals, [3844, 7555, 3181])
assert.equal(personTotals.reduce((a, b) => a + b, 0), 14580)

console.log("All 7 TipCalculator.tools verification benchmarks passed.")
