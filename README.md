<p align="center">
  <img src="web/public/assets/icon-192.png" alt="SsalTech" width="96" height="96">
</p>

<h1 align="center">SsalTech</h1>

<p align="center">
  서울과학기술대학교 생활관·학교 식당 메뉴를 한눈에 보고, 정한 시각에 알림으로 받는 앱
</p>

<p align="center">
  <a href="https://ssaltech.ybkim.pe.kr">웹 앱</a> ·
  <a href="https://ssaltech.ybkim.pe.kr/download/android">Android APK</a> ·
  <a href="https://ssaltech.ybkim.pe.kr/privacy">개인정보처리방침</a>
</p>

<p align="center">
  <img src="web/public/assets/screens/narrow-390x844.png" alt="SsalTech 휴대폰 화면" width="280">
</p>

> 학교나 생활관이 만든 공식 앱이 아닙니다. 식단은 생활관·학교 홈페이지에 올라온 내용을 그대로 보여 줍니다.

## 기능

- **세 생활관 식당**: KB학사(불암·KB·창명), 성림학사(성림·누리), 수림학사의 오늘·주간·월간 식단
- **학교 식당**: ST:Table, ST:Dining 메뉴와 가격, 서울테크노파크 주간 식단표, 지금 열린 식당
- **알림**: "내일 아침 메뉴를 매일 21:00에", 입장 마감 N분 전, 즐겨찾는 메뉴가 나오는 날, 밥 먹은 뒤 별점 요청
- **알레르기 표시**: 메뉴 이름으로 짐작한 알레르기 유발 식품 강조
- **별점과 공유**: 메뉴별 별점, 카카오톡·인스타그램 스토리 공유 이미지
- **휴대폰·데스크톱 화면**: 폭 1024px 이상이면 데스크톱 화면, 다크 모드 지원

## 설치

| 기기 | 방법 | 알림 |
|---|---|---|
| Android | [APK 내려받기](https://ssaltech.ybkim.pe.kr/download/android). Google Play 출시 준비 중 | 앱이 기기에서 정확한 시각에 울림 |
| iPhone (iOS 16.4+) | Safari에서 열고 공유 → 홈 화면에 추가 | 웹 푸시 |
| PC·그 밖의 브라우저 | [ssaltech.ybkim.pe.kr](https://ssaltech.ybkim.pe.kr) | 웹 푸시 |

## 구조

```mermaid
flowchart LR
  subgraph 출처
    H[생활관 식단 사이트]
    N[학교 메뉴판 Notion]
    T[서울테크노파크 게시판]
  end
  subgraph hermes 서버
    W[web: Next.js<br/>ssaltech-web]
    B[ybkim-hub<br/>통계·웹 푸시·관리]
  end
  CF[Cloudflare 터널]
  H & N & T --> W
  CF --> W & B
  A[Android 앱<br/>WebView + AlarmManager] -->|화면·/api/notify| CF
  P[브라우저 / PWA] --> CF
  B -->|웹 푸시| P
```

| 경로 | 내용 |
|---|---|
| `web/` | Next.js 웹 앱과 API (`/api/menu`, `/api/notify`, `/api/campus`, `/api/health`). 화면은 Android 앱도 함께 쓴다 |
| `android/` | WebView 앱. 알림 예약(AlarmManager), 공유, 앱 안 업데이트(웹 배포판) |
| `Source/` 외 | 처음 만든 터미널용 C 프로그램 `dorm-menu` ([docs/cli.md](docs/cli.md)) |
| [docs/architecture.md](docs/architecture.md) | 파일별 역할, 캐시, 알림 흐름, 통계 이벤트 |

통계·웹 푸시 서버(ybkim-hub)는 별도 저장소다.

## 개발

필요한 것: Node.js 20.9 이상, Android 앱은 JDK 17과 Android SDK.

```sh
cd web
npm install
npm run dev          # http://localhost:3000
npm run typecheck
```

Android 앱을 로컬 웹 서버에 붙여 에뮬레이터에서 시험:

```sh
cd android
./gradlew assembleDirectDebug -PbaseUrl=http://10.0.2.2:3000
```

## 배포

### 웹

```sh
web/deploy/hermes.sh
```

소스를 `hermes:~/apps/ssaltech-web` 로 올려 그곳에서 빌드하고, systemd 서비스 `ssaltech-web`(127.0.0.1:47190)을 다시 띄운 뒤 `/api/health` 로 확인한다. 공개 주소는 Cloudflare 터널 `ybkim-personal` 이 `ssaltech.ybkim.pe.kr` 로 연결한다. 예전 주소 `dorm.ybkim.pe.kr` 도 같은 서비스가 응답한다: 이미 깔린 Android 앱과 API 호출은 그대로 쓰고, 브라우저로 연 사람은 기기 설정을 들고 새 주소로 옮겨 간다(`web/src/lib/domain.ts`).

### Android

빌드는 두 가지다.

| flavor | 배포 | 업데이트 | 정확한 알람 권한 |
|---|---|---|---|
| `direct` | 웹에서 내려받는 APK | 앱 안 업데이트 (`web/public/app/version.json`) | `USE_EXACT_ALARM` |
| `play` | Google Play AAB | Play 스토어 | `SCHEDULE_EXACT_ALARM` (사용자 허용) |

```sh
cd android
./gradlew assembleDirectRelease   # → web/public/ssaltech.apk 로 복사
./gradlew bundlePlayRelease       # → app/build/outputs/bundle/playRelease/app-play-release.aab
```

서명 키는 저장소 밖에 두고 `android/keystore.properties` 에 `storeFile`, `storePassword`, `keyAlias`, `keyPassword` 를 적는다. 두 flavor 는 같은 키로 서명하므로 APK 사용자도 Play 판으로 데이터를 그대로 두고 넘어갈 수 있다.

APK 릴리스 순서:

1. `android/app/build.gradle.kts` 의 `versionCode`·`versionName` 올리기
2. `assembleDirectRelease` 후 APK 를 `web/public/ssaltech.apk` 로 복사
3. `web/public/app/version.json` 의 `versionCode`·`versionName`·`sha256`·`size`·`notes`·`published` 맞추기
4. 웹 배포. 켜져 있는 앱이 새 버전을 보고 업데이트 창을 띄운다

## 운영

- **상태 확인**: `GET /api/health` 가 출처(생활관 세 곳, 학교 메뉴판 둘, 테크노파크)마다 읽히는지 알려 준다. ybkim-hub 가 한 시간마다 보고 두 번 연속 실패하면 텔레그램으로 알린다.
- **캐시**: 생활관 사이트 부담을 줄이려고 서버 프로세스 안에 식단을 둔다. 지난 주 7일, 다 올라온 주 12시간, 미등록 날이 있는 주 3시간. 학교 식당은 6시간(실패하면 10분).
- **해마다 고칠 것**: 방학 기간 `VACATIONS`·공휴일 `HOLIDAYS`(`web/src/lib/menu.ts`), 천원의 아침밥 기간 `BREAKFAST_1000`(`web/src/lib/campus.ts`).
- **로그**: `journalctl -u ssaltech-web` (hermes)

## 개인정보

설정·별점·알림 규칙은 기기에만 저장한다. 서버는 익명 방문 통계와 웹 푸시 구독만 받는다. 자세한 내용은 [개인정보처리방침](https://ssaltech.ybkim.pe.kr/privacy)에 있다.

## 사용한 오픈 소스

- [BearSSL](https://bearssl.org/) 0.6 (MIT), C 프로그램의 TLS (`third_party/bearssl`)
- [Pretendard](https://github.com/orioncactus/pretendard) (SIL OFL 1.1), 웹 글꼴
- [Next.js](https://nextjs.org/), [React](https://react.dev/) (MIT)

## 문의

[yoobinkim06@gmail.com](mailto:yoobinkim06@gmail.com) 또는 [이슈](https://github.com/yoobinkim541/SsalTech/issues)
