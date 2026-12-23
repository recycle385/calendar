import Link from 'next/link'
import { buttonClass, primaryButtonClass } from '../shared/ui/styles'

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7fbff] px-5 py-12">
      <section className="grid justify-items-center gap-4 text-center">
        <h1 className="m-0 text-[26px] font-black text-ink-900">페이지를 찾을 수 없어요.</h1>
        <Link className={`${buttonClass} ${primaryButtonClass}`} href="/">
          홈으로 돌아가기
        </Link>
      </section>
    </main>
  )
}
