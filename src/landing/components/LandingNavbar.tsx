'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BRAND_NAME } from '../constants'
import { getDashLoginUrl } from '../links'
import { IconClose, IconMenu } from './LandingIcons'

const navLinks = [
  { label: 'Historias', href: '#beneficios' },
  { label: 'Cómo funciona', href: '#como-funciona' },
  { label: 'Planes', href: '#planes' },
  { label: 'Preguntas', href: '#faq' },
]

export function LandingNavbar() {
  const [open, setOpen] = useState(false)
  const dashLogin = getDashLoginUrl()

  return (
    <header className="fixed inset-x-0 top-0 z-[1100] border-b border-white/10 bg-landing-ink/72 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 md:px-8">
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <img
            src="/logo.png"
            alt={BRAND_NAME}
            className="h-10 w-10 rounded-md object-contain"
          />
          <span className="hidden font-semibold text-white sm:block">{BRAND_NAME}</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-white/82 no-underline transition-colors hover:text-landing-copper-light"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={dashLogin}
            className="hidden rounded-sm bg-landing-copper px-4 py-2 text-sm font-semibold text-white no-underline transition-colors hover:bg-landing-copper-dark sm:inline-flex"
          >
            Iniciar sesión
          </a>
          <button
            type="button"
            className="inline-flex rounded-sm p-2 text-white md:hidden"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpen(!open)}
          >
            {open ? <IconClose className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="bg-landing-charcoal px-4 pb-4 md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="block py-2.5 text-base text-white no-underline"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <a
            href={dashLogin}
            className="mt-2 block w-full rounded-sm bg-landing-copper py-2.5 text-center font-semibold text-white no-underline"
          >
            Iniciar sesión
          </a>
        </div>
      ) : null}
    </header>
  )
}
