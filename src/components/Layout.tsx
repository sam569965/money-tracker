import { NavLink, Outlet } from 'react-router-dom'
import { formatMonthLabel } from '../lib/date'
import type { Book } from '../lib/types'

type LayoutProps = {
  month: string
  setMonth: (m: string) => void
  totalCount: number
  books: Book[]
  currentBookId: string
  setCurrentBookId: (id: string) => void
  addBook: (name: string) => void
  renameBook: (id: string, name: string) => void
  deleteBook: (id: string) => void
}

export default function Layout({
  month,
  setMonth,
  totalCount,
  books,
  currentBookId,
  setCurrentBookId,
  addBook,
  renameBook,
  deleteBook,
}: LayoutProps) {
  return (
    <div className="appShell">
      <header className="appHeader">
        <div className="brand">
          <div className="brandTitle">記帳小幫手</div>
          <div className="brandSub">{formatMonthLabel(month)} · 共 {totalCount} 筆</div>
        </div>

        <div className="headerRight">
          <div className="monthPicker">
            <label>帳本</label>
            <div className="btnRow">
              <select
                value={currentBookId}
                onChange={(e) => setCurrentBookId(e.target.value)}
                style={{
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--text-h)',
                }}
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const name = window.prompt('新帳本名稱', '新帳本')
                  if (name) addBook(name)
                }}
              >
                新增帳本
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const current = books.find((b) => b.id === currentBookId)
                  if (!current) return
                  const name = window.prompt('修改帳本名稱', current.name)
                  if (name) renameBook(current.id, name)
                }}
              >
                重新命名
              </button>
              <button
                type="button"
                className="btn btnDanger"
                onClick={() => {
                  const current = books.find((b) => b.id === currentBookId)
                  if (!current || current.id === 'default') return
                  const ok = window.confirm('若此帳本仍有交易紀錄，無法刪除。確定要刪除帳本？')
                  if (!ok) return
                  deleteBook(current.id)
                }}
              >
                刪除此帳本
              </button>
            </div>
          </div>

          <div className="monthPicker">
            <label>月份</label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </div>

          <nav className="navTabs" aria-label="主要功能">
            <NavLink
              to="/"
              className={({ isActive }) => `navTab ${isActive ? 'navTabActive' : ''}`}
              end
            >
              記帳
            </NavLink>
            <NavLink
              to="/stats"
              className={({ isActive }) => `navTab ${isActive ? 'navTabActive' : ''}`}
            >
              統計
            </NavLink>
            <NavLink
              to="/export"
              className={({ isActive }) => `navTab ${isActive ? 'navTabActive' : ''}`}
            >
              匯出
            </NavLink>
          </nav>
        </div>
      </header>

      <div className="appMain">
        <div className="page">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

