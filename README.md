<div align="center">

# dol-pan

스트리머를 위한 3D 돌림판과 뽑기판

### [바로 써보기 →](https://zeratool22.github.io/dol-pan/)

[![License: MIT](https://img.shields.io/badge/license-MIT-2340f5)](LICENSE)
[![three.js r160](https://img.shields.io/badge/three.js-r160-15161a)](https://threejs.org)
![No build step](https://img.shields.io/badge/build-none-ff4b33)

[빠른 시작](#빠른-시작) · [기능](#기능) · [사용법](#사용법) · [OBS 연동](#obs-연동) · [기여하기](#기여하기)

<img src="docs/wheel.gif" alt="돌림판이 돌다가 당첨 칸에서 멈추고 결과가 나오는 모습" width="800">

</div>

dol-pan은 방송에서 바로 쓸 수 있는 추첨 도구입니다. 브라우저에서 실행되며, 설치나 회원가입이 필요 없습니다.

## 빠른 시작

**[zeratool22.github.io/dol-pan](https://zeratool22.github.io/dol-pan/)** 을 열고 <kbd>Space</kbd>를 누릅니다.

직접 내려받아 실행할 수도 있습니다. 저장소를 받은 뒤 `index.html`을 브라우저로 엽니다.

```bash
git clone https://github.com/zeratool22/dol-pan.git
```

Git을 쓰지 않는다면 **Code → Download ZIP**으로 내려받을 수 있습니다.

> [!NOTE]
> three.js와 글꼴을 CDN에서 불러오므로 인터넷 연결이 필요합니다. 판과 기록은 브라우저마다 따로 저장되며, 웹 버전과 내려받은 버전도 서로 공유하지 않습니다.

## 기능

- **실시간 3D**: 핀에 튕기는 바늘, 당첨 칸으로 다가가는 카메라, 결과에 반응하는 캐릭터
- **두 가지 판**: 비율로 추첨하는 돌림판과 최대 200칸의 뽑기판
- **시청자 차례**: 닉네임과 횟수를 등록하면 남은 횟수를 자동으로 관리
- **연속 뽑기**: 3회, 5회, 10회를 이어서 뽑고 결과를 한 화면에 요약
- **방송 화면**: 조작 버튼을 숨기고 판만 표시, 크로마키 배경 3종 지원
- **빠른 편집**: 여러 줄 붙여넣기, 실시간 확률 표시, 되돌리기
- **테마 5종**: 항목별 색상 지정 가능
- **서버 없음**: 모든 데이터를 브라우저의 `localStorage`에 저장

### 뽑기판

스티커를 끌어당겨 뜯습니다. 상품이 보일 만큼 당기면 결과가 확정됩니다.

<img src="docs/board.gif" alt="뽑기판의 스티커를 끌어당겨 뜯는 모습" width="800">

### 시청자 차례와 연속 뽑기

<img src="docs/queue.gif" alt="시청자를 차례에 등록하고 다섯 번 연속으로 뽑는 모습" width="800">

### 테마

블루룸, 토마토, 딸기우유, 레몬, 심야

<img src="docs/themes.png" alt="테마 다섯 종을 나란히 놓은 모습">

## 사용법

### 화면 구성

<img src="docs/guide.png" alt="주요 요소에 1번부터 10번까지 번호를 붙인 화면">

| 번호 | 요소 | 설명 |
| :-: | --- | --- |
| 1 | 판 종류 | 돌림판과 뽑기판 전환 |
| 2 | 현재 차례 | 시청자 닉네임과 남은 횟수 |
| 3 | 판 | 드래그로 튕기거나 가운데 얼굴을 클릭해 실행 |
| 4 | 닉네임 | 결과와 기록에 함께 표시할 이름 |
| 5 | 돌리기 | 추첨 실행 |
| 6 | 연속 횟수 | 1회, 3회, 5회, 10회 |
| 7 | 판 보관함 | 여러 판을 저장하고 전환 |
| 8 | 편집 메뉴 | 항목, 차례, 꾸미기, 기록 |
| 9 | 비율 | 당첨 비율. 환산된 확률은 오른쪽에 표시 |
| 10 | 방송 화면 | 조작 버튼과 편집 메뉴 숨기기 |

### 항목 입력

항목 이름 칸에 목록을 붙여넣으면 한 줄이 항목 하나가 됩니다.

```text
치킨*3
피자*2
★한우*0.5
굶기
```

| 표기 | 의미 |
| --- | --- |
| `이름*숫자` | 돌림판에서는 비율, 뽑기판에서는 칸 수. 생략하면 1 |
| `★이름` | 대박 항목. 금색으로 표시되고 당첨 연출이 강화됨 |

<img src="docs/edit.gif" alt="목록을 붙여넣어 돌림판을 만들고 테마를 바꾸는 모습" width="800">

### 차례 등록

**차례** 탭에서 한 줄에 한 명씩 `닉네임 횟수` 형식으로 입력합니다. 횟수를 생략하면 1회로 등록됩니다.

### 단축키

| 키 | 동작 |
| --- | --- |
| <kbd>Space</kbd> | 돌리기, 뽑기, 결과 닫기 |
| <kbd>H</kbd> | 방송 화면 전환 |
| <kbd>F</kbd> | 전체화면 전환 |
| <kbd>E</kbd> | 편집 메뉴 접기 |
| <kbd>M</kbd> | 효과음 전환 |
| 숫자 + <kbd>Enter</kbd> | 뽑기판에서 해당 번호 뜯기 |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> | 편집 되돌리기 |

## OBS 연동

1. <kbd>H</kbd>를 눌러 방송 화면으로 전환합니다.
2. OBS에서 **윈도우 캡처** 소스를 추가하고 브라우저 창을 선택합니다.
3. 배경을 제거하려면 **꾸미기 → 배경**에서 크로마키 색을 선택하고, OBS 소스에 **색상 키** 필터를 추가합니다.

<img src="docs/chroma.png" alt="크로마키 배경을 적용한 화면과 배경을 제거한 결과">

> [!TIP]
> 판에 초록색 항목이 있다면 파랑이나 자홍 배경을 사용하세요.

## 추첨 방식

당첨 항목은 애니메이션을 시작하기 전에 [`crypto.getRandomValues()`](https://developer.mozilla.org/docs/Web/API/Crypto/getRandomValues)로 결정됩니다. 회전 시간이나 "아슬아슬" 같은 연출 옵션은 확률에 영향을 주지 않습니다.

이 문서의 예시 영상은 당첨 장면을 보여주기 위해 결과를 지정해 녹화했습니다.

## 문제 해결

**애니메이션이 거의 보이지 않습니다.**
운영체제의 애니메이션 효과가 꺼져 있으면 연출을 줄여서 표시합니다. **꾸미기 → 움직임**을 **전체 연출**로 변경하세요.

**다른 PC에서 같은 판을 사용하고 싶습니다.**
판 보관함에서 **이 판 코드 복사**를 누른 뒤, 다른 PC에서 **코드 불러오기**로 가져옵니다.

## 개발

빌드 과정이 없습니다. 파일을 수정하고 새로고침하면 바로 반영됩니다.

```text
index.html   화면 구조
app.css      스타일
app.js       추첨, 편집, 차례, 기록
scene.js     three.js 기반 3D 렌더링
docs/        문서용 이미지
```

## 기여하기

버그 제보와 기능 제안은 [Issues](https://github.com/zeratool22/dol-pan/issues)에 남겨 주세요. Pull Request도 환영합니다. 큰 변경은 작업을 시작하기 전에 Issue에서 먼저 논의해 주세요.

## 사용한 프로젝트

- [three.js](https://github.com/mrdoob/three.js) (MIT)
- [Pretendard](https://github.com/orioncactus/pretendard) (OFL-1.1)
- [Bagel Fat One](https://fonts.google.com/specimen/Bagel+Fat+One) (OFL-1.1)

## 라이선스

[MIT](LICENSE) © 2026 zeratool22
