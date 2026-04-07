# ProfitLab — Project Constraints

## Overview
보유 SKU의 원가/판매가/플랫폼 수수료/할인율을 입력해 실제 프로핏을 계산·정렬·시각화하는 웹앱. 세트 시뮬레이션 및 판매량 그래프 포함.

## Stack (lock — 변경 시 사전 논의)
- Next.js 15 (App Router) + TypeScript (strict)
- Tailwind CSS v4
- Zustand — UI/시뮬레이터 상태 전용
- Supabase — Postgres + Auth(email+password) + Storage(`sku-images`)
- TanStack Query — 서버 데이터 fetching
- Recharts — 차트
- react-hook-form + zod — 폼/검증
- papaparse — CSV 임포트
- 패키지 매니저: **npm**
- 배포: Vercel

## 코딩 규칙
- **No `any`**. DB 타입은 `supabase gen types typescript`로 자동 생성해 `lib/types.ts`에 둔다.
- **서버/클라이언트 경계**: 데이터 fetching은 가능한 Server Component에서. mutation·실시간 계산·인터랙션만 `"use client"`.
- **Zustand는 UI/시뮬레이터 상태 전용**. 서버 데이터를 Zustand에 넣지 말 것.
- **profit 계산은 `lib/profit.ts` 순수함수에만 존재**. 컴포넌트에서 직접 산수 금지(테스트 가능성 보장).
- **Supabase 접근은 `lib/supabase/{client,server,middleware}.ts` 래퍼를 통해서만**.
- **RLS 항상 ON**. 모든 테이블은 `user_id = auth.uid()` 정책.
- **돈 단위는 정수(원)**. float 금지. 퍼센트는 0~1 소수.
- **이미지**는 Supabase Storage 업로드 후 public URL만 DB에 저장.
- 파일 경로 alias: `@/*`.

## 디렉토리
```
app/                Next.js App Router
  (auth)/login
  (app)/{skus,sets,platforms}
components/{ui,sku,set,profit,charts}
lib/{profit.ts,supabase/*,types.ts,utils.ts}
stores/{useSimulatorStore,useFilterStore}
supabase/migrations/
```

## 작업 원칙
- 요청받지 않은 기능/리팩터/추상화 추가 금지.
- 새 의존성 추가 전에 기존 스택으로 가능한지 확인.
- 사용하지 않는 코드는 남기지 말 것.
- 변경 후 `npm run lint && npx tsc --noEmit` 통과해야 함.
- 테스트는 `npm test` (vitest), `lib/profit.ts`는 항상 테스트 유지.
