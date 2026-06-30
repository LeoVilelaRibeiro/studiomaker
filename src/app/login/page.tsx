import { LoginForm } from './LoginForm'

/**
 * Login page — Server Component shell.
 *
 * D-04 (CONTEXT.md): Dark visual following the design system:
 *   - Background: #0E0E12 (bg-bg-primary)
 *   - Card: #16161C (bg-bg-surface)
 *   - StudioMaker logo with accent violet #7C5CFC
 *   - Single URL /login for Gestor, Produtor and Criativo
 *
 * The actual form is a Client Component (LoginForm) to support:
 *   - Controlled form state (react-hook-form)
 *   - Show/hide password toggle
 *   - Loading state on submit
 *   - Client-side validation display
 */
export default function LoginPage() {
  return (
    <main className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo / Wordmark */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            {/* StudioMaker mark — violet square + wordmark */}
            <div
              className="h-8 w-8 rounded-sm flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: '#7C5CFC' }}
            >
              SM
            </div>
            <span className="text-[22px] font-bold text-text-primary tracking-tight">
              Studio<span style={{ color: '#7C5CFC' }}>Maker</span>
            </span>
          </div>
          <p className="text-text-secondary text-[13px]">
            Sistema de gerenciamento de produtora
          </p>
        </div>

        {/* Login card */}
        <div
          className="rounded-[10px] border p-6 space-y-6"
          style={{
            backgroundColor: '#16161C',
            borderColor: 'rgba(255,255,255,0.07)',
          }}
        >
          <div className="space-y-1">
            <h1 className="text-text-primary text-[18px] font-semibold">
              Entrar
            </h1>
            <p className="text-text-secondary text-[13px]">
              Acesse sua conta da produtora
            </p>
          </div>

          <LoginForm />
        </div>
      </div>
    </main>
  )
}
