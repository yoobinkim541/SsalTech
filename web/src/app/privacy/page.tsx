import type { Metadata } from "next";
import styles from "./privacy.module.css";

// 개인정보처리방침. Google Play 스토어 등록정보·데이터 보안 양식이 이 주소를 가리킨다.
// 수집 항목은 hub.ybkim.pe.kr 트래커(t.js)·푸시(/push/*), 웹 푸시(ui/webpush.ts), Android 앱(android/)과 맞춰야 한다.

const UPDATED = "2026년 12월 15일";
const CONTACT = "yoobinkim06@gmail.com";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "SsalTech(서울과기대 생활관 식단 웹·Android 앱)가 처리하는 정보와 보관 기간, 이용자 권리.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className={styles.page}>
      <article className={styles.doc}>
        <p className={styles.back}>
          <a href="/">← SsalTech</a>
        </p>
        <h1>개인정보처리방침</h1>
        <p className={styles.meta}>시행일 {UPDATED}</p>

        <p>
          SsalTech(이하 &ldquo;서비스&rdquo;)는 서울과학기술대학교 생활관 식단을 보여 주고 정한 시각에 메뉴 알림을 보내는 비공식
          웹 사이트(ssaltech.ybkim.pe.kr)와 Android 앱입니다. 학교와 관계없이 개인이 운영합니다. 서비스는 회원 가입이 없고 이름·전화번호·이메일·위치
          같은 개인을 직접 알아보는 정보를 받지 않습니다. 아래는 서비스가 처리하는 정보 전부입니다.
        </p>

        <h2>1. 기기 안에만 저장하는 정보</h2>
        <p>
          고른 식당(학사), 알레르기 설정, 별점, 즐겨찾기 메뉴, 알림 규칙, 화면 테마는 이용자 기기의 브라우저 저장소(localStorage)나 앱 저장소에만
          둡니다. 앱의 &ldquo;MY &gt; 이 기기 기록 지우기&rdquo;로 언제든 지울 수 있습니다.
        </p>

        <h2>2. 서버로 보내는 정보</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>구분</th>
              <th>항목</th>
              <th>목적</th>
              <th>보관 기간</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>이용 통계</td>
              <td>
                기기마다 무작위로 만든 방문자 ID·세션 ID, 본 페이지 주소와 제목, 들어온 경로(referrer, UTM), 머문 시간, 플랫폼(웹·홈 화면 앱·Android
                앱), 브라우저·OS·기기 종류(User-Agent에서 추림), 국가(접속 IP에서 Cloudflare가 판별), 하루 단위 무작위 값을 섞어 해시한 IP(원래 IP는
                저장하지 않음)
              </td>
              <td>방문자 수·체류 시간·유입 경로 집계, 서비스 개선</td>
              <td>개별 기록 180일, 하루 단위 집계는 서비스 운영 기간</td>
            </tr>
            <tr>
              <td>기능 이용 기록</td>
              <td>
                별점(식당·날짜·끼니·메뉴·점수), 공유한 곳(카카오톡·인스타그램 등), 알림 규칙 개수와 받는 방법, 앱 설치·내려받기 횟수. 방문자 ID와
                함께 저장
              </td>
              <td>메뉴 별점 집계, 기능별 이용 현황 파악</td>
              <td>개별 기록 180일, 별점·알림 이용 집계는 서비스 운영 기간</td>
            </tr>
            <tr>
              <td>웹 푸시 알림 (켠 경우만)</td>
              <td>브라우저가 만든 푸시 구독 정보(엔드포인트 주소·암호화 키), 알림 규칙(식당·끼니·시각), 플랫폼, User-Agent</td>
              <td>정한 시각에 메뉴 알림 보내기</td>
              <td>알림을 끄거나 구독이 만료될 때 바로 삭제, 보낸 기록은 180일</td>
            </tr>
            <tr>
              <td>식단 요청</td>
              <td>요청한 식당·날짜·끼니, 접속 IP(호스팅 업체의 접속 기록)</td>
              <td>식단 보여 주기, Android 앱 알림 내용 만들기</td>
              <td>호스팅 업체의 기록 보관 기간</td>
            </tr>
          </tbody>
        </table>
        <p>
          방문자 ID는 이름이나 계정과 연결되지 않으며, 서비스는 이 정보로 이용자가 누구인지 알아내려 하지 않습니다. 브라우저의 사이트 데이터를 지우면
          새 ID가 만들어집니다.
        </p>

        <h2>3. Android 앱의 권한</h2>
        <ul>
          <li>
            <b>알림</b>: 정한 시각에 메뉴 알림을 띄웁니다. 알림은 기기 안에서 예약하며, 울릴 때 그 끼니 메뉴만 서버에서 받습니다.
          </li>
          <li>
            <b>알람 및 리마인더(정확한 알람)</b>: 알림이 정한 시각에 맞춰 울리게 합니다. 허용하지 않아도 알림은 조금 늦게 울립니다.
          </li>
          <li>
            <b>인터넷</b>: 식단을 받습니다.
          </li>
          <li>
            <b>설치된 앱 확인(인스타그램만)</b>: 식단을 인스타그램으로 바로 공유할 수 있는지 봅니다. 다른 앱 목록은 보지 않습니다.
          </li>
        </ul>
        <p>앱은 연락처·사진·위치·마이크·카메라에 접근하지 않고 광고 ID를 쓰지 않으며 광고를 보여 주지 않습니다.</p>

        <h2>4. 맡기는 곳과 제3자</h2>
        <p>서비스는 정보를 팔거나 광고에 쓰지 않습니다. 서비스를 돌리는 데 아래 업체를 씁니다.</p>
        <ul>
          <li>Oracle Corporation(Oracle Cloud 서울 리전) — 웹 사이트, 식단 API, 통계·푸시 서버를 돌리는 서버</li>
          <li>Cloudflare, Inc. — 웹 사이트와 통계·푸시 서버(hub.ybkim.pe.kr) 앞단 연결, 국가 판별</li>
          <li>Google(Firebase Cloud Messaging), Apple, Mozilla 등 브라우저 푸시 서비스 — 웹 푸시 전달 (켠 경우)</li>
          <li>jsDelivr — 글꼴 파일 전송</li>
          <li>Kakao Corp. — 카카오톡으로 공유할 때만 공유 기능(Kakao SDK) 불러오기</li>
        </ul>
        <p>이 업체들은 각자의 개인정보처리방침에 따라 접속 IP 등을 처리할 수 있으며, 일부는 국외(미국 등)에 서버가 있습니다.</p>

        <h2>5. 이용자의 권리</h2>
        <p>
          이용자는 기기에 저장된 정보를 앱의 &ldquo;이 기기 기록 지우기&rdquo;나 브라우저 설정으로 직접 지울 수 있고, 웹 푸시는 알림 탭에서 끄면 서버
          구독 정보가 지워집니다. 서버에 남은 기록의 열람·삭제를 원하면 아래로 연락해 주세요. 방문자 ID만으로 기록을 찾으므로, 요청할 때 기기의 방문자
          ID(브라우저 저장소의 <code>ybk_vid</code>)를 알려 주시면 그 기록을 지웁니다.
        </p>

        <h2>6. 아동</h2>
        <p>서비스는 대학 생활관 이용자를 위한 것이며 만 14세 미만 아동을 대상으로 하지 않습니다.</p>

        <h2>7. 문의</h2>
        <p>
          개인정보 보호 책임자: 서비스 운영자
          <br />
          이메일: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
        </p>

        <h2>8. 바뀌는 경우</h2>
        <p>이 방침을 바꾸면 이 페이지에 시행일과 함께 올립니다.</p>
      </article>
    </main>
  );
}
