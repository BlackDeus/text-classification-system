import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getErrorMessage } from '../utils/formatters'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (password !== confirmation) {
      setError('Паролі не збігаються')
      return
    }

    setPending(true)

    try {
      await register({
        full_name: fullName.trim(),
        email,
        password,
      })

      navigate('/', { replace: true })
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setPending(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2.5'

  const labelClass = 'mb-2 block text-sm font-medium'

  return (
    <>
      <h2 className="mb-2 text-xl font-semibold">
        Реєстрація
      </h2>

      <p className="mb-6 text-sm text-slate-500">
        Створіть обліковий запис для роботи із системою.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="full-name" className={labelClass}>
            Ім’я та прізвище
          </label>

          <input
            id="full-name"
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
            maxLength={150}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="register-email" className={labelClass}>
            Електронна пошта
          </label>

          <input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="register-password" className={labelClass}>
            Пароль
          </label>

          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
            className={inputClass}
          />

          <p className="mt-1 text-xs text-slate-500">
            Щонайменше 8 символів.
          </p>
        </div>

        <div>
          <label htmlFor="confirmation" className={labelClass}>
            Підтвердження пароля
          </label>

          <input
            id="confirmation"
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            required
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? 'Реєстрація...' : 'Зареєструватися'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Вже маєте обліковий запис?{' '}
        <Link to="/login" className="font-medium text-blue-600">
          Увійти
        </Link>
      </p>
    </>
  )
}