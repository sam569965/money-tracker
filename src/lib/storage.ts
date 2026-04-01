import type { Transaction } from './types'

const STORAGE_KEY = 'money-tracker:transactions:v1'

export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []

    // 基本結構防呆
    return parsed
      .filter((x) => typeof x === 'object' && x !== null)
      .map((x) => x as Partial<Transaction>)
      .filter((x) => typeof x.id === 'string' && typeof x.type === 'string')
      .map((x) => {
        const base = x as Transaction
        return {
          id: base.id,
          bookId: base.bookId || 'default',
          type: base.type,
          category: String(base.category ?? ''),
          amount: Number(base.amount ?? 0),
          date: String(base.date ?? ''),
          note: base.note ? String(base.note) : undefined,
          createdAt: Number(base.createdAt ?? 0),
        }
      })
      .filter((t) => t.date.length === 10 && Number.isFinite(t.amount))
  } catch {
    return []
  }
}

export function saveTransactions(transactions: Transaction[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
}

