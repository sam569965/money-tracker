export function formatTwd(amount: number) {
  const v = Number.isFinite(amount) ? amount : 0
  return new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    maximumFractionDigits: 0,
  }).format(v)
}

