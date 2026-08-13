# file-naming-convention-vote

파일 명명규칙 작성 가이드를 직접 눌러보면서 구성요소·순서를 정해볼 수 있는 데모입니다.

## 로컬 실행 (Docker)

```bash
docker compose up -d --build
```

`http://localhost:47823` 접속. 소스를 고치면 볼륨 마운트로 바로 반영됩니다.

## 단일 파일 빌드 (오프라인 배포용)

npm/Docker 없이 그냥 열어볼 수 있는 HTML 파일 하나로 빌드합니다.

```bash
docker compose exec web npm run build
```

`dist/index.html` 하나만 복사해서 전달하면, 더블클릭으로 바로 열립니다 (서버/네트워크 불필요).

## 투표 기능

`api/vote.ts`(제출/취소), `api/votes.ts`(결과 집계)는 Vercel 서버리스 함수입니다. `docker compose`로 띄우는 건 프론트(Vite dev server)만이라 이 모드에서는 투표 API가 응답하지 않습니다.

저장소는 `api/_lib/store.ts`에서 Redis(Upstash) 연결 여부를 자동 감지합니다.

- **Redis 연결됨** (Vercel에 Storage 연결 시 자동 주입되는 `KV_REST_API_URL`/`KV_REST_API_TOKEN` 또는 `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` 환경변수가 있으면) → 실제 투표 저장
- **없으면** → 로컬 파일(`.data/votes.json`)에 저장 (로컬 개발 전용, Vercel 배포 환경에서는 파일시스템이 읽기 전용이라 동작하지 않음)

Vercel 대시보드 → 프로젝트 → Storage 탭에서 Redis(Upstash) 데이터베이스를 연결하면 환경변수가 자동으로 주입되고, 재배포하면 투표가 정상 동작합니다.

로컬에서 투표까지 테스트하려면 Vercel CLI가 필요합니다.

```bash
npx vercel login   # 최초 1회, 브라우저/이메일 인증
npx vercel link    # 이 프로젝트를 Vercel 프로젝트에 연결 (최초 1회)
npx vercel dev      # 프론트 + api/ 를 한번에 로컬 실행
```