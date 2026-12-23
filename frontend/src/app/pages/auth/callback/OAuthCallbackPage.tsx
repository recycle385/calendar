'use client';

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  handleGoogleCallback,
  consumeAuthReturnPath,
  type GoogleCallbackLoginResponse,
  type GoogleCallbackPendingSignupResponse,
} from '../../../../domains/auth'
import { buttonClass, primaryButtonClass } from '../../../../shared/ui/styles'
import { clearPendingSignup, rememberPendingSignup } from '../pendingSignup'
import { useAuth } from '../../../providers/AuthProvider'

type CallbackResult = GoogleCallbackLoginResponse | GoogleCallbackPendingSignupResponse

const callbackTasks = new Map<string, Promise<CallbackResult>>()

function exchangeGoogleCode(code: string, state: string) {
  const taskKey = `${code}:${state}`
  const existingTask = callbackTasks.get(taskKey)

  if (existingTask) return existingTask

  const task = handleGoogleCallback(code, state).finally(() => callbackTasks.delete(taskKey))
  callbackTasks.set(taskKey, task)
  return task
}

export function OAuthCallbackPage() {
  const router = useRouter()
  const exchange = useRef<Promise<CallbackResult> | null | undefined>(undefined)
  const { completeLogin } = useAuth()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (exchange.current === undefined) {
      clearPendingSignup()
      const searchParams = new URLSearchParams(window.location.search)
      const code = searchParams.get('code')
      const state = searchParams.get('state')
      window.history.replaceState(null, '', window.location.pathname)
      exchange.current = code && state ? exchangeGoogleCode(code, state) : null
    }

    if (!exchange.current) {
      setError('로그인 정보를 확인할 수 없습니다. 다시 시작해주세요.')
      return
    }

    let active = true

    void exchange.current
      .then((result) => {
        if (!active) return

        if ('signupToken' in result) {
          rememberPendingSignup(result.signupToken)
          router.replace('/signup')
          return
        }

        completeLogin(result.accessToken, result.user)
        router.replace(consumeAuthReturnPath() ?? '/')
      })
      .catch(() => {
        if (active) {
          setError('로그인 처리에 실패했습니다. Google 로그인을 다시 시작해주세요.')
        }
      })

    return () => {
      active = false
    }
  }, [completeLogin, router])

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_50%_20%,#edf7ff_0,#fff_52%)] px-5 py-12">
      <section className="grid w-full max-w-[460px] justify-items-center gap-5 rounded-3xl border border-[#e0eaf5] bg-white p-10 text-center shadow-[0_24px_60px_rgba(64,104,153,0.12)] max-sm:p-7" aria-live="polite">
        {error ? (
          <>
            <h1 className="m-0 text-[26px] font-black text-ink-900">로그인을 완료하지 못했어요.</h1>
            <p className="m-0 leading-7 text-[#7185a3]">{error}</p>
            <Link className={`${buttonClass} ${primaryButtonClass}`} href="/login">
              로그인 다시 시작하기
            </Link>
          </>
        ) : (
          <>
            <span className="size-10 animate-spin rounded-full border-4 border-[#dce9f8] border-t-brand-500" aria-hidden="true" />
            <h1 className="m-0 text-[26px] font-black text-ink-900">로그인 정보를 확인하고 있어요.</h1>
            <p className="m-0 text-[#7185a3]">잠시만 기다려주세요.</p>
          </>
        )}
      </section>
    </main>
  )
}
