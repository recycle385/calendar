# moim

> 링크 하나로 참여하는 실시간 일정 조율 서비스

방장이 후보 날짜와 투표 기간을 정해 캘린더를 만들면, 참여자들이 회원 또는 게스트로 들어와 가능한 날짜를 투표하고 결과를 실시간으로 확인할 수 있습니다.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white) ![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white) ![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socket.io&logoColor=white) ![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white) ![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white) ![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)

---

## Screenshots

|                       홈                        |                        내 캘린더                         |                        캘린더 생성                         |                        링크 참여                         |
| :---------------------------------------------: | :------------------------------------------------------: | :--------------------------------------------------------: | :------------------------------------------------------: |
| <img src="docs/images/01-home.png" width="220"> | <img src="docs/images/02-calendar-list.png" width="220"> | <img src="docs/images/03-calendar-create.png" width="220"> | <img src="docs/images/04-calendar-join.png" width="220"> |

|                      날짜 투표                       |                       투표 현황                        |                         참여자                          |                        게스트 기록 연결                         |
| :--------------------------------------------------: | :----------------------------------------------------: | :-----------------------------------------------------: | :-------------------------------------------------------------: |
| <img src="docs/images/05-date-vote.png" width="220"> | <img src="docs/images/06-vote-status.png" width="220"> | <img src="docs/images/07-participants.png" width="220"> | <img src="docs/images/08-guest-reconciliation.png" width="220"> |

---

## 문제 정의

여러 사람이 만날 날짜를 정할 때는 메신저에 가능한 날짜를 반복해서 올리고, 늦게 들어온 응답을 다시 합산해야 합니다.

참여자가 많아질수록 다음 문제가 커집니다.

- 누가 응답했는지 확인하기 어려움

- 가능한 날짜를 다시 취합해야 함

- 투표 마감 시점을 따로 관리해야 함

- 여러 사용자의 수정이 동시에 발생할 수 있음

- 비회원 참여 기록을 다시 찾기 어려움

moim은 이 흐름을 **캘린더 생성 → 링크 공유 → 참여 → 날짜별 투표 → 결과 확인 → 마감**으로 단순화했습니다.

```mermaid

flowchart LR

    A[캘린더 생성] --> B[공유 링크 전달]

    B --> C[회원 또는 게스트 참여]

    C --> D[날짜별 투표]

    D --> E[실시간 결과 확인]

    E --> F[직접 마감 또는 자동 마감]

```

---

## 주요 기능

- 공유 링크 기반 캘린더 참여

- 회원 / 비회원 게스트 참여

- 가능 / 미정 / 불가능 / 미투표 상태 관리

- Socket.IO 기반 실시간 투표 및 참여 상태 반영

- 회원·게스트 재입장

- 게스트 기록과 회원 계정 연결

- 후보 날짜 및 투표 기간 수정

- 참여자 강퇴

- 조기 마감 / 자동 마감

- 만료 데이터 자동 정리

- 공공데이터 API 기반 공휴일 동기화

- LLM 기반 투표 현황 자연어 질문 및 분석

- Gmail API 설정 시 캘린더 자동 마감 결과를 방장에게 메일로 알림

- 모바일 / 태블릿 / 데스크톱 대응

---

## 기술 스택

| 구분 | 기술 | 용도 |
| --- | --- | --- |
| **Frontend** | Next.js 16 · React 19 · TypeScript | App Router, 정적 렌더링과 동적 렌더링 |
| | TanStack Query · Socket.IO Client | 서버 데이터 캐시와 실시간 동기화 |
| | React Hook Form · Zod · Tailwind CSS 4 | 폼 검증과 화면 구성 |
| | Vitest | 세션, 투표 편집, 집계 로직 테스트 |
| **Backend** | Node.js 24 · Express 4 · TypeScript | REST API와 인증 |
| | Socket.IO · node-cron | 실시간 이벤트, 자동 마감과 데이터 정리 |
| | MySQL 8 · Redis 7 | 데이터 저장, 토큰 폐기 관리와 요청 횟수 제한 |
| | Joi · Jest · Supertest | 요청 검증과 API 테스트 |
| | Groq API · GPT-OSS 20B (기본값) | 투표 현황 자연어 분석 |
| | Gmail API | 자동 마감 결과 메일 발송 |
| **Infra** | Nginx · Docker · Docker Compose | HTTPS 요청 분기와 컨테이너 실행 |
| | GitHub Actions · GHCR | CI와 이미지 빌드 및 저장 |

---

# System Architecture

브라우저는 페이지, API, 실시간 연결에 같은 도메인을 사용합니다. Nginx가 요청 경로에 따라 Next.js 서버와 백엔드로 나눠 전달합니다.

```mermaid
flowchart TB
    Browser[브라우저] -->|HTTPS| Nginx[Nginx]
    Nginx -->|"페이지 및 /_next/"| NextApp[Next.js App Router]
    Nginx -->|"/api/v1/"| API
    Nginx -->|"/socket.io/"| Socket

    subgraph Backend[Node.js Backend]
        API[Express API]
        Socket[Socket.IO]
        Cron[node-cron]
    end

    API --> MySQL[(MySQL 8)]
    API --> Redis[(Redis 7)]
    Socket --> MySQL
    Cron --> MySQL
    API -->|투표 분석| Groq[Groq API]
    Cron -->|자동 마감 알림| Gmail[Gmail API]
```

Next.js는 화면을 렌더링하고, Express는 회원 인증과 캘린더별 권한 확인, 투표 저장을 처리합니다. 브라우저가 API를 호출하거나 Socket.IO에 연결할 때는 Next.js 서버를 거치지 않습니다.

---

## Backend Layer

```text

Route → Controller → Service → Repository → MySQL / Redis

```

- **Controller**: HTTP 요청과 응답 처리

- **Service**: 비즈니스 규칙과 유스케이스 조정

- **Repository**: SQL과 데이터 접근, 투표 전체 교체처럼 저장 단위가 명확한 트랜잭션 처리

- **Infrastructure**: 여러 저장소를 묶는 공통 트랜잭션 및 인프라

ORM 대신 `mysql2`를 사용해 SQL과 트랜잭션 흐름을 직접 제어합니다.

---

## Frontend Architecture

### Next.js App Router와 렌더링

Next.js는 홈의 서비스 소개와 약관처럼 모든 방문자에게 같은 내용을 빌드 시점에 HTML로 만듭니다. 홈의 **내 캘린더** 목록은 브라우저에서 로그인 상태를 확인한 뒤에 불러옵니다.

| 화면 | 경로 | 처리 방식 |
| --- | --- | --- |
| 홈 · 개인정보 처리방침 · 이용약관 | `/`, `/privacy`, `/terms` | 빌드 시 정적 렌더링 |
| 로그인 · 회원가입 · OAuth 콜백 | `/login`, `/signup`, `/auth/callback` | 요청 시 렌더링 후 브라우저에서 인증 처리 |
| 내 캘린더 · 새 캘린더 | `/calendars`, `/calendars/new` | 요청 시 렌더링 후 회원 세션 확인 |
| 캘린더 상세 · 참여 | `/c/[slug]`, `/c/[slug]/join` | 요청 시 렌더링 후 캘린더별 참가 세션 확인 |
| 기존 공유 링크 | `/calendar/[slug]` | 같은 캘린더의 `/c/[slug]/join`으로 307 리다이렉트 |

인증과 캘린더 화면에는 `Cache-Control: private, no-store`와 `noindex, nofollow`를 적용합니다. 개인별 캘린더와 투표 데이터는 브라우저가 Express API에서 가져옵니다.

### 캘린더 상세 화면의 역할 분리

1. 서버 컴포넌트인 [`page.tsx`](frontend/src/app/c/%5Bslug%5D/page.tsx)가 경로에서 캘린더 식별자 `slug`를 읽어 상세 화면에 전달합니다.
2. 클라이언트 컴포넌트인 [`CalendarDetailPage`](frontend/src/app/pages/calendar/detail/CalendarDetailPage.tsx)가 참가 세션을 확인하고 게스트 기록을 회원 계정과 연결하는 흐름을 관리합니다.
3. [`CalendarDetailWorkspace`](frontend/src/app/pages/calendar/detail/components/CalendarDetailWorkspace.tsx)가 투표 편집기와 현황, 참여자, 설정 탭을 구성합니다. 탭을 바꿀 때는 URL의 `tab` 값만 바꿔 저장 전 선택과 소켓 연결을 유지합니다.

`app`은 각 도메인이 `index.ts`로 공개한 기능을 조합합니다. 도메인끼리 직접 참조하지 않도록 인증·캘린더·참여·투표·분석 로직을 `domains` 아래에 분리했습니다. 공통 HTTP 클라이언트와 소켓 연결 코드, 범용 UI는 `shared`에 둡니다.

### 상태 관리와 실시간 갱신

다른 참여자가 투표하는 동안에도 내가 편집하던 날짜는 그대로 남아야 합니다. 이를 위해 서버에서 확인한 투표 현황과 저장 전 선택을 분리했습니다.

| 상태 | 관리 방식 |
| --- | --- |
| 캘린더·참여자·투표·공휴일 | TanStack Query 캐시 |
| 저장 전 폼·투표 선택 | 화면별 폼과 투표 편집기 |
| 투표율·후보 정렬·집계 | 캐시에서 계산 |
| 회원 인증·캘린더별 참가 세션 | 각각 `auth`와 `participant` 도메인에서 관리 |
| 접속 상태·온라인 사용자 | 상세 화면의 `useCalendarRealtime` 훅 |

[`useCalendarRealtime`](frontend/src/app/pages/calendar/detail/hooks/useCalendarRealtime.ts)은 상세 화면에서 캘린더별 소켓 연결을 관리합니다. 화면을 벗어나면 이벤트 리스너를 해제하고 연결을 종료합니다.

---

# Engineering Highlights

## 1. 동시 투표 데드락 개선과 이후 동시성 보강

초기 복수 투표 저장은 참가자의 기존 투표를 모두 삭제한 뒤 Bulk INSERT하는 구조였고, `date_option_id` 처리 순서도 고정되어 있지 않았습니다. 동시 요청이 겹치면서 DB 로그에 `Deadlock found when trying to get lock`이 발생했고, 20 VU 테스트에서 실패율이 60%까지 올라갔습니다.

당시에는 DB에 전달하기 전 `date_option_id`를 오름차순으로 정렬하고, 전체 `DELETE → INSERT` 방식 대신 Bulk UPSERT로 전환했습니다. 두 변경을 함께 적용한 뒤 동일 조건 테스트에서 실패율이 0%로 내려갔습니다.

| 지표   |   Before |       After |
| ------ | -------: | ----------: |
| 성공률 |      40% |    **100%** |
| 실패율 |      60% |      **0%** |
| p95    | 324.79ms | **139.8ms** |

이후 날짜별로 `available / maybe / unavailable` 상태를 저장하고, 한 요청이 참가자의 현재 선택 목록 전체를 교체하도록 기능이 확장되면서 저장 경로도 다시 보강했습니다. 현재 구현은 UPSERT에 의존하지 않고 명시적인 잠금 순서와 전체 트랜잭션 재시도로 동시성을 제어합니다.

```mermaid

flowchart TD

    A[투표 저장 요청] --> B[Transaction 시작]

    B --> C[Calendar FOR SHARE]

    C --> D[Participant FOR UPDATE]

    D --> E[Date Options ORDER BY id FOR SHARE]

    E --> F[권한 / 기간 / 날짜 상태 검증]

    F --> G[기존 Vote PK 조회]

    G --> H[기존 PK만 DELETE]

    H --> I[Bulk INSERT]

    I --> J[Commit]

    J --> K[Socket 이벤트 발행]

```

- 잠금 순서: **Calendar → Participant → Date Option → Vote**

- 같은 참가자의 투표 변경은 `Participant FOR UPDATE`로 직렬화

- 날짜 옵션은 `ORDER BY id FOR SHARE`로 고정된 순서로 접근

- 기존 투표는 PK를 먼저 조회한 뒤 해당 PK만 삭제해 넓은 범위의 DELETE 경합을 줄임

- `ER_LOCK_DEADLOCK` 발생 시 Rollback 후 **전체 트랜잭션을 최대 2회 재시도**

즉, 포트폴리오의 `정렬 + Bulk UPSERT`는 최초 데드락을 해결한 당시 개선 기록이고, 현재 코드는 기능 확장 이후 잠금 순서와 재시도까지 추가한 구조입니다.

---

## 2. 조회 성능 개선

참가자별 투표 현황 조회에서 날짜 옵션과 선택 투표를 반복 조회하던 구간을 `IN` 절 일괄 조회 후 `Map`으로 조립하도록 변경하고, 참가자별 `COUNT`는 별도 집계 쿼리로 분리했습니다.

개선 전후를 동일한 300 VU 조건에서 비교했습니다.

| 지표          |      Before |           After |
| ------------- | ----------: | --------------: |
| 평균 응답시간 |       1.10s |       **262ms** |
| p95           |       2.36s |       **742ms** |
| 처리량        | 111.7 req/s | **209.0 req/s** |

평균 응답시간은 약 **76% 단축**됐고, 처리량은 약 **87% 증가**했습니다.

> 초기 baseline에서는 평균 1.24s, p95 6.52s, 105.6 req/s도 관측했지만, 위 표는 현재 포트폴리오에서 설명하는 조회 구조 개선과 직접 대응되는 전후 테스트만 사용했습니다.

---

## 3. 회원 인증과 참가 인증 분리

로그인 여부와 특정 캘린더의 참여 권한은 서로 다른 개념입니다.

로그인하지 않은 게스트도 특정 캘린더에는 참여할 수 있고, 로그인 사용자라고 해서 모든 캘린더의 참가 권한을 가지는 것은 아닙니다.

```mermaid

flowchart LR

    User[사용자]

    User --> Main[Main Token]

    User --> Participant[Participant Token]

    Main --> MemberAuth[서비스 회원 인증]

    Participant --> CalendarAuth[특정 캘린더 참가 인증]

    CalendarAuth --> Guest[게스트 Participant]

    CalendarAuth --> MemberParticipant[회원 Participant]

    Guest -->|로그인 후 기록 연결| MemberParticipant

```

- Main Token: 서비스 회원 인증

- Participant Token: 특정 캘린더 참가 권한

- 게스트가 먼저 투표한 뒤 로그인해도 기존 참가 기록을 계정과 연결

- 수정·삭제·마감·강퇴는 토큰뿐 아니라 DB의 실제 소유 관계까지 재검증

---

## 4. 실시간 상태 동기화

서버는 투표 저장 트랜잭션을 커밋한 뒤 `voteUpdated` 이벤트로 최신 집계를 보냅니다. 클라이언트는 기존 투표 현황 캐시가 있으면 집계를 바로 반영하고, 캐시가 없으면 API로 조회합니다.

```mermaid

sequenceDiagram
    participant A as 사용자 A
    participant API as Express API
    participant DB as MySQL
    participant WS as Socket.IO
    participant B as 사용자 B

    A->>API: 투표 저장
    API->>DB: Transaction / Write
    DB-->>API: Commit
    API->>WS: 변경 이벤트 발행
    WS-->>B: voteUpdated (최신 집계)
    B->>B: TanStack Query 캐시 갱신 또는 무효화
    B->>API: 참여자 목록 등 필요한 데이터 재조회
    API->>DB: SELECT
    DB-->>API: 최신 상태
    API-->>B: 응답

```

연결이 끊겼다가 복구되면 캘린더와 참여자 목록, 투표 현황, 내 투표를 다시 조회해 놓친 변경을 반영합니다.

---

## 5. 날짜와 시간대

일정 서비스의 날짜와 서버 timestamp를 같은 값으로 처리하지 않습니다.

- 투표 날짜: KST 기준 `YYYY-MM-DD`

- 서버 Timestamp / Log: UTC

- 화면 표시: KST 변환

- 자정 및 날짜 변경 구간 테스트

UTC와 KST 혼용으로 발생할 수 있는 날짜 경계 오류를 회귀 테스트로 검증합니다.

---

## 6. LLM 기반 투표 분석

사용자의 자연어 질문을 LLM이 직접 DB 조회나 계산하도록 하지 않고, 제한된 `AnalysisPlan` JSON으로 변환한 뒤 서버의 결정적 분석 로직에서 실행합니다.

```mermaid

flowchart LR

    Q[사용자 질문] --> LLM[LLM: AnalysisPlan 생성]

    LLM --> Validate[Schema / Domain Validation]

    Validate --> Engine[Read-only 분석 엔진]

    Engine --> Result[결과 생성]

```

- LLM은 DB에 직접 접근하지 않음

- 허용된 분석 범위만 Schema와 도메인 검증으로 제한

- 참가자 닉네임은 alias로 치환한 뒤 LLM에 전달

- 사용자 질문 내부의 역할 변경·지시 무시 요청을 신뢰하지 않도록 Prompt Injection 완화 규칙 적용

- 참가자·캘린더 단위 Rate Limit 적용

- Groq Strict JSON 생성 실패 시 JSON Object 방식으로 1회 재시도하고, 최종 결과는 서버 Schema로 검증

- 실제 집계·필터링·순위 계산은 서버 코드가 수행하며, 동일한 검증 계획과 투표 스냅샷에는 같은 집계 결과를 반환

LLM은 질문을 분석 계획으로 구조화하고 일부 결과를 자연어로 표현합니다. 실제 투표 집계·필터링·순위 계산과 최종 데이터 검증은 서버가 수행합니다.

---

# Test

서비스에서 실제로 깨질 가능성이 높은 경계를 중심으로 테스트합니다.

### Frontend

| 검증 | 확인하는 내용 |
| --- | --- |
| 타입 검사 | App Router의 라우트 타입 생성 후 TypeScript 검사 |
| Vitest | 회원·게스트 세션, 투표 편집과 집계, 히트맵, 후보 순위, 실시간 캐시 갱신 |
| [Next.js 스모크 테스트](frontend/scripts/smoke-standalone.mjs) | 빌드한 standalone 서버를 실행해 홈 HTML과 JS·CSS, 인증·캘린더 화면의 캐시 정책, 기존 링크의 307 응답, 없는 경로의 404 응답 확인 |

### Backend

- 인증 / 권한

- Calendar / Participant / Vote Service

- MySQL Transaction

- Redis

- HTTP API

- Socket.IO

- 날짜 / 시간대 처리

### Load Test

k6를 사용해 동시 투표, 조회, 쓰기, Socket 부하를 검증했습니다. 아래 수치는 백엔드의 투표 저장과 조회 로직을 개선할 당시 측정한 결과입니다.

| Test                     |      Before |           After |
| ------------------------ | ----------: | --------------: |
| 동시 투표 성공률 / 20 VU |         40% |        **100%** |
| 조회 평균 / 300 VU       |       1.10s |       **262ms** |
| 조회 p95 / 300 VU        |       2.36s |       **742ms** |
| 조회 처리량 / 300 VU     | 111.7 req/s | **209.0 req/s** |

---

# CI와 이미지 빌드

GitHub Actions에서 프론트엔드 타입 검사와 Vitest를 실행하고, 백엔드는 MySQL과 Redis를 실행한 상태에서 테스트합니다. 두 작업이 통과하면 세 가지 Docker 이미지를 빌드합니다.

| 이미지 | 역할 |
| --- | --- |
| `frontend` | Nginx가 HTTPS 요청을 받아 경로에 따라 Next.js 또는 백엔드로 전달 |
| `next` | Next.js standalone 서버가 페이지와 정적 자산 제공 |
| `backend` | Express API, Socket.IO, 정기 작업 실행 |

Next.js 이미지를 빌드할 때 컨테이너 안에서 standalone 서버를 띄워 스모크 테스트를 실행합니다. `main`에 반영된 커밋의 이미지는 커밋 SHA를 태그로 붙여 GHCR에 저장합니다.

---

# Security

- 회원 Access Token / Participant Token / Refresh Token 분리

- Refresh Token HttpOnly Cookie

- Redis 기반 Refresh Token 폐기 관리

- 서버 측 권한 재검증

- Socket 재입장 시 참가자·캘린더·토큰 재검증

- 강퇴된 참가자의 Socket 연결 정리

- Rate Limit

- Joi Validation

- Helmet

- CORS

- Request Size Limit

- LLM 입력 시 참가자 닉네임 alias 처리

- LLM 출력 Schema 검증 및 허용된 분석 연산만 실행

- AI 질문 API에 참가자·캘린더 단위 Rate Limit 적용

- Secret 환경변수 관리

---

# Automatic Operations

```mermaid

flowchart LR

    VoteEnd[투표 기간 종료] --> Close[자동 마감]

    Close --> Mail[Gmail 설정 시 방장에게 결과 메일 발송]

    Retention[보관 기간 종료] --> Cleanup[캘린더 자동 정리]

    December[매년 12월] --> PublicAPI[공공데이터 API]

    PublicAPI --> Holiday[다음 연도 공휴일 동기화]

```

자동 작업에서도 일반 API와 동일하게 필요한 트랜잭션과 데이터 정합성 규칙을 적용합니다.

Gmail API가 설정된 환경에서는 캘린더 자동 마감 후 투표 결과와 참여자 수를 정리해 방장에게 안내 메일을 발송합니다. 메일 발송 실패는 캘린더 마감 처리와 분리됩니다.

---

# Project Structure

```text
Calendar_project/
├─ frontend/
│  ├─ src/
│  │  ├─ app/
│  │  │  ├─ layout.tsx        # 공통 레이아웃과 메타데이터
│  │  │  ├─ page.tsx          # 홈
│  │  │  ├─ calendars/        # 목록과 생성
│  │  │  ├─ c/[slug]/         # 캘린더 상세와 참여
│  │  │  ├─ pages/            # 여러 도메인을 조합하는 화면
│  │  │  ├─ providers/        # 인증과 TanStack Query
│  │  │  └─ guards/           # 참가 세션 확인
│  │  ├─ domains/             # auth, user, calendar, participant, vote, analysis
│  │  └─ shared/              # HTTP, Socket.IO, 공통 UI
│  ├─ scripts/                # Next.js standalone 스모크 테스트
│  ├─ nginx/
│  └─ docs/
├─ back-end/
│  ├─ src/
│  │  ├─ routes/
│  │  ├─ controllers/
│  │  ├─ services/
│  │  ├─ repositories/
│  │  ├─ middlewares/
│  │  ├─ sockets/
│  │  ├─ infrastructure/
│  │  ├─ models/
│  │  └─ __tests__/
│  └─ docker-compose.ci.yml
└─ .github/workflows/
```

---

## 설계 원칙

- DB를 최종 상태의 기준으로 사용

- Socket.IO로 투표 집계를 갱신하고 재접속 시 API로 최신 상태 확인

- 회원 인증과 캘린더 참가 인증 분리

- 트랜잭션 경계는 변경 범위에 맞춰 Service의 공통 TransactionManager 또는 저장 단위가 명확한 Repository에서 명시적으로 관리

- SQL과 데이터 접근 책임은 Repository에 배치

- 운영 서버에서는 검증된 Docker Image만 실행

- 성능 개선은 부하 테스트 결과로 검증

---

## 상세 문서

- [Frontend README](frontend/README.md) — Next.js 로컬 실행과 테스트
- [Frontend Architecture](frontend/docs/FRONTEND_ARCHITECTURE.md) — 프론트엔드 구조와 상태 관리
- [Frontend Contracts](frontend/docs/FRONTEND_CONTRACTS.md) — 인증, API와 실시간 이벤트 처리
- [Backend README](back-end/README.md) — API, 인증과 백엔드 처리 구조
- [Benchmark Results](docs/benchmarks/k6-results.md) — k6 테스트 조건과 성능 개선 전후 결과
