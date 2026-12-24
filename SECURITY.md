# 보안·개인정보 메모

## 구조
- 서버 없음. 편지(받는 사람·보내는 사람·메시지·테마)는 링크의 `#` 뒤(fragment)에만 들어 있고, fragment는 브라우저가 서버로 보내지 않습니다.
- **링크를 가진 사람은 누구나 편지를 읽을 수 있습니다.** 인코딩일 뿐 암호화가 아닙니다.
- 저장하는 것: `localStorage`의 언어 선택(`bt-lang` = `ko`/`en`)과 첫 화면 연출을 봤다는 표시(`bt-seen` = `1`) 둘. 메시지·이름은 저장하지 않습니다. GA를 켜면 gtag가 `_ga` 쿠키를 추가로 둡니다.

## 링크 검증 (`card.js`, 테스트: `node tests/card.test.js`)
길이 상한(디코딩 전) → 접두사 `c-`(hex)/`b-`(base64url) → 문자 집합 → 바이트 상한 → UTF-8(fatal) → 필드 4개 →
테마 `0–3` → 제어문자·방향 제어문자 거부 → 이름 20자·메시지 120자(코드포인트). 빈 메시지도 거부합니다. 하나라도 어기면 안내만 띄우고 기본 트리를 보여 줍니다.
접두사가 `c-`/`b-`가 아닌 fragment(다른 앵커)는 카드가 아니므로 안내 없이 무시합니다.

## 파일
| 파일 | 내용 |
|---|---|
| `index.html` | 마크업·CSS·CSP 메타 |
| `card.js` | 링크 인코딩/검증 (DOM 없음) |
| `app.js` | 트리, 인터랙션, GA(`GA_ID`) |
| `vendor/three.min.js` | three.js 0.128.0, `integrity` 고정 |
| `fonts/` | Diphylleia·Instrument Serif·JetBrains Mono (OFL) |

three.js를 바꾸면 해시도 바꿔야 합니다:
`openssl dgst -sha384 -binary vendor/three.min.js | openssl base64 -A`

## Cloudflare Web Analytics
- 켜져 있습니다(`app.js`의 `CF_TOKEN`, 비우면 꺼집니다). 토큰은 Cloudflare 스니펫에도 그대로 보이는 공개값입니다. `static.cloudflareinsights.com`의 스크립트 1개가 추가됩니다(Cloudflare가 수시로 갱신해 SRI를 걸지 않았습니다).
- 방문만 셉니다. 별 클릭, 공유 같은 이벤트는 GA에만 있습니다.
- 2026-12-23에 가짜 편지를 넣은 주소로 전송 내용을 확인했습니다(스크립트 버전 2026.10.1). 페이지 주소는 `?`와 `#` 뒤를 뺀 채로 나갑니다. 그래서 `utm_*`도 Cloudflare에는 보이지 않습니다.

## Google Analytics
- `app.js`의 `GA_ID`와 `CF_TOKEN`이 모두 비어 있으면 외부 요청이 0건입니다. ID를 넣으면 `googletagmanager.com`의 gtag 로더 1개가 추가됩니다(동적 스크립트라 SRI 불가).
- 보내는 것: fragment를 뺀 페이지 주소(+`utm_*`만), 이벤트 이름, 고정 어휘 파라미터(`role`, `method`, `theme`, `lang`).
- 보내지 않는 것: 메시지, 이름, 링크, 글자 수.
- GA4 관리 화면에서 **향상된 측정 → 페이지 조회 → "브라우저 방문 기록 이벤트에 따른 페이지 변경"을 끄세요.** 켜 두면 GA가 주소를 직접 읽어 보낼 수 있습니다.
- Google 신호·광고 개인 최적화는 코드에서 꺼 두었습니다. 세션 리플레이 도구는 쓰지 않습니다.

## 배포 헤더
GitHub Pages는 응답 헤더를 설정할 수 없어 CSP를 `<meta>`로 넣었습니다. 메타로는 안 되는 것:
`frame-ancestors`(클릭재킹 방지), `X-Content-Type-Options`, `Referrer-Policy` 헤더, `Permissions-Policy`.
Cloudflare Pages·Netlify로 옮기면 저장소 루트에 `_headers` 파일을 두면 됩니다.

```
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' https://www.googletagmanager.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com; connect-src 'self' https://cloudflareinsights.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.googletagmanager.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Strict-Transport-Security: max-age=31536000
```

`style-src 'unsafe-inline'`은 페이지 안의 `<style>`과 `style` 속성 때문에 남아 있습니다. 스크립트에는 인라인·eval이 없습니다.
