import { useEffect, useMemo, useState } from 'react'
import { loadTransactions, saveTransactions } from '../lib/storage'
import type { Transaction } from '../lib/types'

export type AddTransactionInput = Omit<Transaction, 'id' | 'createdAt'>
export type AddTransactionWithoutBookId = Omit<AddTransactionInput, 'bookId'>

function makeId() {
  // modern browsers
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return (crypto as Crypto).randomUUID()
  }
  return `tx_${Math.random().toString(16).slice(2)}_${Date.now()}`
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions())

  useEffect(() => {
    saveTransactions(transactions)
  }, [transactions])

  const addTransaction = (input: AddTransactionInput) => {
    const tx: Transaction = {
      id: makeId(),
      createdAt: Date.now(),
      bookId: input.bookId,
      type: input.type,
      category: input.category.trim(),
      amount: Number(input.amount),
      date: input.date,
      note: input.note?.trim() ? input.note.trim() : undefined,
    }

    setTransactions((prev) => {
      const next = [tx, ...prev]
      // 排序：日期較新優先；同日用建立時間
      next.sort((a, b) => {
        const d = b.date.localeCompare(a.date)
        if (d !== 0) return d
        return b.createdAt - a.createdAt
      })
      return next
    })
  }

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  const updateTransaction = (id: string, changes: Partial<Omit<Transaction, 'id' | 'createdAt'>>) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              ...changes,
              amount: changes.amount !== undefined ? Number(changes.amount) : t.amount,
              category: changes.category !== undefined ? changes.category.trim() : t.category,
              note:
                changes.note !== undefined
                  ? changes.note.trim()
                    ? changes.note.trim()
                    : undefined
                  : t.note,
            }
          : t,
      ),
    )
  }

  const totalsByType = useMemo(() => {
    let income = 0
    let expense = 0
    for (const t of transactions) {
      if (t.type === 'income') income += t.amount
      else expense += t.amount
    }
    return { income, expense }
  }, [transactions])

  return {
    transactions,
    addTransaction,
    deleteTransaction,
    updateTransaction,
    totalsByType,
  }
}

