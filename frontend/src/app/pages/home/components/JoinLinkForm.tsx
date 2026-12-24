'use client';

import { Link2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

import { parseCalendarJoinPath } from '../../../../domains/calendar';
import { buttonClass, primaryButtonClass } from '../../../../shared/ui/styles';

export function JoinLinkForm() {
  const router = useRouter();
  const [shareLink, setShareLink] = useState('');
  const [shareLinkError, setShareLinkError] = useState<string | null>(null);

  function joinCalendar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const joinPath = parseCalendarJoinPath(shareLink, window.location.origin);
    if (!joinPath) {
      setShareLinkError('moim에서 받은 캘린더 공유 링크를 확인해주세요.');
      return;
    }
    router.push(joinPath);
  }

  return (
    <>
      <div className="mt-7">
        <form className="flex h-11 w-full min-w-0 max-w-[430px] gap-2 max-md:max-w-none" onSubmit={joinCalendar} noValidate>
          <label className="sr-only" htmlFor="calendar-share-link">캘린더 공유 링크</label>
          <input className="min-w-0 flex-1 rounded-[11px] border border-[#d6e2f1] bg-white px-3 text-sm text-[#263d61] outline-0 focus:border-[#72adff] focus:ring-3 focus:ring-[#e9f3ff]" id="calendar-share-link" value={shareLink} onChange={(event) => { setShareLink(event.target.value); setShareLinkError(null); }} placeholder="공유 링크 붙여넣기" />
          <button className={`${buttonClass} ${primaryButtonClass} h-11 min-h-11 shrink-0 px-[18px] py-0 text-sm max-[420px]:px-3`} type="submit"><Link2 size={18} /><span>링크로 참여하기</span></button>
        </form>
      </div>
      {shareLinkError && <p className="mt-2 mb-0 text-xs text-[#cf4b4b]" role="alert">{shareLinkError}</p>}
    </>
  );
}
