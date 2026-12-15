// 대표 주소는 ssaltech.ybkim.pe.kr. 예전 주소 dorm.ybkim.pe.kr 도 같은 서버가 계속 응답한다.
// 이미 깔린 Android 앱(BASE_URL 이 dorm)과 그 앱의 알림 API 호출, 웹 푸시 서버의 /api/notify 호출이 그 주소를 쓰기 때문이다.

export const OLD_HOST = "dorm.ybkim.pe.kr";
export const NEW_ORIGIN = "https://ssaltech.ybkim.pe.kr";

/**
 * 첫 화면을 그리기 전에 <head>에서 돈다. 설정·별점·알림 규칙은 주소(origin)마다 따로 저장되므로
 * 예전 주소에서 연 사람은 이 기기의 기록을 주소 조각(#ls=…, 서버로 가지 않는다)에 담아 새 주소로 보내고,
 * 새 주소는 아직 기록이 없을 때만 받아 넣은 뒤 조각을 지운다. 식단 캐시(ssaltech_w_*, ssaltech_campus_v1)는 다시 받으면 되므로 옮기지 않는다.
 * Android 앱 안(SsalTechNative 가 있음)은 옮기지 않는다: 앱은 다른 주소를 바깥 브라우저로 연다.
 * 웹 푸시 구독(ssaltech_push)에는 from 을 붙인다: 구독은 예전 주소의 서비스 워커에 남아 계속 울리므로
 * 새 주소는 그 구독을 그대로 쓴다(webpush.ts pushPhase).
 */
export const MOVE_SCRIPT = `(function(){var L=location;if(L.hostname===${JSON.stringify(OLD_HOST)}){if(window.SsalTechNative)return;var h=L.hash;try{var S=localStorage,d={},n=0;for(var i=0;i<S.length;i++){var k=S.key(i);if(k.indexOf("ssaltech_w_")!==0&&k!=="ssaltech_campus_v1"){var v=S.getItem(k);if(k==="ssaltech_push"){try{var p=JSON.parse(v);p.from=${JSON.stringify(OLD_HOST)};v=JSON.stringify(p)}catch(y){}}d[k]=v;n++}}if(n)h="#ls="+encodeURIComponent(JSON.stringify(d))}catch(x){}L.replace(${JSON.stringify(NEW_ORIGIN)}+L.pathname+L.search+h);return}if(L.hash.indexOf("#ls=")===0){try{var o=JSON.parse(decodeURIComponent(L.hash.slice(4)));if(!localStorage.getItem("ssaltech_v1"))for(var k2 in o)localStorage.setItem(k2,o[k2])}catch(x){}history.replaceState(history.state,"",L.pathname+L.search)}})()`;
