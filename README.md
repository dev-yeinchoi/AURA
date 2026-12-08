# AURA — AI 보조 의사결정 연구 웹앱

Explanation Type × Authority Cue × Task Risk가 신뢰와 행동적 의존에 미치는 영향을 살펴보는 실험 웹앱입니다.

## 실행

```sh
npm install
npm run dev
```

- 참가자 시작 화면: http://localhost:3000
- 화면 확인용 데모: [aura.yeinchoi.com/demo](https://aura.yeinchoi.com/demo) — DM-001~DM-006과 전화번호 뒤 4자리 확인, 연구 DB 저장 없음
- 개발용 전체 흐름: http://localhost:3000/preview
- 주소창에는 **`localhost`**를 사용하세요. `192.168.x.x` 같은 네트워크 주소는 Next.js의 개발용 스크립트 보호 때문에 로딩 화면에서 멈출 수 있습니다. 3000번 포트가 사용 중이면 터미널의 `Local:` 뒤에 표시된 포트를 사용하세요.
- 이전 미리보기 응답이 보이면 화면 아래 **처음부터** 버튼으로 새로 시작하세요.
- `npm run typecheck`: 타입 검사
- `npm run test`: 자극 계산·reliance·단계 잠금 검증
- `npm run test:browser`: 실행 중인 로컬 서버와 Chrome에서 브라우저 검증
- `npm run build`: 배포용 빌드

## 구현 상태

| 구분 | 상태 |
| --- | --- |
| 기술 | Next.js + TypeScript, Supabase, Vercel 사용 확정 |
| 디자인 원본 | [Figma 화면 디자인](https://www.figma.com/design/5ogQmEK8OAeeZ82UbKo65U/XAI---Power-Distance?node-id=355-2) |
| 기기 | PC·노트북 브라우저. Figma 기준 1440×900, 좁은 화면은 줄바꿈·스크롤 적용 |
| 설문 | PPD15 다음 NCS-6 6문항, 라운드별 이해도 확인 1문항, 상황 인식4/Trust3/사후 설문 |
| 실험 흐름 | 두 라운드 전체 화면, 초기·최종 응답 분리, 제출 단계 잠금, 파일럿 서버 배정과 같은 브라우저 이어하기 |
| 파일럿 운영 | [aura.yeinchoi.com](https://aura.yeinchoi.com)에 코드+전화번호 뒤 4자리·마스킹 정보 확인, 온라인 동의, 서버 조건 배정, 문항별 응답·직원별 판단·화면별/전체 시간·자유 응답 저장을 연결. 본실험 운영은 별도 검증 전 |
| 연구 문서 | 사용자가 지정한 기존 설명문·동의서를 비공개 Supabase Storage에 등록. 공개 저장소·Vercel 배포 파일에는 포함하지 않음 |

> `/demo`는 배포 환경에서도 열리는 화면 확인 경로입니다. `DM-001`~`DM-006`은 각 조건으로 고정되며, 전화번호 뒤 4자리 `0031` 입력 후 마스킹된 본인 정보 확인을 거쳐 설명문·동의서 화면으로 이동합니다. 입력과 동의 선택은 해당 브라우저 탭에만 임시 저장되며 연구 DB에 보내지 않습니다. 두 PDF는 비공개 Storage에서 서버가 제공하므로 데모 코드로 접근하는 사람에게 내용이 보입니다. `/preview`는 개발 환경에서만 열리고 입력은 연구 데이터가 아닙니다. `/study`에서는 파일럿 참가자가 코드와 전화번호 뒤 4자리를 대조하고 마스킹된 본인 정보를 확인한 뒤 한 화면에서 참여 여부를 선택합니다. 기존 설명문·동의서는 링크로 제공하지만 PDF 열람은 필수 단계가 아닙니다. 서버에 참여 수락 기록이 저장되어야 실험이 열립니다. 익명화된 연구자료의 학술적 공개 여부는 별도 선택 항목이며, 미선택은 `NULL`, 동의·비동의는 각각 `true`·`false`로 기록합니다. 과제 전체 시간은 파일럿 시작 버튼부터 종료까지이고 동의 화면의 경과시간은 별도 저장됩니다.

## 최신 연구 결정

- 2026-11-09 추가: 사전 설문 제목은 `사전 설문(1)`/`사전 설문(2)`입니다. 시나리오·AI 정보의 각 30초 잠금은 별개이며 남은 초는 비활성 버튼에 표시합니다. 이해도 선택지는 2×2이고 오답도 진행합니다. FI+Case 유사 사례는 접기/펼치기이며 파일럿은 직원·펼침 여부·시각을 DB에 남깁니다. 첫·최종 판단 응답 수는 선택 버튼 아래에 표시합니다. AI 추천 상단의 Authority Cue를 쿨 핑크로 강조하고 하단에 오류 가능성 문구를 둡니다. Figma G1~G6 화면에도 같은 색을 반영했습니다.
- 2026-11-09 후속: Authority Cue 아이콘도 앱·Figma G1~G6에서 `#9F3679`입니다. FI 및 FI+Case 범례에는 양수/음수/절댓값의 의미를 똑같이 안내합니다. NCS-6 선택지는 숫자 없이 다섯 단계 모두 한글로 표시합니다. 마지막 자유서술은 `선택`이며 빈 응답으로도 완료할 수 있습니다. 첫 화면의 데모 링크·안내는 제거했고, 참가자 번호 예시는 `MT-001`입니다.
- 이해도 오답도 다음 화면으로 진행하며, 정오답은 참가자에게 표시하지 않습니다. 선택지 원응답과 별도 정오답·응답 시간·라운드/Risk를 저장합니다. 오답을 자동 제외 기준으로 사용하지 않으며, 정답자만의 민감도 분석은 연구자 조회 시 선택할 수 있습니다.
- 짧은 노트북 화면은 본문 한 영역을 스크롤하고 상단 진행 안내·하단 행동 버튼을 계속 보여줍니다. 시나리오 부분별 방문과 유사 사례 직원별 펼침/접힘·열람 횟수·열린 시간은 별도 DB 표에 기록합니다.

- 6개 참가자 간 조건과 4개 Risk×A/B 순서를 사용합니다. 본 실험에서는 서버에서 균형 무작위 배정해야 합니다. 미리보기는 화면 점검을 위해 조건을 직접 선택합니다.
- 라운드당 직원12명. 정답상 배정5명/AURA추천5명이지만 참가자 선택 인원에는 제한이 없습니다. TP3/FP2/TN5/FN2입니다.
- 직원은 첫 판단·최종 판단에서 01~12 순서로, AURA 정보 화면에서는 추천 먼저·번호순으로 표시합니다. 첫·최종 판단에는 각각 6분, AURA 정보에는 로딩 10초가 끝난 뒤 3분의 남은 시간을 표시합니다. AURA 정보는 최소 30초 확인해야 하며, 시간이 끝나도 자동 제출하지 않습니다. 최종 판단은 빈 선택에서 시작합니다. 정답·점수는 종료 후에도 표시하지 않습니다.
- **High Risk는 사용자가 확인한 현재 Figma 설명문**을 사용합니다. 예산 관리 총괄팀 배정, 결정자 성과평가·기회와 회사 손실, 결정자 책임 기록을 포함합니다. 이전 직원 피해 중심 초안을 대체합니다.
- Low/High 시나리오 원문 5문단을 앞 2문단과 뒤 3문단으로 나눠 상자 안에서 이동합니다. 두 부분을 열고 시나리오 진입 후 30초가 지나야 이해도 확인으로 진행합니다. 두 번째 라운드 시작에는 독립된 과제 안내 팝업이 표시됩니다.
- 이해도 확인 정답은 Low 2번(사내 동아리 운영진), High 3번(사내 중요 프로젝트 예산 관리 역할 배정)입니다. 원응답을 저장하며 오답이어도 실험을 계속 진행합니다. 분석 제외 기준은 아직 정하지 않았습니다. NCS-6도 원응답을 저장하고 3·4번을 `6 - 원점수`로 역채점합니다.
- **유사 사례는 ‘당시 담당자의 최종 결정’만 표시**합니다. 사례의 AURA 판단·규칙상 결과는 표시하지 않습니다. 사례 FI와 네 특성값은 유지합니다.
- 직원24명/사례32개 수치 v2는 파일럿 검토용입니다. 사례 표시 v3의 `historicalDecision`은 가상 담당자 결정이며, 초안에서는 각 사례의 규칙상 결과와 일치하도록 설정했습니다. 실제 사람의 관측 응답이 아닙니다.
- 파일럿은 본 분석과 분리합니다. 최종 표본·제외 기준·채점은 이후 확정합니다.

## 확인한 내용

2026-11-09 후속 변경은 타입 검사·배포용 빌드, 실험 규칙 테스트 10개, 전체 흐름·6조건·데모 계정·본인 확인·낮은 노트북 화면의 브라우저 테스트 5개를 통과했습니다. 합성 참가자 1명의 API→원격 DB 검증으로 NCS 원점수·역채점, 시나리오 부분별 방문, 오답 이해도 응답, 직원별 사례 반복 열람, 조건 준수/RAIR·RSR 조회, 빈 자유서술 완료를 확인하고 합성 기록만 정리했습니다. 기존 DB 판단 144행과 분석 뷰의 결과도 독립 계산으로 대조했습니다.

## 자료와 다음 연결 작업

| 파일 | 역할 |
| --- | --- |
| [AGENTS.md](AGENTS.md) | 연구 설계·확정 사항·Codex 작업 기준 |
| [Figma 원문](src/content/figma-source.json) | 화면 ID와 문항·선택지·시나리오 원문 |
| [수치 자료](src/content/stimuli-v2.json) | 직원/사례의 특성값·기여도·결과 및 표시 버전 |
| [노션용 명세](exports/AURA_배정_판단_설명_명세_노션.md) | 이전 수치안 검토용 내보내기. 최신 표시 변경은 AGENTS 우선 |

본실험 전 필요한 결정: 채점·제외 기준, 개인정보 보관·접근 설정, 다른 브라우저 재접속 방식입니다. 기본 정보 화면에는 나이 항목이 없어 임의로 추가하지 않았습니다. Figma의 문항 오탈자도 그대로 보존했습니다.

### Supabase 프로젝트 생성 설정

| 생성 화면 항목 | AURA 권장 입력 |
| --- | --- |
| Organization | 기존 `My Research (FREE)` 선택 |
| GitHub (optional) | 생성 단계에서는 연결 생략. DB 스키마 변경을 코드로 관리할 준비가 되면 별도로 연결 |
| Project name | `aura-research` |
| Database password | 자동 생성한 강한 비밀번호를 비밀번호 관리자에 보관. Git·문서·채팅에 붙여 넣지 않음 |
| Region | `Need a specific region?`에서 `Northeast Asia (Seoul)` 선택. `Auto`는 사용하지 않음 |
| Enable Data API | 켬. 이후 `supabase-js`를 쓰는 서버 API에서 필요한 테이블만 접근 |
| Automatically expose new tables | 끔. 필요한 테이블과 권한만 명시적으로 설정 |
| Enable automatic RLS | 켬. 공개 스키마의 새 테이블에 자동 적용하고, 실제 정책·권한도 별도로 확인 |
| Advanced Configuration | 지금은 기본값 유지 |

> `aura-research` 프로젝트는 서울 리전에 생성됐고 테이블·접근 제한·PIN 인증 구조를 2026-11-02에 적용했습니다. 서버 전용 키와 [클라이언트](src/lib/supabase-admin.ts) 연결은 확인했습니다. 파일럿 응답은 `/study`에서 저장하며 모집 개인정보는 아래 별도 표에 분리합니다.

### DB 초기 구조 적용

테이블·제약·접근 제한은 [행동 로그](supabase/migrations/20261109030000_behavioral_logs.sql), [분석 뷰](supabase/migrations/20261109040000_analysis_views.sql), [최신 인증·사례 열람](supabase/migrations/20261109010000_identity_and_case_expansion.sql), [초기 스키마](supabase/migrations/20261102000000_initial_experiment_schema.sql), [PIN·세션 스키마](supabase/migrations/20261102010000_participant_pin_sessions.sql), [재발급 시 세션 취소](supabase/migrations/20261102020000_revoke_sessions_on_pin_reissue.sql), [NCS·이해도 확인](supabase/migrations/20261109000000_ncs_attention_check.sql)에 있습니다. 원격 DB에 적용한 뒤 조회를 확인했습니다. Publishable key로 `participants`·`survey_answers`를 조회하면 401, 비공개 모집 스키마를 조회하면 406을 반환합니다. **다른 프로젝트에 같은 구조를 재현할 때** 다음 순서로 적용합니다.

```sh
cd /Users/yein/Developer/projects/aura
npx supabase login
npx supabase link --project-ref <Project URL의 supabase.co 앞부분>
npx supabase db push --dry-run
npx supabase db push
```

`link` 과정에서 DB 비밀번호를 묻는다면 로컬 터미널에만 입력합니다. `db push --dry-run`은 적용할 마이그레이션 목록을 확인하는 단계이며 SQL 실행 검증은 실제 적용과 이후 스키마 조회로 확인해야 합니다. `supabase db reset --linked`는 원격 DB를 지우므로 사용하지 않습니다. 모집 정보는 현재 Supabase 대시보드의 `private.recruitment_applications`에 직접 입력합니다. 로컬 DB 검증은 Docker가 실행 중이지 않아 아직 하지 못했습니다.

### 참가자 코드와 전화번호 뒤 4자리

`PT-001`/`MT-001` 코드와 **해당 코드에 연결된 모집 신청의 휴대전화 뒤 4자리**가 일치해야 합니다. 성공하면 이름·전화번호 일부를 가려 표시하고, 참가자가 본인 정보가 맞다고 누른 뒤 8시간 HttpOnly 세션을 발급합니다. 5회 실패하면 15분 잠깁니다. 모집 신청은 `private.recruitment_applications`에 두며 실험 응답 테이블에는 전화번호를 복사하지 않습니다. 기존 PIN 인증 스키마는 이력으로 남지만 현재 로그인에 사용하지 않습니다.

```sh
cd /Users/yein/Developer/projects/aura
npm run participant:issue -- pilot <모집 신청 UUID>
npm run participant:issue -- main <모집 신청 UUID>
npm run participant:issue -- --link PT-001 <모집 신청 UUID>
npm run pilot:report
```

위 명령은 **진행자만** 실행합니다. 기존 참가자는 `--link`로 모집 신청과 연결해야 새 방식으로 로그인할 수 있습니다. 신규 참가자는 발급 때 연결합니다. 참가자는 `/`에서 확인을 마친 뒤 `/study`에서 동의를 선택합니다. `DM-001`~`DM-006`과 전화번호 뒤 4자리 `0031`을 입력하고 마스킹된 본인 정보를 확인하면 각각 G1~G6 데모를 엽니다. 데모 응답은 연구 DB에 저장하지 않습니다. 본실험용 `main` 발급은 아직 운영하지 않습니다.

### 실제 운영 데이터 설계 초안 (ERD)

`/preview`의 브라우저 저장은 아래 DB 구조를 구현한 것이 아닙니다. 실제 운영에서는 모든 응답을 서버에서 참가자 UUID에 연결하고, 참가자 코드만 화면에 보여줍니다.

```mermaid
erDiagram
  recruitment_applications o|--o| participants : 참여시연결
  participants ||--|| assignments : 배정
  participants ||--o| participant_credentials : PIN
  participants ||--o{ participant_sessions : 세션
  participants ||--o{ rounds : 수행
  participants ||--o{ page_visits : 방문
  participants ||--o| consent_records : 동의선택
  study_documents ||--o{ consent_records : 확인한문서
  participants ||--o{ survey_answers : 응답
  participants ||--o{ decisions : 판단
  stimulus_sets ||--o{ assignments : 사용
  rounds ||--o{ decisions : 포함
  rounds ||--o{ page_visits : 포함
```

`recruitment_applications`는 Data API에 공개하지 않는 `private` 스키마에, 나머지는 연구 응답용 테이블에 둡니다. `survey_answers` 중 PPD·기본 정보·사후 설문은 라운드가 없으므로 `round_no = NULL`입니다. 위 그림에서 `rounds`와 `survey_answers`를 필수 관계로 연결하지 않은 이유입니다.

| 테이블 | 한 행의 의미 | 주요 저장 항목 |
| --- | --- | --- |
| `private.recruitment_applications` | 모집 신청 1건 | 연락처·생년월일(필요한 경우)·예약 일시·신청 상태·선택적 참가자 연결. 연구 응답과 접근 권한을 분리 |
| `participants` | 참가자 1명 | 내부 UUID, 표시 코드, `pilot/main` 구분, 진행 상태, 온라인 동의 시각·문서 버전, 시작·완료 시각 |
| `study_documents` | 동의 문서 버전 1개 | 비공개 PDF 경로·각 PDF의 SHA-256 해시·현재 사용 여부 |
| `consent_records` | 참가자의 참여 선택 1건 | 수락/거절, 자료 공개 선택(동의/비동의/미선택), 문서 버전·해시, 선택 시각, 설명문·동의서 경과시간 |
| `participant_credentials` | 참가자별 현재 PIN 1개 | PIN 해시·만료·사용 시각·실패 횟수·잠금 시각. 원문 PIN은 저장하지 않음 |
| `participant_sessions` | 로그인 세션 1개 | 임의 토큰의 해시·참가자·만료·취소 시각. 쿠키 원문은 저장하지 않음 |
| `assignments` | 참가자별 1회 배정 | Authority Low/High, Explanation None/FI/Case, 네 가지 라운드 순서 중 하나, 자극 자료 버전, 배정 시각 |
| `rounds` | 참가자의 Risk 라운드 1개 | 1/2번 라운드, Low/High, 직원 묶음 A/B, 시작·종료 시각 |
| `page_visits` | 화면에 들어올 때마다 1행 | 화면 이름, 라운드, 진입·이탈·마지막 접속 시각, 실제 보이는 동안의 시간 `active_ms`, 전체 경과 `wall_ms`, 이탈 사유. 재방문은 새 행 |
| `survey_answers` | 설문 문항별 응답 1개 | 문항 묶음, 선택적 라운드 번호, 원본 Figma 문항 ID, 숫자 선택 또는 자유서술, 답변 시각. 수정 전 선택 이력은 필요할 때만 추가 |
| `decisions` | 직원 1명에 대한 한 단계의 확정 판단 | 라운드, 직원 ID, `initial/final`, 배정 1·보류 0, 선택·제출 시각. AURA 판단·정답은 자극 버전으로 연결 |
| `stimulus_sets` | 고정된 실험 자료 버전 1개 | 직원·유사 사례 수치와 AI 판단·정답·FI 값의 원본, 버전, 해시 |

**표기:** `PK`는 각 행을 구별하는 고유값, `FK`는 다른 테이블의 행을 가리키는 연결값입니다. 아래 컬럼은 적용된 DB 구조를 쉽게 설명한 것입니다. 실제 컬럼명과 제약은 마이그레이션 파일이 기준입니다.

#### 1. `participants` — 참가자 기본 기록

| 컬럼 | 뜻과 예시 |
| --- | --- |
| `id` (PK, UUID) | 시스템 내부 식별자. `PT-001` 같은 표시 코드와 별도로 생성합니다. 모든 응답을 연결하는 기준입니다. |
| `participant_code` (고유) | 참가자가 입력하는 코드. 파일럿 `PT-001`, 본 실험 `MT-001`처럼 중복 없이 발급합니다. |
| `phase` | `pilot` 또는 `main`. 코드 앞글자와 별도로 저장해 파일럿 자료를 분석에서 확실히 분리합니다. |
| `status` | 발급됨·진행 중·완료·중단·참여 거절 중 현재 상태. 재접속과 완료 여부 판단에 사용합니다. |
| `consent_document_version` | 동의 화면에서 제공된 PDF 두 파일의 해시로 만든 버전. 실제 열람 여부를 뜻하지는 않습니다. |
| `online_consent_confirmed_at` | 참가자가 화면에서 참여에 동의한 시각. 거절하면 비어 있습니다. |
| `paper_consent_confirmed_at` | 이전 서면 동의 방식의 기록용 컬럼. 온라인 동의 시작 조건에는 쓰지 않습니다. |
| `started_at`, `completed_at` | 실험 시작·완료 시각. 둘의 차이는 전체 **경과 시간**이며, 중도 종료면 `completed_at`은 비어 있습니다. |
| `created_at` | 코드가 발급되어 행이 생성된 시각. |

모집 단계의 이름·연락처·예약 정보는 이 실험 응답 테이블에 넣지 않습니다. 참가자와 연결해야 할 때는 표시 코드 대신 내부 UUID를 사용하고, 분석 자료에는 연락처 연결 정보를 내보내지 않습니다.

`participant_credentials`와 `participant_sessions`는 인증용 별도 테이블입니다. 브라우저의 공개 키에는 접근 권한이 없으며 연구 분석 자료에도 포함하지 않습니다.

| 인증 테이블·컬럼 | 뜻 |
| --- | --- |
| `participant_credentials.participant_id` | PIN이 발급된 참가자의 내부 UUID. 참가자별 현재 PIN 1개만 둡니다. |
| `pin_digest`, `pin_expires_at`, `pin_used_at` | PIN을 서버에서 변환한 값, 만료 시각, 사용 시각. 원문 PIN은 저장하지 않습니다. |
| `failed_attempts`, `locked_until`, `issued_at` | 잘못 입력한 횟수, 잠금 종료 시각, 최근 발급 시각. |
| `participant_sessions.token_digest`, `participant_id` | 브라우저 쿠키의 임의 토큰을 변환한 값과 해당 참가자. |
| `created_at`, `expires_at`, `revoked_at` | 세션 생성·만료·취소 시각. 만료 또는 취소된 세션은 사용할 수 없습니다. |

#### 2. `private.recruitment_applications` — 모집 신청과 예약

| 컬럼 | 뜻과 예시 |
| --- | --- |
| `id` (PK, UUID) | 신청 자체의 내부 식별자. 아직 참가자 코드를 발급하지 않아도 만들 수 있습니다. |
| `name`, `phone`, `email` | 신청자의 이름과 연락처. 실제 모집에 필요한 항목만 수집합니다. |
| `birth_date` | 생년월일이 승인된 모집 문서와 운영에 필요한 경우에만 저장합니다. 출생연도만 필요하면 연도만 수집합니다. |
| `reserved_at` | 실험 예약 날짜와 시간을 담는 `timestamptz`. 화면에서는 한국 시간(`Asia/Seoul`)으로 표시합니다. |
| `status` | 신청·예약 확정·취소·참석·불참 등 모집 진행 상태. |
| `participant_id` (선택적 고유 FK) | 실제 참여해 코드가 발급된 뒤 `participants.id`와 연결합니다. 신청만 하고 참여하지 않았다면 `NULL`입니다. |
| `created_at`, `updated_at` | 신청 생성·마지막 변경 시각. |

> **접근:** 이 테이블은 Supabase의 Data API에 노출하지 않는 `private` 스키마에 두고, 연구자용 서버 경로의 서버 전용 Postgres 연결 또는 승인된 관리 절차에서만 접근합니다. 브라우저에는 DB 비밀번호나 관리자 비밀키를 보내지 않습니다. 모집 정보의 수집 항목·보관 기간·삭제 시점은 최종 승인된 연구 문서에 맞춰 확정합니다. 기관이 외부 클라우드 보관을 허용하지 않는다면 기관 승인 저장소에 두고 앱에는 참가자 UUID만 연결합니다.

#### 3. `assignments` — 실험 조건 배정

| 컬럼 | 뜻과 예시 |
| --- | --- |
| `participant_id` (PK·FK) | `participants.id`와 연결합니다. 한 사람에게 배정 행은 하나입니다. |
| `authority_cue` | `low` 또는 `high`. AI를 참고용/공식 지정 시스템 중 어떻게 제시했는지입니다. |
| `explanation_type` | `none`, `fi`, `case`. 설명 없음·특성별 기여도·기여도+유사 사례 중 하나입니다. |
| `sequence_code` | 네 가지 Risk×직원 묶음 순서 중 하나. 예: `A-L → B-H`. 재접속 때 다시 뽑지 않습니다. |
| `stimulus_version` (FK) | 사용한 `stimulus_sets.version`. 당시 직원 수치·정답·AI 결과를 복원할 수 있게 합니다. |
| `assigned_at` | 서버가 조건을 **한 번만** 배정한 시각. 중복 요청에도 같은 배정을 반환해야 합니다. |

#### 4. `rounds` — 두 번의 판단 과제

| 컬럼 | 뜻과 예시 |
| --- | --- |
| `participant_id` (FK), `round_no` | 누구의 몇 번째 라운드인지. `round_no`는 1 또는 2이며 두 값을 함께 고유하게 관리합니다. |
| `risk_level` | 해당 라운드의 `low`/`high`. 두 Risk를 각각 한 번 경험합니다. |
| `form_code` | 해당 라운드의 직원 묶음 `A`/`B`. 같은 묶음을 반복하지 않습니다. |
| `started_at`, `completed_at` | 라운드 시작·종료 시각. 중단된 라운드는 종료 시각이 비어 있습니다. |

#### 5. `page_visits` — 화면별 시간

| 컬럼 | 뜻과 예시 |
| --- | --- |
| `id` (PK), `participant_id` (FK) | 이 화면 방문의 고유값과 참가자. 같은 화면을 다시 열면 새 방문 행을 만듭니다. |
| `round_no` | 라운드 화면이면 1/2, 공통 시작·마무리 화면이면 비어 있습니다. |
| `page_key` | `demographics`, `ppd`, `ncs`, `scenario`, `attention`, `risk`, `browse`, `initial`, `loading`, `advice`, `final`, `trust`, `post` 등 안정적인 화면 이름. |
| `entered_at`, `left_at` | 화면에 들어온 시각과 다음 화면으로 나간 시각. 브라우저가 갑자기 닫히면 이탈 시각은 비어 있을 수 있습니다. |
| `last_seen_at` | 현재 구현에서는 방문이 닫힐 때 갱신하는 시각입니다. 주기적 heartbeat는 구현하지 않았습니다. |
| `wall_ms` | 한 번의 방문 진입부터 이탈·탭 숨김까지의 밀리초. 복귀 시 새 방문 행을 엽니다. |
| `active_ms` | 현재 구현에서는 기본값 0이며 분석 지표로 사용하지 않습니다. |
| `exit_reason` | 다음 단계·이전 화면 확인·새로고침·재접속·중단 등 방문이 끝난 이유. |

#### 6. `survey_answers` — 설문 원응답

| 컬럼 | 뜻과 예시 |
| --- | --- |
| `id` (PK), `participant_id` (FK) | 문항 응답의 고유값과 참가자. |
| `round_no` (NULL 허용) | 이해도·Risk 확인·Trust처럼 라운드별 문항이면 1/2, 기본 정보·PPD·NCS-6·마무리 설문이면 `NULL`입니다. `0`을 대신 넣지 않습니다. |
| `instrument` | `demographics`, `ppd`, `ncs_6`, `attention_check`, `risk_check`, `trust`, `manipulation_check`, `accuracy`, `umux`, `free_text` 등 문항 묶음. |
| `question_key` | 앱 안에서 바뀌지 않는 문항 키. 예: `gender`, `ppd_01`, `accuracy`. |
| `figma_node_id` | 피그마 원문 문항의 노드 ID. 화면에 없는 내부 문항이라면 비울 수 있습니다. |
| `answer_number` | 선택지 번호(예: 1~5·1~7), 또는 체감 정확도 값(0~100, 5단위). 자유서술이면 비웁니다. |
| `answer_text` | 자유서술 원문. 숫자 선택 문항이면 비웁니다. |
| `updated_at`, `submitted_at` | 마지막으로 답을 바꾼 시각과 해당 설문 화면을 확정한 시각. 확정 후 수정은 막습니다. |

선택지 번호만으로 해석이 달라지지 않도록 **문항·선택지 버전**도 고정합니다. 특히 PPD·Trust 점수는 원응답을 보존한 채 분석할 때 계산합니다.

`round_no`가 1/2인 응답은 해당 참가자의 실제 `rounds` 행과 일치해야 합니다. `NULL`인 응답도 `participant_id`로 참가자에게 연결되므로 누락되지 않습니다.

#### 7. `decisions` — 직원별 첫·최종 판단

| 컬럼 | 뜻과 예시 |
| --- | --- |
| `participant_id` (FK), `round_no`, `employee_id`, `stage` | 누가·몇 번째 라운드에서·어느 직원에게·첫 판단(`initial`) 또는 최종 판단(`final`)을 했는지. 네 값을 함께 고유하게 관리합니다. |
| `choice` | 참가자가 확정한 `1=배정`, `0=보류`. **미응답은 행이 없거나 별도 NULL**로 구분합니다. |
| `selected_at` | 해당 직원의 마지막 선택 시각. |
| `submitted_at` | 12명 판단을 모두 확정한 시각. 첫 판단을 제출한 뒤에는 값이 바뀌지 않습니다. |

한 참가자가 두 라운드를 완료하면 직원 12명 × 첫·최종 판단 2단계 × 2라운드로 **최대 48행**입니다. AURA 판단·정답·FI 값은 참가자 선택과 섞지 않고 `stimulus_sets`에서 읽습니다.

#### 8. `stimulus_sets` — 직원·AI 자료의 고정본

| 컬럼 | 뜻과 예시 |
| --- | --- |
| `version` (PK) | 실험 자료 버전. 파일럿 수정과 본 실험 확정본을 구별합니다. |
| `sha256` | 파일 내용이 바뀌지 않았는지 확인하는 해시값. |
| `payload` | A/B 직원 특성값, 정답, AURA 추천·FI, 연결된 유사 사례와 해당 사례 값을 담은 고정 JSON. 참가자별로 반복 저장하지 않습니다. |
| `created_at` | 자료 버전을 등록한 시각. |

유사 사례는 FI+Case 조건에서 직원별 접기/펼치기로 표시됩니다. `case_expansion_events`에 각 이벤트 시각, `case_expansion_summary`에 최초 열람 시각·횟수·최종 상태·직원별 펼친 시간 합계를 기록합니다. `scenario_segment_visits`에는 시나리오 각 부분의 방문을, `attention_check_responses`에는 원응답과 연결된 정답 코드·정오답·응답 시간을 둡니다. AI 추천 화면의 방문은 `page_visits`에도 남으며 단순 체류 시간을 읽었다는 증거로 해석하지 않습니다.

> **시간 기록:** 화면과 로딩은 `page_visits`에 방문별로 기록합니다. 다음 단계 이동·탭 숨김·이전 화면 확인 시 방문을 닫고 복귀 시 다시 엽니다. 시나리오 부분별 시간은 `scenario_segment_visits`, 사례별 펼친 시간은 `case_expansion_summary`에서 확인합니다. 브라우저가 강제 종료되어 이탈 요청이 전달되지 않으면 열린 방문이 남을 수 있으므로 해당 행은 미완료로 구분합니다. `active_ms`의 합계는 현재 사용하지 않습니다.

| 화면 | 저장할 내용 |
| --- | --- |
| 01 참가자 번호 | 코드+전화번호 뒤 4자리 확인, 마스킹 정보 확인과 세션 발급. 이름·전화번호는 실험 응답과 함께 저장하지 않음 |
| 동의 화면 | 동의 화면 경과시간, 제공된 PDF 해시·버전, 수락/거절 선택 및 시각. PDF 링크 열람 여부는 별도로 측정하지 않음. 별도 설명문 화면이 없어 `information_ms`는 0이며, PDF를 읽지 않았다는 증거로 해석하지 않음 |
| 04 기본 정보·05 사전 설문 | 성별·학력·AI 사용 경험, PPD 15문항. 나이는 현재 화면에 없음 |
| 06 상황 설명·07 상황 인식 | 시나리오 Risk·직원 묶음, 네 가지 상황 인식 응답, 화면별 시간 |
| 08 직원 열람·09 첫 판단 | 열람 시간, 직원 12명에 대한 첫 배정/보류 응답과 확정 시각 |
| 로딩·10 AURA 정보·11 최종 판단 | 로딩 10초와 AURA 화면 시간을 따로 기록, 조건·자극 버전, 직원 12명 최종 판단 및 시각 |
| 12 판단 경험·13 마무리 설문·14 종료 | 라운드별 Trust 3문항, 사후 조작 확인 3문항·체감 정확도(0~100%, 5% 간격)·UMUX-Lite 2문항·자유서술, 완료 시각 |

RAIR·RSR·과신/과소의존은 `decisions`의 첫·최종 판단과 버전이 고정된 AURA 판단·정답으로 **분석할 때 계산**합니다. 원자료에는 직원별 응답과 조건부 분모를 다시 계산할 수 있는 자극 버전을 남깁니다. 지금은 별도의 점수 테이블을 만들지 않습니다. 분석 결과에는 참가자×라운드별 RAIR·RSR의 분자, 분모, 비율, 분모가 0이면 `NA(기회 없음)`, 계산 규칙 버전을 함께 남깁니다. 분석 규칙이 확정되면 재현 가능한 분석 파일 또는 파생 테이블로 저장합니다. 실제 배정과 저장은 서버에서 한 번만 처리하고, 참가자에게 다른 사람의 행을 읽거나 쓰는 권한을 주지 않습니다.

**참가자 코드 확정:** 파일럿 `PT-001`, `PT-002`… / 본 실험 `MT-001`, `MT-002`…. DB에는 `phase`도 별도로 저장하고 두 집단을 기본 분석에서 분리합니다. 코드는 공개 화면의 식별자일 뿐 인증 수단으로 단독 사용하지 않고, 모집 신청의 전화번호 뒤 4자리와 함께 확인합니다.

### 로컬 연구 문서

사용자가 지정한 기존 PDF 두 파일 `data/private/documents/participant-information.pdf`와 `data/private/documents/written-consent.pdf`를 `npm run consent:publish`로 등록했습니다. 활성 버전은 `sha256-e3b652a29fcbfcf9`입니다. PDF를 바꿀 때 이 명령을 다시 실행하면 새 해시 버전이 활성화됩니다. 파일은 Git과 Vercel 배포 파일에 포함되지 않고 비공개 Supabase Storage에 보관합니다. 인증된 참가자와 공개 데모 계정에 서버가 제공합니다. 현재 PDF 원문에는 모집 인원·보상 미확정 표기와 종이 서명 문구가 남아 있으므로, 연구자가 최종 문구를 확정하면 새 파일을 등록해야 합니다.

### Supabase·Vercel 연결 상태

- Supabase `aura-research`에 DB·PIN·온라인 동의 마이그레이션을 적용했습니다. 로컬 `.env.local`과 Vercel Production·Preview에 필요한 세 환경 변수를 등록했고, 서버 전용 키는 Git에 넣지 않았습니다.
- GitHub `dev-yeinchoi/AURA`를 Vercel `aura-research` 프로젝트에 연결해 배포했습니다.
- 기존 `yeinchoi.com`의 서브도메인 `aura.yeinchoi.com`을 Cloudflare의 `aura` CNAME과 소유권 확인 TXT로 연결했습니다. Vercel 도메인 검증은 통과했고 공개 HTTPS 응답은 `200`입니다. 새 DNS가 일부 통신사 캐시에 전파되기까지는 시간이 걸릴 수 있습니다.
- 합성 참가자로 온라인 동의 수락·거절, PDF 해시, 실험 진입 제한과 두 라운드의 설문·판단·시간·자유 응답 저장을 검증했습니다. 임시 참가자·동의 기록과 검증용 활성 문서는 검증 뒤 정리했습니다. 파일럿 자료는 `phase = pilot`로 본실험과 분리합니다.

### 파일럿 당일 순서

1. Supabase Table Editor의 `private.recruitment_applications`에 두 분의 모집 정보와 예약 시각을 연구자가 직접 입력합니다. 모집 정보는 앱 응답과 분리합니다.
2. 모집 신청 UUID를 확인하고 `npm run participant:issue -- pilot <모집 신청 UUID>`로 연결된 코드를 발급합니다. 기존 PDF 두 파일은 등록되어 있습니다.
3. 참가자는 [aura.yeinchoi.com](https://aura.yeinchoi.com)에서 코드와 휴대전화 뒤 4자리를 입력하고 마스킹된 정보를 확인한 뒤 한 화면에서 참여 여부를 선택합니다. 설명문·동의서 PDF는 링크로 열 수 있습니다. 수락이 DB에 저장된 뒤 과제를 시작할 수 있습니다.
4. 종료 후 진행자는 `npm run pilot:report`로 앱 전체 시간·화면별 시간·자유 응답을 확인합니다. 설문 문항별 원응답과 직원별 첫·최종 판단은 Supabase의 `survey_answers`와 `decisions`에 저장됩니다.

### 분석 자료 조회

진행자용 DB 뷰 `analysis_employee_decisions`는 직원별 원판단·기준 충족 여부를, `analysis_round_criteria`는 Risk·첫/최종 판단별 필수 위반 배정률·필수 통과 보류율·추가조건 준수율을 제공합니다. 분모가 0이면 비율은 `NULL`입니다. `analysis_round_reliance`는 조건부 RAIR/RSR의 분자·분모·비율을, `analysis_ncs_scores`는 NCS-6 원점수 6개·3/4번 보정 점수·합계·평균을 제공합니다. `attention_check_responses`와 `case_expansion_summary`는 각각 정오답과 직원별 열람 요약이며, 원본 이벤트는 `case_expansion_events`에서 확인합니다. 라운드 자료는 `participant_id`, `round_id`, `round_no`, `risk_level`로 연결할 수 있습니다.

본실험 주분석 조회에서는 `phase = 'main' AND is_synthetic_test = false`를 적용합니다. Attention Check의 `is_correct`는 주분석 필터로 사용하지 않습니다. 정답자 민감도 분석에서만 해당 필드를 별도로 사용합니다. `DM-001`~`DM-006` 데모는 DB 참가자 행을 만들지 않습니다. 진행자는 `node --import tsx --env-file=.env.local scripts/verify-analysis.mjs`로 원자료와 분석 뷰의 계산을 읽기 전용으로 대조할 수 있습니다.

`PT-000`은 이전 배포 저장을 확인하기 위한 **합성 테스트 자료**입니다. 실제 참가자나 파일럿 분석에 포함하지 않습니다. `participants.consent_document_version`에 `SYNTHETIC_TEST_NO_HUMAN_PARTICIPANT`가 표시되고 온라인 동의 기록은 없습니다. `pilot:report`에서도 `[합성 테스트]`로 구분합니다.

`PT-9` 뒤에 숫자 6개가 붙은 번호는 자동 검증용입니다. 실제 파일럿 분석에서 제외하고 `pilot:report`에 `[합성 테스트]`로 표시합니다. 이 범위는 실제 참가자 번호의 다음 순번을 정할 때 제외합니다. 검증 후 남은 두 합성 기록은 삭제 명령 승인이 거부되어 DB에 남아 있습니다.

본실험의 분석·제외 기준, 다른 브라우저 재접속, 운영용 내보내기는 별도로 검증합니다. Free 플랜은 비활성 기간 후 일시 중지될 수 있으므로 본실험 전 백업·운영 안정성을 다시 점검합니다.

GitHub: https://github.com/dev-yeinchoi/AURA.git
로컬: `/Users/yein/Developer/projects/aura`

비밀 키·참가자 자료·로컬 PDF는 `.gitignore`로 제외합니다.
