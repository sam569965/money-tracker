import { useMemo, useState } from 'react'
import type { Transaction, TxType } from '../lib/types'
import { formatTwd } from '../lib/money'
import TransactionForm from '../components/TransactionForm'
import TransactionList from '../components/TransactionList'

type Props = {
  month: string
  transactions: Transaction[]
  history: Transaction[]
  onAddTransaction: (
    input: Omit<Transaction, 'id' | 'createdAt' | 'bookId'>,
  ) => void
  onDeleteTransaction: (id: string) => void
  onUpdateTransaction: (
    id: string,
    changes: Partial<Omit<Transaction, 'id' | 'createdAt'>>,
  ) => void
}

export default function DashboardPage({ transactions, history, onAddTransaction, onDeleteTransaction, onUpdateTransaction }: Props) {
  const [listType, setListType] = useState<'all' | TxType>('all')
  const [keyword, setKeyword] = useState('')
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')

  const totals = useMemo(() => {
    let income = 0
    let expense = 0
    for (const t of transactions) {
      if (t.type === 'income') income += t.amount
      else expense += t.amount
    }
    return { income, expense, net: income - expense }
  }, [transactions])

  const filtered = useMemo(() => {
    let list = transactions
    if (listType !== 'all') {
      list = list.filter((t) => t.type === listType)
    }
    if (keyword.trim()) {
      const kw = keyword.trim()
      list = list.filter(
        (t) =>
          t.category.includes(kw) ||
          (t.note && t.note.includes(kw)),
      )
    }
    const min = Number(minAmount)
    const max = Number(maxAmount)
    if (Number.isFinite(min)) {
      list = list.filter((t) => t.amount >= min)
    }
    if (Number.isFinite(max)) {
      list = list.filter((t) => t.amount <= max)
    }
    return list
  }, [transactions, listType, keyword, minAmount, maxAmount])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card">
        <div className="cardTitle">本月總覽</div>
        <div className="statRow">
          <div className="statBox">
            <div className="statLabel">收入</div>
            <div className="statValue">{formatTwd(totals.income)}</div>
          </div>
          <div className="statBox">
            <div className="statLabel">支出</div>
            <div className="statValue" style={{ color: 'rgba(244, 63, 94, 0.95)' }}>
              {formatTwd(totals.expense)}
            </div>
          </div>
          <div className="statBox">
            <div className="statLabel">淨額</div>
            <div
              className="statValue"
              style={{ color: totals.net >= 0 ? 'rgba(34, 197, 94, 0.95)' : 'rgba(244, 63, 94, 0.95)' }}
            >
              {totals.net >= 0 ? '+' : '-'}
              {formatTwd(Math.abs(totals.net))}
            </div>
          </div>
        </div>
      </div>

      <TransactionForm onAddTransaction={onAddTransaction} history={history} />

      <div className="card">
        <div className="cardTitle">清單篩選</div>
        <div className="btnRow">
          <div className="segmented" role="tablist" aria-label="清單類型">
            <button
              type="button"
              className={`segItem ${listType === 'all' ? 'segItemActive' : ''}`}
              onClick={() => setListType('all')}
            >
              全部
            </button>
            <button
              type="button"
              className={`segItem ${listType === 'expense' ? 'segItemActive' : ''}`}
              onClick={() => setListType('expense')}
            >
              支出
            </button>
            <button
              type="button"
              className={`segItem ${listType === 'income' ? 'segItemActive' : ''}`}
              onClick={() => setListType('income')}
            >
              收入
            </button>
          </div>
        </div>
        <div className="formGrid" style={{ marginTop: 12 }}>
          <div className="field">
            <label>關鍵字（分類 / 備註）</label>
            <input
              value={keyword}
              placeholder="例如：午餐、房租"
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <div className="field">
            <label>金額下限</label>
            <input
              inputMode="decimal"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
            />
          </div>
          <div className="field">
            <label>金額上限</label>
            <input
              inputMode="decimal"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
            />
          </div>
        </div>
      </div>

      <TransactionList
        transactions={filtered}
        onDeleteTransaction={onDeleteTransaction}
        onUpdateTransaction={onUpdateTransaction}
      />
    </div>
  )
}

