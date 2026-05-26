# 스마트 온실 모델링 과제 공유 플랫폼

Next.js와 Supabase를 사용해 학생이 농업 서비스 과제를 카드 형태로 업로드, 공유, 열람할 수 있는 웹 플랫폼입니다.

## 기능
- 로그인 후 과제 업로드 (제목, 설명, 외부 링크)
- 카드 그리드로 전체 과제 보기
- 카드 클릭 시 외부 서비스로 이동
- 본인이 올린 카드만 수정/삭제 가능
- 외부 방문자는 로그인 없이 메인 화면 보기 가능
- 학교 도메인 기반 로그인 제한

## 빠른 시작 (로컬)
1. Node.js 설치
2. `npm install`
3. `.env.local` 생성 후 `.env.example` 값 복사
4. `npm run dev`
5. 브라우저에서 `http://localhost:3000` 접속

## GitHub 저장소 초기화
```bash
git init
git add .
git commit -m "Initial commit: agriculture assignment sharing platform"
git remote add origin https://github.com/YOUR_USERNAME/agri-service-share.git
git branch -M main
git push -u origin main
```

## Vercel 배포
1. [Vercel](https://vercel.com)에 GitHub 계정으로 로그인
2. "Add New..." → "Project" 선택
3. GitHub 저장소 임포트
4. 환경 변수 설정:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. "Deploy" 클릭

## GitHub Actions CI/CD
- 자동 빌드/테스트: `.github/workflows/build.yml`에 설정됨
- main 브랜치에 푸시할 때마다 자동 실행

## 실행
1. 환경 변수 설정
2. `npm install`
3. `npm run dev`

## 환경 변수
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (서버 측 작업 사용, 개발 단계에서만)

## 로컬 실행
1. Node.js가 설치되어 있어야 합니다.
2. `npm install`
3. `.env.local` 파일을 생성하고 `.env.example` 값을 복사합니다.
4. `npm run dev`

## 학교 도메인 로그인
- `app/login/page.tsx`에서 `@o.cnu.ac.kr` 도메인을 허용하도록 검증합니다.
- 실제 학교 도메인에 맞게 `allowedDomain` 값을 수정하세요.

## Supabase 테이블 스키마 예시
```sql
create extension if not exists "uuid-ossp";

create table if not exists assignments (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text not null,
  link text not null,
  author_email text,
  created_at timestamp with time zone default now()
);
```

## Row Level Security 설정
```sql
alter table assignments enable row level security;

create policy "Allow select for authenticated users"
  on assignments
  for select
  using (auth.role() = 'authenticated');

create policy "Allow insert for authenticated users"
  on assignments
  for insert
  with check (auth.role() = 'authenticated' and author_email = auth.email());

create policy "Allow update/delete for owner"
  on assignments
  for update, delete
  using (author_email = auth.email())
  with check (author_email = auth.email());
```

## 기능
- 로그인 후 과제 업로드 (제목, 설명, 외부 링크)
- 카드 그리드로 전체 과제 보기
- 카드 클릭 시 외부 서비스로 이동
- 본인이 올린 카드만 수정/삭제 가능
- 외부 방문자는 로그인 없이 메인 화면 보기 가능

## 확장
- Supabase Auth를 학교 도메인 제한과 SSO로 구성
- RLS(Row-Level Security)로 학생 업로드 권한 강화
