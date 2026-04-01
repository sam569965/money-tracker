import type { Transaction, TxType } from '../lib/types'
import { formatMonthDayLabel } from '../lib/date'
import { formatTwd } from '../lib/money'

type Props = {
  transactions: Transaction[]
  onDeleteTransaction: (id: string) => void
  onUpdateTransaction: (
    id: string,
    changes: Partial<Omit<Transaction, 'id' | 'createdAt' | 'bookId'>>,
  ) => void
}

export default function TransactionList({ transactions, onDeleteTransaction, onUpdateTransaction }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)

  const startEdit = (id: string) => setEditingId(id)
  const cancelEdit = () => setEditingId(null)

  return (
    <div className="card">
      <div className="cardTitle">交易清單</div>

      {transactions.length === 0 ? (
        <div className="empty">目前月份沒有資料</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 110 }}>日期</th>
              <th>分類</th>
              <th style={{ width: 90 }}>類型</th>
              <th style={{ width: 120 }}>金額</th>
              <th>備註</th>
              <th style={{ width: 80 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => {
              return (
                <TransactionRow
                  key={t.id}
                  tx={t}
                  isEditing={editingId === t.id}
                  onStartEdit={() => startEdit(t.id)}
                  onCancelEdit={cancelEdit}
                  onDelete={onDeleteTransaction}
                  onUpdate={onUpdateTransaction}
                />
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}

import { useState } from 'react'

type RowProps = {
  tx: Transaction
  isEditing: boolean
  onStartEdit: () => void
  onCancelEdit: () => void
  onDelete: (id: string) => void
  onUpdate: (
    id: string,
    changes: Partial<Omit<Transaction, 'id' | 'createdAt' | 'bookId'>>,
  ) => void
}

function TransactionRow({
  tx,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onDelete,
  onUpdate,
}: RowProps) {
  const [draftType, setDraftType] = useState<TxType>(tx.type)
  const [draftDate, setDraftDate] = useState(tx.date)
  const [draftCategory, setDraftCategory] = useState(tx.category)
  const [draftAmount, setDraftAmount] = useState(String(tx.amount))
  const [draftNote, setDraftNote] = useState(tx.note ?? '')

  const isExpense = draftType === 'expense'
  const amountNumber = Number(draftAmount)
  const amountValid = Number.isFinite(amountNumber) && amountNumber > 0

  const save = () => {
    if (!amountValid || !draftCategory.trim() || draftDate.length !== 10) return
    onUpdate(tx.id, {
      type: draftType,
      date: draftDate,
      category: draftCategory.trim(),
      amount: amountNumber,
      note: draftNote,
    })
    onCancelEdit()
  }

  if (!isEditing) {
    const showExpense = tx.type === 'expense'
    const cls = showExpense ? 'amountNeg' : 'amountPos'
    const signed = (showExpense ? '-' : '+') + formatTwd(tx.amount)
    return (
      <tr>
        <td>{formatMonthDayLabel(tx.date)}</td>
        <td>{tx.category}</td>
        <td>{showExpense ? '支出' : '收入'}</td>
        <td className={cls}>{signed}</td>
        <td style={{ color: 'var(--text)' }}>{tx.note ?? ''}</td>
        <td>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="btn"
              style={{ padding: '8px 10px', borderRadius: 10 }}
              type="button"
              onClick={onStartEdit}
            >
              編輯
            </button>
            <button
              className="btn btnDanger"
              style={{ padding: '8px 10px', borderRadius: 10 }}
              type="button"
              onClick={() => {
                const ok = window.confirm('確定刪除此筆交易？')
                if (!ok) return
                onDelete(tx.id)
              }}
            >
              刪除
            </button>
          </div>
        </td>
      </tr>
    )
  }

  return (
    <tr>
      <td>
        <input type="date" value={draftDate} onChange={(e) => setDraftDate(e.target.value)} />
      </td>
      <td>
        <input value={draftCategory} onChange={(e) => setDraftCategory(e.target.value)} />
      </td>
      <td>
        <select
          value={draftType}
          onChange={(e) => setDraftType(e.target.value as TxType)}
        >
          <option value="expense">支出</option>
          <option value="income">收入</option>
        </select>
      </td>
      <td>
        <input
          className={amountValid ? isExpense ? 'amountNeg' : 'amountPos' : ''}
          inputMode="decimal"
          value={draftAmount}
          onChange={(e) => setDraftAmount(e.target.value)}
        />
      </td>
      <td>
        <input value={draftNote} onChange={(e) => setDraftNote(e.target.value)} />
      </td>
      <td>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn btnPrimary"
            onClick={save}
            disabled={!amountValid || !draftCategory.trim() || draftDate.length !== 10}
          >
            儲存
          </button>
          <button type="button" className="btn" onClick={onCancelEdit}>
            取消
          </button>
        </div>
      </td>
    </tr>
  )
}


