export function pad2(n: number) {
  return String(n).padStart(2, '0')
}

export function getCurrentMonthYMD() {
  const d = new Date()
  const y = d.getFullYear()
  const m = pad2(d.getMonth() + 1)
  return `${y}-${m}`
}

export function todayYMD() {
  const d = new Date()
  const y = d.getFullYear()
  const m = pad2(d.getMonth() + 1)
  const day = pad2(d.getDate())
  return `${y}-${m}-${day}`
}

export function formatMonthLabel(month: string) {
  // month: "YYYY-MM"
  const [y, m] = month.split('-')
  return `${y} 年 ${Number(m)} 月`
}

export function formatMonthDayLabel(ymd: string) {
  // ymd: "YYYY-MM-DD"
  const parts = ymd.split('-')
  if (parts.length !== 3) return ymd
  const m = Number(parts[1])
  const d = Number(parts[2])
  return `${m}/${d}`
}

