# Binary Christmas Tree

0과 1로 만든 3D 크리스마스 트리 카드입니다. 편지를 쓰면 그 문장의 비트가 트리의 가랜드와 전구가 되고, 받는 사람이 별을 누르면 트리의 비트가 읽는 순서대로 모여 편지가 됩니다.

**https://binarychristmascard.com/**

![미리보기](og.png)

## 어떻게 동작하나

1. **쓴다** — 받는 사람, 메시지(120자), 보내는 사람, 색을 고릅니다. 쓰는 동안 트리가 문장에 맞춰 바뀝니다. 미리보기로 받는 사람 화면을 확인하고, 돌아와서 고칠 수 있습니다.
2. **보낸다** — 편지가 통째로 링크의 `#` 뒤에 담기고, 버튼을 누르면 공유 창이 열리면서 링크도 복사됩니다. 공유 창이 없는 브라우저에서는 링크만 복사됩니다. 서버도 계정도 없습니다.
3. **연다** — 받는 사람에게는 메시지가 가려진 트리가 보입니다. 별을 누르면 비트가 문장 순서대로 천천히 모여 편지가 됩니다.

문장이 트리를 만드는 규칙:

| 문장의 | 트리의 |
|---|---|
| UTF-8 비트 | 가랜드에 이어진 0과 1 |
| 글자 하나 | 전구 하나 |
| 단어 수 | 별의 꼭짓점 수 (4–8개) |
| 전체 길이 | 트리의 폭 |

그 밖에: 드래그로 회전, 길게 눌러 비트 모으기, 글자를 누르면 그 글자의 비트가 트리 속 제자리로 날아갔다 돌아옴, 오르골 캐럴(Web Audio), 한/영 전환, 세로 이미지로 저장(아이폰·인앱 브라우저는 이미지를 길게 눌러 사진에 저장).

WebGL을 쓸 수 없는 기기에서는 3D 대신 2D 숫자 트리로 같은 기능을 모두 씁니다.

## 실행

빌드 과정이 없습니다. 정적 파일을 그대로 서빙하면 됩니다.

```bash
python3 -m http.server 8765
# http://127.0.0.1:8765/
```

`file://`로 직접 열면 CSP 때문에 동작하지 않습니다. 반드시 http 서버로 여세요.

## 배포

`main`에 push하면 `.github/workflows/pages.yml`이 레포 루트를 GitHub Pages에 배포합니다. 이때 `app.js`·`card.js`·`fonts/fonts.css` 주소에 커밋 해시(`?v=`)를 붙여, 새로고침하면 바로 새 파일을 받게 합니다.

## 구조

```
index.html            마크업, CSS, CSP 메타
card.js               링크 인코딩과 검증 (DOM 없음, 테스트 대상)
app.js                트리, 셰이더, 인터랙션, 소리, 작성 화면, GA
vendor/three.min.js   three.js 0.128.0 (SRI로 고정)
fonts/                Diphylleia · Instrument Serif · JetBrains Mono
og.png                링크 미리보기 이미지 (1200×630)
tests/card.test.js    링크 검증 테스트 (node)
tests/input.test.js   한/영 입력 처리 테스트 (node)
tools/make-en.js      영어 페이지(/en/)를 index.html에서 만드는 스크립트 (배포 때 실행)
robots.txt, sitemap.xml   검색엔진용
icon.svg, icon-*.png  사이트 아이콘
SECURITY.md           보안·개인정보 메모
.github/workflows/    Pages 배포
```

## 테스트

```bash
node tests/card.test.js
node tests/input.test.js   # KNOWN ISSUE는 알려진 문제 표시이고 실패가 아닙니다
```

화면 동작은 자동 테스트가 없습니다. 화면을 바꿨다면 실제 브라우저와 폰에서 직접 확인하세요.

## 링크 형식

```
https://…/#b-<base64url( to ␟ from ␟ msg ␟ themeIndex )>
```

- 구분자는 `U+001F`, 테마는 `['evergreen','candle','crimson','ember']`의 인덱스입니다.
- 예전 형식 `#c-<hex>`도 계속 열립니다.
- 주소에서 읽은 값은 전부 신뢰하지 않는 입력으로 다룹니다. 검증 순서와 거부 조건은 [SECURITY.md](SECURITY.md)에 있습니다.

## 개인정보

- 편지는 서버로 가지 않습니다. `#` 뒤는 브라우저가 서버에 보내지 않는 부분입니다.
- **링크를 가진 사람은 누구나 편지를 읽을 수 있습니다.** 인코딩일 뿐 암호화가 아닙니다.
- 카드가 브라우저에 저장하는 것은 언어 선택과, 첫 화면 연출을 봤다는 표시 둘입니다. Google Analytics는 방문자를 구분하는 `_ga` 쿠키를 따로 저장합니다.
- Cloudflare Web Analytics도 켜져 있습니다(`app.js`의 `CF_TOKEN`). 방문만 세고, 페이지 주소는 `?`와 `#` 뒤를 뺀 채로 보냅니다.
- Google Analytics가 켜져 있습니다(`app.js`의 `GA_ID`). 메시지, 이름, 링크는 보내지 않고, 페이지 주소도 `#` 뒤를 뺀 채로 보냅니다(`utm_*` 꼬리표는 남깁니다). 자세한 내용은 [SECURITY.md](SECURITY.md).

## 사용한 것

| | 라이선스 |
|---|---|
| [three.js](https://threejs.org) 0.128.0 | MIT (`vendor/LICENSE-three.txt`) |
| Diphylleia, Instrument Serif, JetBrains Mono | SIL OFL 1.1 (`fonts/OFL-*.txt`) |
| 캐럴: Silent Night, We Wish You a Merry Christmas, Jingle Bells, The First Noel | 퍼블릭 도메인 선율을 코드로 연주 |
