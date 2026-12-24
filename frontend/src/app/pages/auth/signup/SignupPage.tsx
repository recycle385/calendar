'use client';

import { zodResolver } from '@hookform/resolvers/zod'
import { useState, useSyncExternalStore } from 'react'
import { useForm } from 'react-hook-form'
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod'

import { consumeAuthReturnPath, signupWithGoogle } from '../../../../domains/auth'
import { PRIVACY_ROUTE, TERMS_ROUTE } from '../../../../shared/constants/routes'
import { buttonClass, eyebrowClass, primaryButtonClass } from '../../../../shared/ui/styles'
import { clearPendingSignup, getPendingSignup, subscribePendingSignup } from '../pendingSignup'
import { useAuth } from '../../../providers/AuthProvider'

const authPageClass = 'grid min-h-screen place-items-center bg-[radial-gradient(circle_at_50%_20%,#edf7ff_0,#fff_52%)] px-5 py-12'
const authCardClass = 'grid w-full max-w-[460px] gap-7 rounded-3xl border border-[#e0eaf5] bg-white p-10 text-center shadow-[0_24px_60px_rgba(64,104,153,0.12)] max-sm:p-7'

const signupSchema = z.object({
  isTermsAgreed: z.boolean().refine((value) => value, '이용약관과 개인정보 처리방침에 동의해주세요.'),
})

type SignupForm = z.infer<typeof signupSchema>

export function SignupPage() {
  const router = useRouter()
  const { completeLogin } = useAuth()
  const [requestError, setRequestError] = useState<string | null>(null)
  const signupToken = useSyncExternalStore<string | null | undefined>(subscribePendingSignup, getPendingSignup, () => undefined)
  const form = useForm<SignupForm>({
    defaultValues: { isTermsAgreed: false },
    resolver: zodResolver(signupSchema),
  })

  if (signupToken === undefined) {
    return <main className={authPageClass}><p aria-live="polite">가입 정보를 확인하고 있어요.</p></main>
  }

  if (!signupToken) {
    return (
      <main className={authPageClass}>
        <section className={`${authCardClass} justify-items-center`}>
          <h1 className="m-0 text-[26px] font-black tracking-[-0.04em] text-ink-900">가입 정보를 찾을 수 없어요.</h1>
          <p className="m-0 leading-7 text-[#7185a3]">가입 정보는 보안을 위해 이 흐름 안에서만 유지됩니다.</p>
          <Link className={`${buttonClass} ${primaryButtonClass}`} href="/login">
            로그인 다시 시작하기
          </Link>
        </section>
      </main>
    )
  }

  const onSubmit = async () => {
    setRequestError(null)

    if (getPendingSignup() !== signupToken) return

    try {
      const result = await signupWithGoogle({ signupToken, isTermsAgreed: true })
      if (getPendingSignup() !== signupToken) return
      clearPendingSignup()
      completeLogin(result.accessToken, result.user)
      router.replace(consumeAuthReturnPath() ?? '/')
    } catch {
      setRequestError('가입 처리에 실패했습니다. 잠시 후 다시 시도하거나 로그인을 새로 시작해주세요.')
    }
  }

  return (
    <main className={authPageClass}>
      <section className={authCardClass} aria-labelledby="signup-title">
        <div>
          <p className={eyebrowClass}>ONE MORE STEP</p>
          <h1 className="mt-3 mb-2 text-[30px] font-black tracking-[-0.05em] text-ink-900" id="signup-title">서비스 이용에 동의해주세요.</h1>
          <p className="m-0 leading-7 text-[#7185a3]">필수 약관에 동의하면 바로 캘린더를 만들 수 있어요.</p>
        </div>
        <form className="grid gap-4 text-left" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex items-start gap-3 rounded-xl border border-[#dce6f3] p-4 text-sm font-bold text-[#405b7f]">
            <input
              className="mt-0.5 size-4 accent-brand-500"
              id="terms-agreement"
              type="checkbox"
              {...form.register('isTermsAgreed')}
            />
            <div>
              <label className="cursor-pointer" htmlFor="terms-agreement">
                이용약관과 개인정보처리방침에 동의합니다. (필수)
              </label>
              <p className="mt-2 mb-0 flex flex-wrap gap-x-3 gap-y-1 text-[13px]">
                <Link className="text-brand-500 underline underline-offset-2" href={TERMS_ROUTE} target="_blank" rel="noreferrer">
                  이용약관 보기
                </Link>
                <Link className="text-brand-500 underline underline-offset-2" href={PRIVACY_ROUTE} target="_blank" rel="noreferrer">
                  개인정보처리방침 보기
                </Link>
              </p>
            </div>
          </div>
          {form.formState.errors.isTermsAgreed && (
            <p className="m-0 text-[13px] font-bold text-[#d14343]" role="alert">
              {form.formState.errors.isTermsAgreed.message}
            </p>
          )}
          {requestError && (
            <p className="m-0 text-[13px] font-bold text-[#d14343]" role="alert">
              {requestError}
            </p>
          )}
          <button className={`${buttonClass} ${primaryButtonClass} mt-1 w-full`} type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? '가입 처리 중…' : '동의하고 시작하기'}
          </button>
        </form>
      </section>
    </main>
  )
}
