import { useMemo, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import Layout from './components/Layout'
import DashboardPage from './pages/DashboardPage'
import ExportPage from './pages/ExportPage'
import StatsPage from './pages/StatsPage'
import { useTransactions } from './hooks/useTransactions'
import { useBooks } from './hooks/useBooks'
import { getCurrentMonthYMD } from './lib/date'

function App() {
  const [month, setMonth] = useState(() => getCurrentMonthYMD())
  const { books, currentBookId, setCurrentBookId, addBook, renameBook, deleteBook } = useBooks()
  const { transactions, addTransaction, deleteTransaction, updateTransaction } = useTransactions()

  const bookTransactions = useMemo(
    () => transactions.filter((t) => t.bookId === currentBookId),
    [transactions, currentBookId],
  )

  const monthTransactions = useMemo(() => {
    return bookTransactions.filter((t) => t.date.startsWith(month))
  }, [bookTransactions, month])

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <Layout
              month={month}
              setMonth={setMonth}
              totalCount={bookTransactions.length}
              books={books}
              currentBookId={currentBookId}
              setCurrentBookId={setCurrentBookId}
              addBook={addBook}
              renameBook={renameBook}
              deleteBook={(id) => deleteBook(id, transactions.some((t) => t.bookId === id))}
            />
          }
        >
          <Route
            path="/"
            element={
              <DashboardPage
                month={month}
                transactions={monthTransactions}
                history={bookTransactions}
                onAddTransaction={(input) => addTransaction({ ...input, bookId: currentBookId })}
                onDeleteTransaction={deleteTransaction}
                onUpdateTransaction={updateTransaction}
              />
            }
          />
          <Route
            path="/stats"
            element={
              <StatsPage
                month={month}
                transactions={monthTransactions}
                onDeleteTransaction={deleteTransaction}
              />
            }
          />
          <Route
            path="/export"
            element={
              <ExportPage
                month={month}
                transactions={bookTransactions}
                onDeleteTransaction={deleteTransaction}
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
