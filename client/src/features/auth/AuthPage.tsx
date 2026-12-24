import { useForm } from 'react-hook-form'
import { Link, useParams } from 'react-router-dom'
import { ZodError } from 'zod'
import axios from 'axios'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from './schemas'

interface AuthPageProps {
  mode: 'login' | 'register' | 'forgot-password' | 'reset-password'
  token?: string
}

export function AuthPage({ mode, token }: AuthPageProps) {
  const params = useParams()
  const resetToken = token ?? params.token
  const setSession = useAuthStore((state) => state.setSession)
  const schema = mode === 'login' ? loginSchema : mode === 'register' ? registerSchema : mode === 'forgot-password' ? forgotPasswordSchema : resetPasswordSchema
  const form = useForm<Record<string, string>>()

  const onSubmit = async (values: Record<string, string>) => {
    form.clearErrors('root.server')
    try {
      schema.parse(values)
    } catch (error) {
      if (error instanceof ZodError) {
        for (const issue of error.issues) {
          const field = issue.path[0]
          if (typeof field === 'string') form.setError(field, { message: issue.message })
        }
      }
      return
    }
    try {
      if (mode === 'forgot-password') {
        await api.post('/auth/forgot-password', values)
        form.setError('email' in values ? 'email' : 'root', { message: 'If the account exists, reset instructions were sent.' })
        return
      }
      if (mode === 'reset-password') {
        await api.post(`/auth/reset-password/${resetToken}`, values)
        window.location.assign('/login')
        return
      }
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const response = await api.post(endpoint, values)
      setSession(response.data.data.accessToken, response.data.data.user)
    } catch (error) {
      const message = axios.isAxiosError<{ error?: { message?: string } }>(error)
        ? error.response?.status === 429
          ? 'Too many login attempts. Please wait a few minutes and try again.'
          : error.response?.data?.error?.message
        : undefined
      form.setError('root.server', {
        type: 'server',
        message: message ?? 'Unable to complete your request. Please try again.',
      })
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center p-6">
      <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-4 rounded-xl border p-6 shadow-sm">
        <h1 className="text-2xl font-bold capitalize">{mode.replaceAll('-', ' ')}</h1>
        {form.formState.errors.root?.server?.message && (
          <p role="alert" className="text-sm text-red-600">
            {form.formState.errors.root.server.message}
          </p>
        )}
        {mode === 'register' && (
          <label className="block">Name
            <input className="mt-1 w-full rounded border p-2" {...form.register('name')} />
            {form.formState.errors.name && <span className="text-sm text-red-600">{String(form.formState.errors.name.message)}</span>}
          </label>
        )}
        {mode !== 'reset-password' && (
          <label className="block">Email
            <input type="email" className="mt-1 w-full rounded border p-2" {...form.register('email')} />
            {form.formState.errors.email && <span className="text-sm text-red-600">{String(form.formState.errors.email.message)}</span>}
          </label>
        )}
        {(mode === 'login' || mode === 'register' || mode === 'reset-password') && (
          <label className="block">Password
            <input type="password" className="mt-1 w-full rounded border p-2" {...form.register('password')} />
            {form.formState.errors.password && <span className="text-sm text-red-600">{String(form.formState.errors.password.message)}</span>}
          </label>
        )}
        <button disabled={form.formState.isSubmitting} className="w-full rounded bg-indigo-600 p-2 text-white disabled:opacity-50">
          {form.formState.isSubmitting ? 'Please wait...' : mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Continue'}
        </button>
        {mode === 'login' && (
          <>
            <p className="text-center text-sm">
              Don&apos;t have an account? <Link className="text-indigo-600 underline" to="/register">Create one</Link>
            </p>
            <p className="text-center text-sm">
              <Link className="text-indigo-600 underline" to="/forgot-password">Forgot your password?</Link>
            </p>
          </>
        )}
        {mode === 'register' && (
          <p className="text-center text-sm">
            Already have an account? <Link className="text-indigo-600 underline" to="/login">Sign in</Link>
          </p>
        )}
        {(mode === 'forgot-password' || mode === 'reset-password') && (
          <p className="text-center text-sm">
            <Link className="text-indigo-600 underline" to="/login">Back to sign in</Link>
          </p>
        )}
      </form>
    </main>
  )
}
