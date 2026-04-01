import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES, type CategoryType } from './types'

const KEY = 'money-tracker:categories:v1'

export interface CategoryConfig {
  income: string[]
  expense: string[]
}

function ensureDefaults(cfg: Partial<CategoryConfig>): CategoryConfig {
  return {
    income: cfg.income && cfg.income.length > 0 ? cfg.income : DEFAULT_INCOME_CATEGORIES,
    expense: cfg.expense && cfg.expense.length > 0 ? cfg.expense : DEFAULT_EXPENSE_CATEGORIES,
  }
}

export function loadCategoryConfig(): CategoryConfig {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return ensureDefaults({})
    const parsed = JSON.parse(raw) as Partial<CategoryConfig>
    return ensureDefaults(parsed)
  } catch {
    return ensureDefaults({})
  }
}

export function saveCategoryConfig(cfg: CategoryConfig) {
  localStorage.setItem(KEY, JSON.stringify(cfg))
}

export function addCategory(type: CategoryType, name: string) {
  const trimmed = name.trim()
  if (!trimmed) return loadCategoryConfig()
  const cfg = loadCategoryConfig()
  const list = cfg[type]
  if (!list.includes(trimmed)) {
    list.push(trimmed)
  }
  const next = ensureDefaults(cfg)
  saveCategoryConfig(next)
  return next
}

export function removeCategory(type: CategoryType, name: string) {
  const cfg = loadCategoryConfig()
  cfg[type] = cfg[type].filter((c) => c !== name)
  const next = ensureDefaults(cfg)
  saveCategoryConfig(next)
  return next
}

