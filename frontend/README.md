# moim frontend

Next.js App Router, React 19, TypeScript 기반 프론트엔드.

TanStack Query, Socket.IO client, Tailwind CSS 4와 Vitest를 사용한다. Node.js 24에서 개발하고 실행한다.

스타일은 컴포넌트의 Tailwind 유틸리티 클래스로 관리한다. 공통 디자인 토큰과 전역 기본값, 애니메이션은 `src/shared/styles/tailwind.css`에 두며 별도의 페이지 전역 CSS는 사용하지 않는다.

## 실행

```bash
npm ci
npm run dev
```

개발 서버는 `http://localhost:8080`에서 실행된다.

## 로컬 백엔드 연동

개발 서버는 브라우저의 `/api/`와 `/socket.io/` 요청을 기본 로컬 백엔드 `http://127.0.0.1:3000`으로 전달한다. 개발 백엔드 주소를 바꾸려면 `MOIM_DEV_BACKEND_ORIGIN`을 지정한다. 백엔드의 `CLIENT_URL`은 Google OAuth 콜백과 Refresh 쿠키에 사용하는 프론트 주소 `http://localhost:8080`과 일치해야 한다.

`NEXT_PUBLIC_API_URL`과 `NEXT_PUBLIC_SOCKET_URL`의 기본값은 각각 `/api/v1`과 `/`다. `NEXT_PUBLIC_ASSET_BASE_URL`은 R2 공개 자산의 기준 URL이다. 공개 변수는 빌드에 포함되므로 프로덕션 빌드 전에 지정한다. 개발 중에는 자산 기준 URL에 해당하는 일부 경로를 `/__game-assets/`에서 프록시한다.

## 확인

```bash
npm run typecheck
npm run test
npm run build
npm run test:smoke
```

- `typecheck`는 App Router 타입을 생성하고 TypeScript 검사를 실행한다.
- `test`: Vitest 회귀 테스트
- `build`는 Next.js production build와 standalone 서버를 생성한다.
- `test:smoke`는 빌드에서 생성한 standalone 서버를 루프백에서 시작해 HTML, 라우트, 리다이렉트와 캐시 헤더를 검사하고 서버를 종료한다.

## 구조

```text
src/
├─ app/
│  ├─ layout.tsx
│  ├─ page.tsx
│  ├─ c/[slug]/
│  ├─ navigation/
│  ├─ providers/
│  ├─ guards/
│  └─ pages/
├─ domains/
│  ├─ auth/
│  ├─ user/
│  ├─ calendar/
│  ├─ participant/
│  └─ vote/
└─ shared/
   ├─ api/
   ├─ socket/
   ├─ ui/
   ├─ hooks/
   ├─ utils/
   ├─ constants/
   └─ types/
```

## 책임과 문서

- `app`: 라우팅, Provider, 접근 제어, 여러 도메인의 조합
- `domains`: auth, user, calendar, participant, vote의 API·모델·UI
- `shared`: 도메인을 모르는 HTTP·Socket transport, 공통 UI, 유틸

상세 기준은 아래 문서를 따른다.

- [프론트엔드 아키텍처](docs/FRONTEND_ARCHITECTURE.md)
- [백엔드 연동 계약](docs/FRONTEND_CONTRACTS.md)
- [페이지 및 기능 명세](docs/MOIM_PAGE_SPEC.md)
- [작업 절차](docs/agents/workflow.md)
- [검증 기준](docs/agents/testing.md)
