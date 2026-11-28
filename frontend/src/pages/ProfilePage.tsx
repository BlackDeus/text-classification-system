import { useAuth } from '../context/useAuth'
import { ROLES } from '../utils/constants'

export default function ProfilePage() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  const fields = [
    { label: 'Ідентифікатор', value: user.id },
    { label: 'Ім’я та прізвище', value: user.full_name },
    { label: 'Електронна пошта', value: user.email },
    { label: 'Роль', value: ROLES[user.role] },
    {
      label: 'Статус облікового запису',
      value: user.is_active ? 'Активний' : 'Заблокований',
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">
        Мій профіль
      </h1>

      <p className="mt-1 text-sm text-slate-500">
        Інформація про ваш обліковий запис.
      </p>

      <div className="mt-6 max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold">
          Особисті дані
        </h2>

        <dl className="divide-y divide-slate-100">
          {fields.map((field) => (
            <div
              key={field.label}
              className="grid gap-1 py-4 sm:grid-cols-2"
            >
              <dt className="text-sm text-slate-500">
                {field.label}
              </dt>

              <dd className="break-all text-sm font-medium">
                {field.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}