// ==UserScript==
// @name         BOOTH JPY → KRW 병기
// @namespace    https://github.com/Kamilake/booth-krw
// @version      1.0.0
// @description  booth.pm 의 JPY 가격 옆에 (원) 환산 금액을 괄호로 병기합니다. 실시간 환율을 12시간 캐싱.
// @author       Kamilake
// @match        *://*.booth.pm/*
// @match        *://booth.pm/*
// @icon         https://asset.booth.pm/favicon.ico
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @connect      api.frankfurter.dev
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const CACHE_KEY = 'booth_krw_rate_cache';
  const CACHE_TTL = 12 * 60 * 60 * 1000; // 12시간
  const API_URL = 'https://api.frankfurter.dev/v1/latest?base=JPY&symbols=KRW';

  const KRW_CLASS = 'booth-krw-line'; // 삽입하는 한화 요소 식별용

  // BOOTH 의 JPY 가격 표기 두 가지를 모두 처리:
  //   - "1,000 JPY" / "300 JPY"  (ko/en/ja 본문 공통)
  //   - "¥ 300" / "¥1,000"        (ja 페이지 상품 카드 등)
  // 뒤에 "~"(최저가 시작 표시)가 올 수 있으므로 캡처한다.
  // 숫자 뒤는 \b(단어 경계)로 끝맺어 백트래킹으로 숫자가 잘리는 것을 방지.
  const PRICE_RE =
    /¥\s*(\d{1,3}(?:,\d{3})*|\d+)\b(~?)|(\d{1,3}(?:,\d{3})*|\d+)\s*JPY\b(~?)/;

  let rate = null; // 1 JPY 당 KRW

  // ── 환율 가져오기 (캐시 우선) ─────────────────────────────
  function getRate() {
    return new Promise((resolve, reject) => {
      try {
        const cached = JSON.parse(GM_getValue(CACHE_KEY, 'null'));
        if (cached && Date.now() - cached.ts < CACHE_TTL && cached.rate) {
          resolve(cached.rate);
          return;
        }
      } catch (e) { /* 캐시 파싱 실패 시 무시하고 새로 받음 */ }

      GM_xmlhttpRequest({
        method: 'GET',
        url: API_URL,
        timeout: 10000,
        onload: (res) => {
          try {
            const data = JSON.parse(res.responseText);
            const r = data?.rates?.KRW;
            if (typeof r === 'number' && r > 0) {
              GM_setValue(CACHE_KEY, JSON.stringify({ rate: r, ts: Date.now() }));
              resolve(r);
            } else {
              reject(new Error('환율 응답 형식 오류'));
            }
          } catch (e) {
            reject(e);
          }
        },
        onerror: reject,
        ontimeout: () => reject(new Error('환율 API 타임아웃')),
      });
    });
  }

  // ── 금액 포맷 ────────────────────────────────────────────
  function toKRW(jpy) {
    return Math.round(jpy * rate).toLocaleString('ko-KR') + '원';
  }

  // ── 텍스트 노드 하나를 변환 ───────────────────────────────
  // 텍스트 값은 그대로 두고, 가격 텍스트 노드 바로 뒤에
  // <span class="booth-krw-line">(2,847원~)</span> 을 삽입한다.
  // (줄바꿈/작은 폰트는 CSS 로 처리, ~ 는 JPY·KRW 양쪽에 표시)
  function processTextNode(node) {
    const m = node.nodeValue.match(PRICE_RE);
    if (!m) return;

    const parent = node.parentElement;
    if (!parent) return;

    // 이미 바로 뒤에 한화 요소가 있으면 건너뜀 (멱등성)
    const sib = node.nextSibling;
    if (sib && sib.nodeType === Node.ELEMENT_NODE &&
        sib.classList && sib.classList.contains(KRW_CLASS)) {
      return;
    }

    const digits = m[1] ?? m[3];       // ¥ 형식(1) 또는 JPY 형식(3)
    const tilde = m[2] || m[4] || '';  // 최저가 "~" 여부
    const jpyNum = parseInt(digits.replace(/,/g, ''), 10);
    if (!Number.isFinite(jpyNum)) return;

    const span = document.createElement('span');
    span.className = KRW_CLASS;
    span.textContent = `(${toKRW(jpyNum)}${tilde})`;
    node.after(span);
  }

  // ── 주어진 루트 아래의 모든 텍스트 노드 탐색 ──────────────
  function scan(root) {
    if (!rate) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        // 우리가 삽입한 한화 요소 내부의 텍스트는 제외
        if (n.parentElement && n.parentElement.classList &&
            n.parentElement.classList.contains(KRW_CLASS)) {
          return NodeFilter.FILTER_REJECT;
        }
        return PRICE_RE.test(n.nodeValue)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(processTextNode);
  }

  // ── 동적 변경 감시 ───────────────────────────────────────
  function observe() {
    const obs = new MutationObserver((mutations) => {
      for (const mut of mutations) {
        for (const added of mut.addedNodes) {
          if (added.nodeType === Node.ELEMENT_NODE) scan(added);
          else if (added.nodeType === Node.TEXT_NODE) processTextNode(added);
        }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  // ── 스타일 주입 ──────────────────────────────────────────
  function injectStyle() {
    const style = document.createElement('style');
    style.textContent = `
      .${KRW_CLASS} {
        display: block;        /* 항상 줄바꿈 */
        font-size: 0.85em;     /* 약간 작은 폰트 */
        font-weight: normal;
        opacity: 0.75;         /* 연하게 */
        line-height: 1.2;
        white-space: nowrap;   /* 한화 줄은 줄바꿈 방지 */
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  // ── 시작 ─────────────────────────────────────────────────
  injectStyle();
  getRate()
    .then((r) => {
      rate = r;
      scan(document.body);
      observe();
    })
    .catch((err) => {
      console.warn('[BOOTH KRW] 환율을 가져오지 못했습니다:', err);
    });
})();
