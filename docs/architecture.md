SsalTech 구조
=============


  같은 기능을 휴대폰에서 쓰도록 만든 모바일 웹 앱과, 그 웹 앱을
  띄우고 정한 시각에 알림을 울리는 Android 앱이다. C 코드(Source/)는
  건드리지 않았고 사이트 요청·파싱 규칙(docs/cli.md 8절)을 TypeScript로 옮겼다.

    https://dorm.ybkim.pe.kr       웹 앱 (설치형 웹 앱, 아이폰은 홈 화면에 추가)
    https://dorm.ybkim.pe.kr/download/android   Android 앱 (내려받기 수를 센 뒤 ssaltech.apk 로)

  web/  (Next.js, hermes 서버에서 next start. 2026-12-15 Vercel에서 옮김)
    web/deploy/hermes.sh 가 배포한다: 소스를 hermes:~/apps/ssaltech-web 로 올리고 그곳에서
    빌드한 뒤 systemd 서비스 ssaltech-web(127.0.0.1:47190, web/deploy/ssaltech-web.service)을
    다시 띄운다. Cloudflare 터널 ybkim-personal 이 dorm.ybkim.pe.kr 로 내보낸다.
    앞단 CDN 캐시가 없어 식단(주 단위)과 학교 식당 메뉴는 서버 프로세스 안에 아래 시간만큼 둔다
    (src/lib/site.ts cachedWeek, api/campus). 응답의 Cache-Control 은 브라우저용으로 그대로 둔다.
    src/lib/site.ts    생활관 사이트에서 주 단위로 받기 (항상 월요일)
    src/lib/menu.ts    <table class="chang"> 파싱, 날짜 계산
    src/app/api/menu   GET ?dorm=kb&date=YYYY-MM-DD → 그 주 7일
                       다 올라온 주는 12시간 캐시
    src/app/api/notify GET ?dorm&date&meal → 알림 제목·본문 한 끼
                       이미 끝난 밥(퇴장 시각, 마감 알림은 입장 마감)이면 skip:
                       늦게 울린 알림이 지난 메뉴를 띄우지 않는다. 시험 알림은 &test=1
                       &kind=rate 는 별점 알림("점심 어땠어요?"): 그날 자정까지 유효
    src/app/api/campus GET → 학교 식당 메뉴. ST:Table·ST:Dining 은 학교 메뉴판(Notion
                       공개 페이지)의 컬렉션을 읽어 브랜드·메뉴·가격으로(src/lib/sources/notion.ts),
                       테크노파크 식당은 서울테크노파크 게시판의 주간 식단표 이미지(가격 없음,
                       src/lib/sources/technopark.ts). 출처마다 따로 실패한다. 6시간 캐시.
    src/app/api/campus/image  GET ?no=8자리 → 테크노파크 식단표 이미지 중계(7일 캐시)
    src/app/api/health GET → 출처마다 읽히는지(생활관 세 곳, 학교 메뉴판 둘, 테크노파크).
                       hub 가 한 시간마다 보고 2회 연속 실패하면 텔레그램으로 알린다.
    src/app/s/[dorm]/[date]/[meal]
                       공유 링크. 메뉴마다 제목·OG 이미지를 만들고 사람은 앱으로 보낸다.
                       story 는 인스타그램 스토리용 1080×1920 이미지.
    src/app/opengraph-image.tsx, robots.ts, sitemap.ts
                       검색·공유 미리보기. 첫 화면은 세 식당 오늘 식단을 서버에서 그린다.
    src/ui/share.tsx   카카오톡(JS SDK, NEXT_PUBLIC_KAKAO_JS_KEY)·페이스북·X·인스타그램·
                       링크 복사·더보기. Android 앱 안에서는 앱 공유 시트.
    src/ui/webpush.ts  이 브라우저로 알림 받기. 구독과 규칙을 hub 서버에 올린다.
    public/sw.js       앱 셸 캐시, 푸시 알림 표시·누르면 그 메뉴로 이동, 새 버전 토스트
    src/ui/            휴대폰 화면 (오늘·식단·알림·알레르기·MY)
    src/ui/desktop/    데스크톱 화면: 휴대폰 화면과 같은 탭(오늘·식단표·알림·알레르기·MY)을
                       왼쪽 메뉴로 옮겼다. 식단표는 주간·월간 표 + 고른 메뉴 상세·별점,
                       오늘은 다음 밥 인사말·세 끼·세 식당 비교. 움직임은
                       desktop.css 의 wld* 키프레임이며 동작 줄이기 설정이면 끈다.
                       폭 1024px 이상이면 데스크톱 화면, ?ui=mobile 또는
                       ?ui=desktop 으로 고를 수 있다. Android 앱 안은 늘 휴대폰 화면.
    알레르기는 사이트에 번호가 없어 메뉴 이름으로 짐작한다.
    설정·별점·알림 규칙은 그 기기(localStorage)에만 저장한다.
    식당 이용시간은 평일·방학 평일·주말(공휴일) 세 가지다(src/lib/menu.ts).
    방학 기간 VACATIONS 와 공휴일 HOLIDAYS 는 생활관 학사일정을 보고
    해마다 손으로 고친다. 방학 평일 끝나는 시각은 09:00 / 13:30 / 18:30.
    학교 식당(ST:Table·ST:Dining·테크노파크·천원의 아침밥) 운영 시간은
    src/lib/campus.ts 의 SPANS 에 학교 복지시설 안내를 옮겨 적었다. 방학은 생활관
    VACATIONS 를 따라가서 학교 학기와 며칠 어긋날 수 있다. 천원의 아침밥 기간·가격은
    BREAKFAST_1000 에 있고 해마다 학교 공지를 보고 고친다(지금은 2026년 12/18까지).
    "지금 열린 식당"(오늘 탭·데스크톱 오늘)은 이 표와 지금 시각으로 영업 중·곧 열림·닫힘을 고른다.

      cd web && npm install && npm run dev

  android/  (Java, 외부 라이브러리 없음, minSdk 26)
    MainActivity   WebView로 웹 앱을 띄운다
    Bridge         웹 앱의 window.SsalTechNative (web/src/ui/native.ts)
    Alarms         규칙마다 다음 시각을 AlarmManager 정확한 알람으로
                   예약. 울릴 때 /api/notify 에서 메뉴를 받아 알림을
                   띄우고 다음 시각을 다시 예약한다.
    BootReceiver   재부팅·업데이트·시계 변경 뒤 다시 예약
    Updater        켤 때(6시간마다) web/public/app/version.json 을 보고 새 버전이
                   있으면 앱 안에서 받아 sha256 을 맞춘 뒤 설치 창을 띄운다.
                   MY 탭에서 직접 확인·설치할 수 있다. 웹 배포판(direct)에만 있다.
    알림은 중요도 높은 채널(menu-heads)이라 다른 앱처럼 화면 위에 뜬다.

    빌드는 두 가지(product flavor)다.
      direct  웹에서 내려받는 APK. 앱 안 업데이트, USE_EXACT_ALARM.
      play    Play 스토어용 AAB. 앱 안 업데이트·설치 권한이 없고(업데이트는
              Play 가 한다), 정확한 알람은 사용자가 허용하는
              SCHEDULE_EXACT_ALARM 만 쓴다(Play 정책).

      cd android && ./gradlew assembleDirectRelease
      ./gradlew bundlePlayRelease  app/build/outputs/bundle/playRelease/app-play-release.aab
      ./gradlew assembleDirectDebug -PbaseUrl=http://10.0.2.2:3000
                                 에뮬레이터에서 로컬 웹 서버로 시험

    서명 키는 저장소 밖에 둔다. android/keystore.properties 에
    storeFile, storePassword, keyAlias, keyPassword 를 적으면
    release 빌드에 쓰인다. 만든 direct APK는 web/public/ssaltech.apk 로
    복사하고 web/public/app/version.json 의 versionCode·sha256·size 를
    맞춘 뒤 웹과 함께 배포한다.

  알림은 두 길로 울린다. Android 앱은 AlarmManager 로 기기에서, 웹은
  hub 서버(ybkim-hub, hub.ybkim.pe.kr)가 규칙 시각에 웹 푸시를 보낸다.
  아이폰 웹 푸시는 iOS 16.4 이상에서 홈 화면에 추가한 뒤에만 된다.
  hub 는 방문·체류 시간·유입 경로·공유·APK 내려받기도 모으고,
  admin.ybkim.pe.kr (Cloudflare Access 로 막음) 에서 볼 수 있다.
  앱은 하루 한 번(바뀌면 바로) 켜진 알림 규칙 수와 받을 길(Android 앱 권한,
  웹 푸시 구독, 없음)만 alarm_state 이벤트로 보낸다. hub 의 "리텐션·알림" 탭이
  이걸로 알림 받는 사람 수와, 첫 방문 뒤 7~13일째에 다시 온 비율(7일 리텐션)을 센다.
  MY(또는 첫 실행)에서 "생활관에 안 살아요"를 고르면 학교 식당 카드가 오늘 화면 맨 위로
  오고, 앱은 하루 한 번 who 이벤트(dorm·campus)를 보낸다. 학교 식당 화면을 열면 campus
  이벤트(from: home·desktop)를 하루 한 번 보낸다. hub "리텐션·알림" 탭이 이걸로 최근 7일
  방문자 중 생활관에 안 사는 비율과 학교 식당을 연 사람을 센다.

  첫 실행은 알림 고르기 → "시작하기"에서 바로 알림 권한을 묻고 구독까지 한다.
  아이폰 Safari 는 홈 화면에 추가하는 순서를, 앱 안 브라우저(카톡 등)는 먼저
  Safari 로 여는 순서를 보여 준다(src/ui/IosGuide.tsx).
  별점 알림(알림 탭, 기본 꺼짐)은 고른 끼니 퇴장 시각에 "어땠어요?"를 보내고,
  누르면 ?…&rate=1 로 그 밥 별점 창이 열린다. Android 앱은 1.2.7 부터 받는다.
