import { useEffect, useState } from 'react'
import type { Book } from '../lib/types'

const BOOKS_KEY = 'money-tracker:books:v1'
const CURRENT_BOOK_KEY = 'money-tracker:current-book:v1'

function loadBooks(): Book[] {
  try {
    const raw = localStorage.getItem(BOOKS_KEY)
    if (!raw) {
      return [
        {
          id: 'default',
          name: '主帳本',
          createdAt: Date.now(),
        },
      ]
    }
    const parsed = JSON.parse(raw) as Book[]
    if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('empty')
    return parsed
  } catch {
    return [
      {
        id: 'default',
        name: '主帳本',
        createdAt: Date.now(),
      },
    ]
  }
}

function saveBooks(books: Book[]) {
  localStorage.setItem(BOOKS_KEY, JSON.stringify(books))
}

function loadCurrentBookId(fallbackBooks: Book[]): string {
  const stored = localStorage.getItem(CURRENT_BOOK_KEY)
  if (stored && fallbackBooks.some((b) => b.id === stored)) return stored
  return fallbackBooks[0]?.id ?? 'default'
}

export function useBooks() {
  const [books, setBooks] = useState<Book[]>(() => loadBooks())
  const [currentBookId, setCurrentBookId] = useState<string>(() => loadCurrentBookId(loadBooks()))

  useEffect(() => {
    saveBooks(books)
  }, [books])

  useEffect(() => {
    localStorage.setItem(CURRENT_BOOK_KEY, currentBookId)
  }, [currentBookId])

  const addBook = (name: string) => {
    const trimmed = name.trim()
    if (!trimmed) return
    const id = `book_${Math.random().toString(16).slice(2)}_${Date.now()}`
    const book: Book = { id, name: trimmed, createdAt: Date.now() }
    setBooks((prev) => [...prev, book])
    setCurrentBookId(id)
  }

  const renameBook = (id: string, name: string) => {
    const trimmed = name.trim()
    if (!trimmed) return
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, name: trimmed } : b)))
  }

  const deleteBook = (id: string, hasTransactions: boolean) => {
    if (id === 'default') return
    if (hasTransactions) return
    setBooks((prev) => {
      const next = prev.filter((b) => b.id !== id)
      if (!next.some((b) => b.id === currentBookId)) {
        const fallback = next[0]?.id ?? 'default'
        setCurrentBookId(fallback)
      }
      return next
    })
  }

  return {
    books,
    currentBookId,
    setCurrentBookId,
    addBook,
    renameBook,
    deleteBook,
  }
}

