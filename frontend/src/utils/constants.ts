export const CATEGORIES: Record<string, string> = {
  technical_issue: 'Технічні проблеми',
  account_issue: 'Проблеми з обліковим записом',
  billing: 'Фінансові питання та оплата',
  information_request: 'Інформаційні запити',
  complaint: 'Скарги',
  suggestion: 'Пропозиції та побажання',
  other: 'Інші звернення',
}

export const PRIORITIES: Record<string, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
  critical: 'Критичний',
}

export const STATUSES: Record<string, string> = {
  new: 'Нове',
  in_progress: 'В опрацюванні',
  resolved: 'Вирішено',
  closed: 'Закрито',
}

export const ROLES: Record<string, string> = {
  user: 'Користувач',
  operator: 'Оператор',
  admin: 'Адміністратор',
}

export const PRIORITY_COLORS: Record<string, string> = {
  low: '#15803d',
  medium: '#ca8a04',
  high: '#ea580c',
  critical: '#dc2626',
}

export const STATUS_COLORS: Record<string, string> = {
  new: '#2563eb',
  in_progress: '#ca8a04',
  resolved: '#15803d',
  closed: '#64748b',
}

export const RULE_NAMES: Record<string, string> = {
  security_threat: 'Загроза безпеці',
  critical_failure: 'Критичний збій',
  financial_issue: 'Фінансова проблема',
  blocked_functionality: 'Блокування функціональності',
  urgency: 'Терміновість',
  duration: 'Тривалість проблеми',
  minor_issue: 'Незначна проблема',
}