export type TxType = 'income' | 'expense'

export type CategoryType = 'income' | 'expense'

export interface Transaction {
  id: string
  bookId: string
  type: TxType
  category: string
  amount: number // 使用正數；收支在 UI/匯出時決定正負
  date: string // "YYYY-MM-DD"
  note?: string
  createdAt: number
}

export interface Book {
  id: string
  name: string
  createdAt: number
}

export const DEFAULT_INCOME_CATEGORIES: string[] = [
  '薪水',
  '兼職',
  '投資',
  '補助',
  '其他',
]

export const DEFAULT_EXPENSE_CATEGORIES: string[] = [
  '餐飲',
  '交通',
  '房租/水電',
  '購物',
  '娛樂',
  '醫療',
  '教育',
  '其他',
]

