import StatsCharts from '../components/StatsCharts'
import type { Transaction } from '../lib/types'

type Props = {
  month: string
  transactions: Transaction[]
  onDeleteTransaction: (id: string) => void
}

export default function StatsPage({ month, transactions, onDeleteTransaction }: Props) {
  const clearMonth = () => {
    if (transactions.length === 0) return
    const ok = window.confirm(`確定清除「${month}」這個月份的所有交易？`)
    if (!ok) return
    for (const t of transactions) {
      onDeleteTransaction(t.id)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card">
        <div className="cardTitle">統計（{month}）</div>
        <div className="btnRow">
          <button type="button" className="btn btnDanger" onClick={clearMonth} disabled={transactions.length === 0}>
            清除本月資料
          </button>
        </div>
      </div>

      <StatsCharts transactions={transactions} />
    </div>
  )
}

