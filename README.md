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

`api/vote.ts`(제출/취소), `api/votes.ts`(결과 집계)는 Vercel 서버리스 함수입니다. `docker compose`로 띄우는 건 투표 API가 응답하지 않습니다.