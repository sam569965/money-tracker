import { useMemo, useState } from 'react'
import type { Transaction, TxType } from '../lib/types'
import { formatTwd } from '../lib/money'
import { todayYMD } from '../lib/date'
import { loadCategoryConfig } from '../lib/categories'

type AddTransactionInput = Omit<Transaction, 'id' | 'createdAt' | 'bookId'>

type Props = {
  defaultType?: TxType
  onAddTransaction: (input: AddTransactionInput) => void
  history: Transaction[]
}

export default function TransactionForm({ defaultType = 'expense', onAddTransaction, history }: Props) {
  const [type, setType] = useState<TxType>(defaultType)
  const [date, setDate] = useState(todayYMD())
  const [category, setCategory] = useState('')
  const [amountText, setAmountText] = useState('')
  const [note, setNote] = useState('')

  const suggestedCategories = useMemo(() => {
    const cfg = loadCategoryConfig()
    return type === 'income' ? cfg.income : cfg.expense
  }, [type])

  const datalistId = type === 'income' ? 'income_categories' : 'expense_categories'

  const amount = Number(amountText)
  const amountValid = Number.isFinite(amount) && amount > 0
  const canSubmit = category.trim().length > 0 && amountValid && date.length === 10

  const presets = useMemo(() => {
    if (!category.trim()) return []
    const same = history.filter((t) => t.type === type && t.category === category.trim())
    const counter = new Map<number, number>()
    for (const t of same) {
      counter.set(t.amount, (counter.get(t.amount) ?? 0) + 1)
    }
    return Array.from(counter.entries())
      .sort((a, b) => b[1] - a[1] || b[0] - a[0])
      .slice(0, 3)
      .map(([amountValue]) => amountValue)
  }, [history, type, category])

  const submit = () => {
    if (!canSubmit) return
    onAddTransaction({
      type,
      date,
      category: category.trim(),
      amount,
      note: note.trim() ? note.trim() : undefined,
    })
    // Reset form (Daak 的感覺：新增後能快速再輸入)
    setAmountText('')
    setNote('')
    setCategory('')
  }

  return (
    <div className="card">
      <div className="cardTitle">快速新增</div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div className="segmented" role="tablist" aria-label="類型">
          <button
            type="button"
            className={`segItem ${type === 'expense' ? 'segItemActive' : ''}`}
            onClick={() => setType('expense')}
          >
            支出
          </button>
          <button
            type="button"
            className={`segItem ${type === 'income' ? 'segItemActive' : ''}`}
            onClick={() => setType('income')}
          >
            收入
          </button>
        </div>

        <div className="pill" title="預覽金額">
          {canSubmit ? (type === 'expense' ? '-' : '+') + formatTwd(amount) : '填入金額'}
        </div>
      </div>

      <div style={{ height: 10 }} />

      <div className="formGrid">
        <div className="field">
          <label>日期</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <div className="field">
          <label>分類</label>
          <input
            list={datalistId}
            value={category}
            placeholder="例如：餐飲/薪水"
            onChange={(e) => setCategory(e.target.value)}
          />
          <datalist id={datalistId}>
            {suggestedCategories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div className="field">
          <label>金額</label>
          <input
            inputMode="decimal"
            value={amountText}
            placeholder="例如：1200"
            onChange={(e) => setAmountText(e.target.value)}
          />
          <div className="hint">金額填正數；支出/收入由上方切換決定。</div>
        </div>

        <div className="field">
          <label>備註（可選）</label>
          <input value={note} placeholder="例如：午餐/加班費" onChange={(e) => setNote(e.target.value)} />
        </div>
      </div>

      <div style={{ height: 12 }} />
      {presets.length > 0 && (
        <>
          <div className="btnRow" style={{ marginBottom: 8 }}>
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                className="btn"
                onClick={() => setAmountText(String(p))}
              >
                快速填入 {formatTwd(p)}
              </button>
            ))}
          </div>
        </>
      )}
      <div style={{ height: 4 }} />
      <div className="btnRow">
        <button className={`btn btnPrimary`} type="button" disabled={!canSubmit} onClick={submit}>
          新增
        </button>
        <button
          className="btn"
          type="button"
          onClick={() => {
            setType(defaultType)
            setDate(todayYMD())
            setCategory('')
            setAmountText('')
            setNote('')
          }}
        >
          清空
        </button>
      </div>
    </div>
  )
}

