import { useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import type { Transaction, TxType } from '../lib/types'

type Props = {
  month: string
  transactions: Transaction[]
  onDeleteTransaction: (id: string) => void
}

type Scope = 'month' | 'all'

function escapeCsvCell(value: string) {
  const v = value.replace(/"/g, '""')
  // Always quote to keep Excel happy with commas/newlines.
  return `"${v}"`
}

function downloadTextFile(filename: string, text: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export default function ExportPage({ month, transactions, onDeleteTransaction }: Props) {
  const [scope, setScope] = useState<Scope>('month')
  const [typeFilter, setTypeFilter] = useState<'all' | TxType>('all')

  const filtered = useMemo(() => {
    const base = scope === 'month' ? transactions.filter((t) => t.date.startsWith(month)) : transactions
    if (typeFilter === 'all') return base
    return base.filter((t) => t.type === typeFilter)
  }, [scope, transactions, month, typeFilter])

  const exportCsv = () => {
    const headers = ['日期', '類型', '分類', '金額', '備註']
    const rows: string[][] = filtered.map((t) => {
      const signedAmount = (t.type === 'expense' ? '-' : '+') + String(t.amount)
      return [t.date, t.type === 'expense' ? '支出' : '收入', t.category, signedAmount, t.note ?? '']
    })

    const csvLines = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((r) => r.map((cell) => escapeCsvCell(String(cell ?? ''))).join(',')),
    ]

    // BOM helps Excel open UTF-8 CSV correctly
    const csv = '\uFEFF' + csvLines.join('\r\n')
    const filename = `money-tracker_${scope}_${typeFilter}_${month}.csv`
    downloadTextFile(filename, csv, 'text/csv;charset=utf-8')
  }

  const exportExcel = () => {
    const aoa: any[][] = [
      ['日期', '類型', '分類', '金額', '備註'],
      ...filtered.map((t) => {
        const signedAmount = (t.type === 'expense' ? '-' : '+') + t.amount
        return [t.date, t.type === 'expense' ? '支出' : '收入', t.category, signedAmount, t.note ?? '']
      }),
    ]

    const ws = XLSX.utils.aoa_to_sheet(aoa)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'transactions')

    const filename = `money-tracker_${scope}_${typeFilter}_${month}.xlsx`
    XLSX.writeFile(wb, filename)
  }

  const clearAll = () => {
    const ok = window.confirm('確定清除全部本機資料？（此動作不可復原）')
    if (!ok) return
    for (const t of transactions) {
      onDeleteTransaction(t.id)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card">
        <div className="cardTitle">匯出設定</div>

        <div className="formGrid" style={{ alignItems: 'end' }}>
          <div className="field">
            <label>範圍</label>
            <select value={scope} onChange={(e) => setScope(e.target.value as Scope)}>
              <option value="month">此月份</option>
              <option value="all">全部資料</option>
            </select>
          </div>

          <div className="field">
            <label>類型</label>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as 'all' | TxType)}>
              <option value="all">全部</option>
              <option value="expense">支出</option>
              <option value="income">收入</option>
            </select>
          </div>
        </div>

        <div style={{ height: 12 }} />

        <div className="btnRow">
          <button type="button" className="btn btnPrimary" onClick={exportCsv} disabled={filtered.length === 0}>
            匯出 CSV
          </button>
          <button type="button" className="btn btnPrimary" onClick={exportExcel} disabled={filtered.length === 0}>
            匯出 Excel（.xlsx）
          </button>
          <button type="button" className="btn btnDanger" onClick={clearAll} disabled={transactions.length === 0}>
            清除全部資料
          </button>
        </div>

        <div className="hint">
          {filtered.length === 0
            ? '目前沒有符合條件的交易。'
            : `即將匯出 ${filtered.length} 筆交易。`}
        </div>
      </div>
    </div>
  )
}

