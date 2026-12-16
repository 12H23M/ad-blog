# LEO GAMES 공동 GA4

기존 baksuls 속성과 웹 스트림을 유지합니다. GA4 이름은 **LEO GAMES · baksuls.com**, 측정 ID는 `G-163ZBPWB2N`입니다. 2026년 12월 16일부터 새 블로그, 이전 글과 게임에서 같은 태그를 사용합니다. 이전 기록에는 게임 ID와 서비스 구분이 없을 수 있습니다.

## 게임 한 편 추가하기

1. 블로그의 `src/content/games/<게임ID>.json`과 게임 코드에서 같은 ID를 씁니다. 영문 소문자로 시작하고 숫자와 하이픈을 포함해 40자 이내로 정합니다. 출시 후에는 변경하지 않습니다. 블로그의 공통 게임 열기 버튼과 설치 안내는 이 ID를 자동으로 읽습니다.
2. 게임 저장소에서 아래 명령으로 [공통 모듈](../public/leo/analytics.js)을 받아 버전 관리에 포함합니다. 업데이트할 때도 같은 파일의 변경점을 확인하고 테스트합니다. 별도의 GA4 속성, 스트림이나 GTM 태그는 추가하지 않습니다.

```sh
curl --fail --silent --show-error https://baksuls.com/leo/analytics.js -o public/leo-analytics.js
```

3. 새 게임의 시작 화면과 설정에 빈 요소를 마련합니다. 시작 화면의 선택지는 최초 선택 후 사라집니다. 설정에는 언제든지 변경할 수 있는 항목을 둡니다. 아래 예시는 루트 경로에 게임을 배포하고 `/privacy.html`에 한국어 및 영어(`#en`) 안내가 있는 경우입니다.

```js
import {startAnalytics} from './leo-analytics.js'
const stats = startAnalytics({
  surface: 'game',
  gameId: 'my-game',
  host: 'my-game.baksuls.com',
  path: '/'
})
stats.mount(document.querySelector('#start-consent'))
stats.mount(document.querySelector('#settings-consent'), {settings:true})

// 실제 플레이가 시작될 때 한 번 호출합니다.
function onStart(stage) {
  stats.track('level_start', {game_mode:'solo', stage_number:stage})
}
// 최종 결과가 확정될 때 한 번 호출합니다.
function onFinish(stage, won, activeSeconds) {
  stats.track('level_end', {
    game_mode:'solo', stage_number:stage, run_result:won?'won':'lost',
    play_seconds:Math.round(activeSeconds)
  })
}
```

4. 게임의 개인정보 안내에 사용 목적, 수집 항목, 선택 변경 경로를 반영합니다. `https`와 등록된 실제 호스트가 일치할 때만 동작합니다. 로컬, 미리보기 및 파일 실행에서는 비활성화됩니다. 새 이벤트나 모드가 필요하면 공통 모듈의 허용 목록과 테스트부터 갱신합니다.
5. 블로그에서 `npm test`를 실행합니다. 배포 후 새 브라우저에서 거부 시 Google Analytics 요청이 없는지, 허용 후 페이지당 `page_view` 한 건, 게임 진입당 `game_open` 한 건인지 확인합니다. 설정에서 거부한 뒤 새로 열어 수집 중단도 확인합니다.

## 확인할 지표

게임 열기(`game_click`), 로그인 성공(`login`), 전투 시작(`level_start`)을 주요 이벤트로 등록했습니다. 금액은 설정하지 않았습니다.

GA4 보고서에서 실시간 개요를 열어 이벤트 수신을 확인합니다. 탐색에서 각 게임을 **게임 ID**로 필터링하고, **서비스 구분**으로 `blog`, `archive`, `game`을 나눕니다. 홈과 여러 게임이 함께 있는 페이지는 게임 ID가 비어 있을 수 있습니다.

| 확인하려는 내용 | 이벤트와 해석 |
| --- | --- |
| 설치 안내와 이동 | `install_guide`, `install_click`에 **이동 경로**를 적용합니다. 설치 안내 페이지 도착과 스토어 이동, 주소 복사 횟수를 구분합니다. 설치 완료는 앱스토어 데이터가 있어야 확인할 수 있습니다. |
| 게임 진입과 첫 전투 | 유입경로 탐색에서 `game_click` → `game_open` → `login` → `level_start` 순으로 간접 후속 단계를 지정합니다. `pi_open`은 Pi Browser 열기 또는 주소 복사입니다. |
| 로그인 | `login_start`, `login`, `login_failed`에서 시작과 성공 및 실패를 비교합니다. 결제 재인증은 제외합니다. |
| 일간·월간 플레이어와 재방문 | 플레이어 수는 `level_start`를 발생시킨 사용자로 집계합니다. 코호트 탐색에서 첫 전투 후 다시 전투를 시작한 사용자를 일별로 봅니다. |
| 난이도와 플레이 시간 | `level_end`에 **플레이 모드**, **스테이지 번호**, **전투 결과**를 사용합니다. 완료 승률은 won ÷ (won + lost)입니다. 중단·연결 실패·페이지 종료는 각각 quit, disconnected, exit입니다. 평균 전투 시간은 **전투 플레이 시간** 합계를 해당 종료 건수로 나눕니다. |
| 협동 | `coop_create`와 `coop_join`의 **협동 역할**을 비교합니다. 두 플레이어는 각각 집계됩니다. |
| 상품 | `shop_open`, `payment_start`, `payment_success`, `payment_cancel`, `payment_pending`, `payment_failed`, `payment_recovered`를 **상품 코드** 및 **결제 환경**으로 분석합니다. testnet은 테스트입니다. 실제 매출로 집계하는 purchase 이벤트는 보내지 않습니다. |

반딧불 숲의 모드는 solo, night, daily, duo입니다. 스테이지가 없는 모드에서는 0을 씁니다. 첫 전투부터 결과까지 한 판으로 세며 전투 시간은 휴식, 일시정지, 재접속 대기, 백그라운드 시간을 제외합니다. 강제 종료나 네트워크 장애가 있으면 마지막 이벤트가 도착하지 않을 수 있습니다.

## 지역별 통계 설정

[지역 설정 함수](../functions/leo/analytics-policy.js)가 블로그와 게임의 공통 기본값을 결정합니다. 요청에는 위치를 따로 입력하지 않습니다. Cloudflare의 접속 지역으로 판정하고 클라이언트에는 설정값만 반환합니다. 국가별 설정을 변경할 때는 이 함수와 [정책 검사](../scripts/check-policy.mjs), 각 서비스의 개인정보 안내를 함께 갱신하세요.

| 응답 | 동작 |
| --- | --- |
| `auto` | 한국, 미국, 일본, 호주, 뉴질랜드, 멕시코와 캐나다에서 퀘벡을 제외하고 확인된 주·준주에 적용합니다. 별도 선택이 없을 때 통계를 켜며 작은 안내에서 거부할 수 있습니다. 닫기는 이 탭에서 안내를 숨깁니다. |
| `ask` | 그 외 지역, 캐나다 내 주·준주 미확인, 위치 미확인 및 연결 오류에 적용합니다. 직접 허용하기 전에는 GA4를 로드하지 않습니다. |
| `off` | 브라우저의 GPC 신호가 있으면 이전 허용 여부와 관계없이 GA4를 끕니다. |

기본 허용을 동의 기록으로 저장하지 않습니다. 직접 거부하면 지역을 옮겨도 쿠키가 유효한 동안 계속 꺼집니다. 지역 설정은 현재 서비스의 운영 기준이며 국가별 법률 판정표가 아닙니다. 광고나 다른 서비스의 쿠키는 별도로 관리합니다. 향후 게임이 콘텐츠 보안 정책을 사용하면 `connect-src`에서 `https://baksuls.com/leo/analytics-policy` 요청을 허용하세요. 이 요청은 쿠키와 참조 주소를 보내지 않습니다.

## 데이터 범위

- 직접 한 선택은 지원되는 브라우저에서 180일 동안 기억합니다. 같은 브라우저의 baksuls.com과 하위 도메인은 쿠키를 공유합니다. Pi Browser의 별도 저장 공간, 외부 프레임, QR을 통한 기기 전환, 쿠키 차단으로 인해 동일인이 분리되거나 집계에서 빠질 수 있습니다.
- Pi 계정명과 식별자, 로그인 토큰, 방 코드, 거래 번호, 결제 응답, 오류 원문을 보내지 않습니다. 게임 ID와 상품 코드는 출시 카탈로그의 고정값만 사용합니다. 페이지 주소에는 단순한 캠페인 이름(utm_source, utm_medium, utm_campaign)만 허용합니다. 캠페인 이름에 개인 정보를 넣지 마세요.
- 기존 GTM을 함께 설치하면 페이지가 중복 집계될 수 있습니다. GA4의 자동 외부 링크 추적이나 사용자 입력 수집을 켜기 전에는 URL, 방 초대 링크와 폼에 민감한 정보가 포함되는지 확인하세요.
