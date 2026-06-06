import { BRAND_NAME } from '../constants'
import { getDashLoginUrl } from '../links'

export function LandingFooter() {
  const dashLogin = getDashLoginUrl()

  return (
    <footer className="bg-landing-ink py-8 text-white/72">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 md:flex-row md:px-10">
        <p className="landing-display text-xl text-white">{BRAND_NAME}</p>

        <nav className="flex flex-wrap justify-center gap-6">
          <a href="#beneficios" className="text-sm text-inherit no-underline hover:text-white">
            Historias
          </a>
          <a href="#planes" className="text-sm text-inherit no-underline hover:text-white">
            Planes
          </a>
          <a href={dashLogin} className="text-sm text-inherit no-underline hover:text-white">
            Iniciar sesión
          </a>
        </nav>

        <p className="text-xs text-white/45">
          © {new Date().getFullYear()} {BRAND_NAME}
        </p>
      </div>
    </footer>
  )
}
