<div align="center">

# booth-krw 💴➡️🇰🇷

### 👉 [**⬇️ 지금 설치하기 ⬇️**](https://github.com/Kamilake/booth-krw/raw/main/booth-krw.user.js) 👈

[![지금 설치하기](https://img.shields.io/badge/⬇️_지금_설치하기-Tampermonkey-00485B?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://github.com/Kamilake/booth-krw/raw/main/booth-krw.user.js)

<sub>Tampermonkey / Violentmonkey 가 깔려 있으면 위 버튼을 누르는 순간 설치 화면이 짠 하고 떠요! 🎉</sub>

</div>

[BOOTH](https://booth.pm) 의 JPY 가격 옆에 한국 원화(KRW) 환산 금액을 살포시 같이 보여주는 [Tampermonkey](https://www.tampermonkey.net/) / [Violentmonkey](https://violentmonkey.github.io/) 유저스크립트예요! ✨

"이거 우리 돈으로 얼마지...? 🤔" 하고 매번 환율 계산기 켜는 게 귀찮아서 만들었어요 😅 일본어/한국어/영어 페이지 어디서든 동작하고, 실시간 환율을 가져와서 가격 아래에 요렇게 작게 붙여줘요!

```
300 JPY~
(2,847원~)
```

## 뭘 해주나요? 👀

- `300 JPY`, `1,000 JPY` 형식이랑 `¥ 300`, `¥1,000` 형식을 전부 알아채요
- 최저가 표시인 `~` 도 JPY·KRW 양쪽에 똑같이 붙여줘요
- 한화는 한 줄 아래에 작은 글씨로 살짝 표시해서 카드 모양이 안 망가져요
- 스크롤하다 새로 뜨는 상품 카드도 `MutationObserver` 가 알아서 챙겨줘요
- 환율은 12시간 동안 기억(캐싱)해둬서 괜히 자꾸 불러오지 않아요

## 어떻게 깔아요? 🛠️

1. 브라우저에 [Tampermonkey](https://www.tampermonkey.net/) (또는 Violentmonkey) 확장을 먼저 설치해요!
2. 위쪽의 [**⬇️ 지금 설치하기**](https://github.com/Kamilake/booth-krw/raw/main/booth-krw.user.js) 버튼을 누르면 확장이 "설치할래?" 하고 물어봐요 (직접 [`booth-krw.user.js`](booth-krw.user.js) 를 Raw 로 열어도 똑같아요!)
3. 설치하고 [booth.pm](https://booth.pm) 에 들어가면 가격 옆에 원화가 짠 하고 나타나요!

## 환율은 어디서 가져와요? 💱

유럽중앙은행(ECB) 데이터를 주는 무료·무인증 API [Frankfurter](https://www.frankfurter.dev/) 에서 가져와요! 환산 금액은 어디까지나 참고용이라서 실제 결제 금액이랑은 살짝 다를 수 있어요 🙏

## 라이선스 📜

[The Unlicense](LICENSE) — 퍼블릭 도메인이에요! 마음껏 복사하고 고치고 나눠주고 써주세요 💖
