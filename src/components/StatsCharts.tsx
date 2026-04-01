import { useMemo } from 'react'
import { Pie, PieChart, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts'
import type { Transaction, TxType } from '../lib/types'
import { formatMonthDayLabel } from '../lib/date'

type Props = {
  transactions: Transaction[]
}

const CATEGORY_COLORS = [
  '#8b5cf6',
  '#22c55e',
  '#3b82f6',
  '#f59e0b',
  '#ef4444',
  '#14b8a6',
  '#a855f7',
  '#06b6d4',
]

function totalsByCategory(transactions: Transaction[], type: TxType) {
  const map = new Map<string, number>()
  for (const t of transactions) {
    if (t.type !== type) continue
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount)
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

function dailyTotals(transactions: Transaction[]) {
  const map = new Map<string, { income: number; expense: number }>()
  for (const t of transactions) {
    const cur = map.get(t.date) ?? { income: 0, expense: 0 }
    if (t.type === 'income') cur.income += t.amount
    else cur.expense += t.amount
    map.set(t.date, cur)
  }
  return Array.from(map.entries())
    .map(([date, v]) => ({
      date,
      day: formatMonthDayLabel(date),
      income: v.income,
      expense: v.expense,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

export default function StatsCharts({ transactions }: Props) {
  const expensePie = useMemo(() => totalsByCategory(transactions, 'expense'), [transactions])
  const incomePie = useMemo(() => totalsByCategory(transactions, 'income'), [transactions])
  const daily = useMemo(() => dailyTotals(transactions), [transactions])

  return (
    <div className="grid2" style={{ alignItems: 'start' }}>
      <div className="card">
        <div className="cardTitle">支出分類（本月）</div>
        {expensePie.length === 0 ? (
          <div className="empty">沒有支出資料</div>
        ) : (
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <PieChart>
                <Tooltip />
                <Pie data={expensePie} dataKey="value" nameKey="name" outerRadius={110} label>
                  {expensePie.map((entry, idx) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card">
        <div className="cardTitle">收入分類（本月）</div>
        {incomePie.length === 0 ? (
          <div className="empty">沒有收入資料</div>
        ) : (
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <PieChart>
                <Tooltip />
                <Pie data={incomePie} dataKey="value" nameKey="name" outerRadius={110} label>
                  {incomePie.map((entry, idx) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[(idx + 2) % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <div className="cardTitle">每日收支（本月）</div>
        {daily.length === 0 ? (
          <div className="empty">沒有本月資料</div>
        ) : (
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={daily} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="income" fill="rgba(34, 197, 94, 0.95)" name="收入" />
                <Bar dataKey="expense" fill="rgba(244, 63, 94, 0.95)" name="支出" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

