import { describe, expect, it } from 'vitest'

import { getCalendarApiPath, getCalendarDetailPath, getCalendarJoinPath, PRIVACY_ROUTE, TERMS_ROUTE } from './routes'

describe('공유 링크 호환 경로', () => {
  it('백엔드의 /calendar/:slug 공유 링크를 참여 경로로 변환한다', () => {
    expect(getCalendarJoinPath('b569910c3d7200df')).toBe('/c/b569910c3d7200df/join')
  })

  it('디코딩된 slug의 예약 문자를 각 경로에서 한 번 인코딩한다', () => {
    expect(getCalendarDetailPath('모임%2026')).toBe('/c/%EB%AA%A8%EC%9E%84%252026')
    expect(getCalendarJoinPath('모임%2026')).toBe('/c/%EB%AA%A8%EC%9E%84%252026/join')
  })

  it('공유 링크의 slug를 API 요청에서도 한 경로 구간으로 유지한다', () => {
    expect(getCalendarApiPath('a/b?c#d%')).toBe('/calendars/a%2Fb%3Fc%23d%25')
    expect(getCalendarApiPath('b569910c3d7200df')).toBe('/calendars/b569910c3d7200df')
  })
})

describe('법적 고지 경로', () => {
  it('이용약관과 개인정보처리방침에 고정된 공개 경로를 사용한다', () => {
    expect(TERMS_ROUTE).toBe('/terms')
    expect(PRIVACY_ROUTE).toBe('/privacy')
  })
})
