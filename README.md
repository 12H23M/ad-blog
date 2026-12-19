# LEO GAMES 블로그

[한국어 홈](https://www.baksuls.com/) · [English](https://baksuls.com/en/) · [게임](https://baksuls.com/games/) · [설치 안내](https://baksuls.com/install/) · [이전 글](https://baksuls.com/archive/)

Astro가 콘텐츠를 읽어 정적 페이지를 만듭니다. 이 저장소는 게임 블로그용입니다. 게임 서버와 계정, 결제는 별도 프로젝트에서 관리합니다.

## 게임 추가

1. 영문 소문자와 하이픈으로 게임 ID를 정합니다. 예를 들어 반딧불 숲의 ID는 `lantern-grove`입니다. 한번 공개하면 기존 링크가 깨지지 않도록 유지하세요.
2. [반딧불 숲 데이터](src/content/games/lantern-grove.json)를 `src/content/games/게임ID.json`으로 복사합니다. 한국어와 영어로 이름, 장르, 소개, 특징을 입력합니다. `order`가 가장 작은 게임이 홈 표지에 표시됩니다.
3. 공개할 그림과 음악만 `public/leo/게임ID/`에 넣습니다. 데이터 파일의 경로는 `/leo/게임ID/파일명`으로 시작합니다. 표지 그림은 가운데에 인물이 모인 정사각형이 잘 맞습니다. 게임 아이콘과 실제 플레이 주소를 지정하세요. 플레이 조건은 `requirement`에 적습니다. 음원, 화면 캡처, 게임 개인정보처리방침은 해당할 때만 넣습니다.
4. `install.intro`와 `install.steps`를 해당 게임에 맞춰 작성합니다. 각 단계에 제목과 설명을 넣고 필요하면 `links`로 스토어 버튼을, `address`로 복사 가능한 주소를, `qr`로 같은 주소의 QR 이미지를 넣습니다. 다른 게임의 Pi 안내나 링크가 남지 않았는지 확인합니다.
5. 저장하면 게임 목록, 상세 페이지, 설치 안내가 만들어집니다. 게임이 두 편 이상이면 홈에 게임 목록이 생기고 블로그에 게임 필터가 표시됩니다. 게임별 설치 안내는 `/install/#게임ID`로 연결됩니다.
6. [게임과 블로그 GA4 설정 안내](docs/LEO-GA4.md)에 따라 블로그에서는 게임 링크 클릭을, 게임 전용 속성에서는 실제 게임 실행을 기록하세요.

## 새 글 작성

[첫 판 공략](src/content/journal/lantern-grove/ko/first-wave.md)을 참고해 `src/content/journal/게임ID/ko/글ID.md`를 작성합니다. 영어 글은 같은 ID로 `en`에 둡니다. 한 언어만 발행할 수도 있습니다. 글이 없는 언어로 전환하면 그 언어의 글 목록이 열립니다.

- 머리말에는 `title`, `description`, `category`, `date`, `cover`, `alt`를 적습니다. `date`는 `2026-12-16T09:00:00+09:00` 형식입니다. 최근 글 세 편이 언어별 홈에 표시됩니다.
- 기존 글의 내용이 바뀌면 최초 발행일은 유지하고 `updated`에 수정 시각을 같은 형식으로 적습니다. 글 본문, 검색용 구조화 데이터와 사이트맵에 함께 반영됩니다.
- 게임 데이터의 `platform`은 한국어와 영어로 표시할 플랫폼 이름입니다. 홈과 게임 소개에서 추천할 글은 `spotlight.slug`에 양쪽 언어에 공통으로 있는 글 ID를, `spotlight.label`에 언어별 링크 문구를 넣어 지정합니다.
- 초안은 `draft: true`를 넣으면 목록, 페이지, RSS에서 제외됩니다. 이 저장소는 공개되어 있으므로 비공개 자료는 커밋하지 마세요.
- 글의 주소는 `/blog/게임ID/글ID/`입니다. 영문 주소 앞에는 `/en`을 붙입니다. 언어별 피드는 [한국어 RSS](https://baksuls.com/rss.xml)와 [English RSS](https://baksuls.com/en/rss.xml)입니다.

## 확인과 배포

```sh
npm ci
npm run dev
npm test
npm run preview
```

개발 서버는 Ctrl+C로 종료합니다. `npm test`는 정적 빌드 후 내부 링크, 앵커, 게임 실행과 설치 링크, 이전 포스트 경로를 검사합니다. 실제 기기에서는 스토어 링크와 QR, 게임 접속을 확인합니다.

이 저장소의 main 브랜치에 푸시하면 Cloudflare Pages의 baksuls 프로젝트가 배포합니다. 배포 결과는 해당 커밋의 Cloudflare Pages 검사에서 확인합니다. www.baksuls.com은 baksuls.com으로 연결됩니다.

이전 블로그의 글은 `src/content/posts/`에 남아 있고 기존 `/blog/글ID/` 주소를 유지합니다. 새 게임 글은 `journal`에만 추가하세요.
