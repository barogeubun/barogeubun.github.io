// 바로그분 소개 페이지 동작(키보드·움직임 줄이기를 지킨다).
// 외부 라이브러리 없음. 스크립트가 없으면(<html>에 theme-boot.js의 js 클래스가 없음) FAQ 답·시나리오 4개를 모두 펼쳐 보이고,
// 스크립트 없이는 동작하지 않는 단추(메뉴·화면 모드·재생·크게 보기·넘김)는 site.css가 숨긴다(r32). 접는 상태는 여기서 처음에 만든다.
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js'); // theme-boot.js가 중간에 멈췄어도 아래 숨김 처리와 CSS(.js)가 어긋나지 않게
  // 스크립트가 있을 때만 접는 것(data-js-hidden): CSS(.js [data-js-hidden])가 첫 그리기부터 숨기고, 여기서 hidden으로 바꾼다.
  Array.prototype.forEach.call(document.querySelectorAll('[data-js-hidden]'), function (el) { el.hidden = true; el.removeAttribute('data-js-hidden'); });
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = mqReduce.matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- 화면 모드: 밝기(라이트·다크·시스템) + 색 보기(기본·선명하게·색약 친화·흑백) ---------- */
  var THEME_KEY = 'barogeubun-site-theme', VISION_KEY = 'barogeubun-site-vision';
  var THEME_LABEL = { light: '라이트', dark: '다크', system: '시스템' };
  var VISION_SHORT = { default: '', contrast: '선명하게', cvd: '색약 친화', gray: '흑백' }; // 알약 단추에 붙이는 짧은 이름
  // 색약 친화(data-color-mode="cvd")면 앱 화면 그림을 -cvd 판으로 바꾼다. 지금 메뉴에는 없다.
  var APP_IMG = /(assets\/shots\/[a-z-]+?-(?:light|dark))(?:-cvd)?\.webp$/;
  function cvdSuffix() { return root.getAttribute('data-color-mode') === 'cvd' ? '-cvd' : ''; }
  function syncAppImages() {
    var suffix = cvdSuffix();
    $$('img[src*="assets/shots/"]').forEach(function (img) {
      var src = img.getAttribute('src'), m = src.match(APP_IMG);
      if (m && src !== m[1] + suffix + '.webp') img.setAttribute('src', m[1] + suffix + '.webp');
    });
  }
  var mqContrast = window.matchMedia('(prefers-contrast: more)');
  function currentTheme() { return root.getAttribute('data-theme-choice') || 'light'; }
  function currentVision() { return root.getAttribute('data-vision-choice') || 'default'; }
  function remember(key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* 기억하지 못해도 동작은 같다 */ } }
  function applyTheme(choice) {
    if (choice === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', choice);
    root.setAttribute('data-theme-choice', choice);
    remember(THEME_KEY, choice);
    syncTheme();
    syncAppImages();
  }
  function applyVision(v) {
    root.setAttribute('data-vision-choice', v);
    if (v === 'cvd' || v === 'gray') root.setAttribute('data-color-mode', v); else root.removeAttribute('data-color-mode');
    if (v === 'cvd') root.setAttribute('data-cvd', 'on'); else root.removeAttribute('data-cvd'); // 앱 토큰(tokens.css)의 색약 친화 이름
    if (v === 'contrast' || mqContrast.matches) root.setAttribute('data-contrast', 'more'); else root.removeAttribute('data-contrast');
    remember(VISION_KEY, v);
    syncTheme();
    syncAppImages();
  }
  function syncTheme() {
    // OS 대비 증가로 '선명하게'가 켜져 있으면(기본을 골라도 끌 수 없다) 메뉴도 '선명하게'를 눌린 것으로 보여 준다(r32).
    var c = currentTheme(), v = currentVision() === 'default' && mqContrast.matches ? 'contrast' : currentVision();
    var label = THEME_LABEL[c] + (VISION_SHORT[v] ? ' · ' + VISION_SHORT[v] : '');
    $$('[data-theme-label]').forEach(function (l) { l.textContent = label; });
    $$('[data-theme-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === c)); });
    $$('[data-vision-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vision-set') === v)); });
    syncThemeColor();
  }
  // 브라우저 띠 색(theme-color)을 지금 보이는 바탕색에 맞춘다(r33). HTML에는 라이트 값 하나만 두고,
  // 다크·시스템 다크에서는 실제 body 바탕(토큰 계산값)을 넣는다. 색값을 여기 따로 적지 않는다.
  var themeColor = $('meta[name="theme-color"]');
  function syncThemeColor() {
    if (!themeColor || !document.body) return;
    var bg = getComputedStyle(document.body).backgroundColor;
    if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') themeColor.setAttribute('content', bg);
  }
  var mqDark = window.matchMedia('(prefers-color-scheme: dark)');
  mqDark.addEventListener && mqDark.addEventListener('change', syncThemeColor); // 시스템을 고른 채 OS 밝기가 바뀔 때
  $$('[data-theme-set]').forEach(function (b) { b.addEventListener('click', function () { applyTheme(b.getAttribute('data-theme-set')); }); });
  $$('[data-vision-set]').forEach(function (b) { b.addEventListener('click', function () { applyVision(b.getAttribute('data-vision-set')); }); });
  mqContrast.addEventListener && mqContrast.addEventListener('change', function () { applyVision(currentVision()); });
  syncTheme();
  syncAppImages(); // 저장된 색약 친화를 첫 로드에도 반영한다(r31: 전에는 메뉴를 눌러야 바뀌었다)

  // 마우스를 올려 연 메뉴(hover)를 누르면 닫지 않고 그대로 고정한다(r32: 올리자마자 누르면 닫히던 문제).
  // 고정된 메뉴는 마우스가 나가도 열려 있고, 단추를 다시 누르거나 바깥을 누르거나 Esc·포커스가 나가면 닫힌다.
  function hoverMenu(box, toggle, panel, onOpen) {
    var closeTimer, byHover = false;
    function open(focusFirst, hover) {
      clearTimeout(closeTimer);
      byHover = !!hover;
      panel.hidden = false; toggle.setAttribute('aria-expanded', 'true');
      if (focusFirst) onOpen();
    }
    function close(returnFocus) {
      clearTimeout(closeTimer);
      byHover = false;
      panel.hidden = true; toggle.setAttribute('aria-expanded', 'false');
      if (returnFocus) toggle.focus();
    }
    toggle.addEventListener('click', function () {
      if (panel.hidden) open(false);
      else if (byHover) { byHover = false; clearTimeout(closeTimer); } // 올려서 연 것을 누르면 고정
      else close(false);
    });
    // 올려서 연 판 안의 항목을 눌러도(예: 화면 모드 '다크') 고정한다. 전에는 마우스가 나가면 닫히며 누른 항목의 포커스가 사라졌다(r34).
    panel.addEventListener('click', function () { if (byHover) { byHover = false; clearTimeout(closeTimer); } });
    if (window.matchMedia('(hover: hover)').matches) {
      box.addEventListener('mouseenter', function () { clearTimeout(closeTimer); if (panel.hidden) open(false, true); });
      // 마우스가 나가 닫힐 때 포커스가 판 안에 있었으면(키보드로 들어간 경우 등) 단추로 돌려준다(숨은 항목에 남으면 BODY로 빠짐).
      box.addEventListener('mouseleave', function () {
        if (byHover) closeTimer = setTimeout(function () {
          var inside = panel.contains(document.activeElement);
          close(false);
          if (inside) toggle.focus({ preventScroll: true });
        }, 150);
      });
    }
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) close(false); });
    box.addEventListener('focusout', function (e) { if (!box.contains(e.relatedTarget)) close(false); });
    return { open: open, close: close };
  }

  // 화면 모드 메뉴: 마우스를 올리면 펼쳐지고(메가 메뉴와 같은 150ms 여유), 누르거나 Enter·Space·↓로도 연다.
  $$('[data-view-menu]').forEach(function (menu) {
    var toggle = $('[data-view-toggle]', menu), panel = $('[data-view-panel]', menu);
    var opts = $$('button', panel);
    var m = hoverMenu(menu, toggle, panel, function () {
      (opts.filter(function (o) { return o.getAttribute('aria-pressed') === 'true'; })[0] || opts[0]).focus();
    });
    var open = m.open, close = m.close;
    toggle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); open(true); }
      else if (e.key === 'Escape') close(true);
    });
    panel.addEventListener('keydown', function (e) {
      var i = opts.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); opts[(i + 1) % opts.length].focus(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); opts[(i - 1 + opts.length) % opts.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); opts[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); opts[opts.length - 1].focus(); }
    });
    // 메뉴를 쓰려는 신호(마우스 올림·포커스)가 오면 다른 테마 그림을 미리 받는다(warmOtherTheme).
    menu.addEventListener('pointerenter', warmOtherTheme);
    menu.addEventListener('focusin', warmOtherTheme);
  });
  function isDark() {
    var t = root.getAttribute('data-theme');
    return t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  // 다른 테마 그림 미리 받기(r31). 테마 그림(.only-light·.only-dark)은 모두 lazy라 숨은 테마 판은 받지 않는다.
  // 화면 모드를 바꾸려는 신호가 오면 지금 화면 안의 숨은 테마 판(첫 화면이면 히어로 그림)을 eager로 바꿔 미리 받아,
  // 바꾸는 순간 빈 화면이 생기지 않게 한다. 메뉴를 쓰지 않으면 받지 않는다. 시스템 테마가 바뀔 때는 그때 받는다.
  function warmOtherTheme() {
    var hidden = isDark() ? 'only-light' : 'only-dark', vh = window.innerHeight;
    $$('img.' + hidden + '[loading="lazy"]').forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) img.setAttribute('loading', 'eager');
    });
  }
  // 휴대폰 메뉴: 밝기 칸이 화면에 보이면 미리 받는다(메뉴가 닫혀 있으면 보이지 않으므로 받지 않는다).
  var mTheme = $('#mobile-menu [data-theme-set]');
  if (mTheme && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      if (es.some(function (en) { return en.isIntersecting; })) warmOtherTheme();
    }).observe(mTheme.parentElement);
  }

  /* ---------- 스크롤은 브라우저 기본 그대로(관성 휠은 쓰지 않는다) ---------- */
  var header = $('.site-header');
  function headerOffset() { return header ? header.getBoundingClientRect().height + 8 : 0; }
  // 보는 중에 움직임 줄이기를 켜면 히어로 자동 넘김·움직이는 화면도 바로 멈춘다. 끌 때는 멈춘 채로 두고 단추로 다시 본다.
  var onReduceMotion = [];
  mqReduce.addEventListener && mqReduce.addEventListener('change', function () {
    reduceMotion = mqReduce.matches;
    if (reduceMotion) onReduceMotion.forEach(function (fn) { fn(); });
  });

  // 같은 페이지 링크: 부드럽게 이동하고, 도착한 곳에 포커스를 옮긴다.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id === 'top' ? document.getElementById('top') : document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    var y = id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - headerOffset();
    window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });

  /* ---------- 머리말: 내리면 숨고 올리면 나타난다(20px 아래 / 10px 위, 200ms) ---------- */
  var lastY = window.scrollY, accDown = 0, accUp = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY, d = y - lastY; lastY = y;
    if (!header) return;
    var menuOpen = !!$('[data-dropdown-panel]:not([hidden])') || header.contains(document.activeElement);
    if (d > 0) { accDown += d; accUp = 0; } else { accUp -= d; accDown = 0; }
    if (y < 200 || menuOpen || accUp > 10) header.classList.remove('is-hidden');
    else if (accDown > 20) header.classList.add('is-hidden');
  }, { passive: true });

  /* ---------- 메가 메뉴(마우스 올림 + Enter/Space, 화살표, Esc) ---------- */
  $$('[data-dropdown]').forEach(function (dd) {
    var toggle = $('[data-dropdown-toggle]', dd), panel = $('[data-dropdown-panel]', dd);
    var links = $$('a', panel);
    var m = hoverMenu(dd, toggle, panel, function () { links[0].focus(); });
    var open = m.open, close = m.close;
    toggle.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); open(true); } });
    panel.addEventListener('keydown', function (e) {
      var i = links.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); links[(i + 1) % links.length].focus(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
    });
    toggle.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
    links.forEach(function (a) { a.addEventListener('click', function () { close(false); }); });
  });

  /* ---------- 모바일 메뉴(전체 화면, 포커스 가둠, Esc로 닫고 포커스 복귀) ---------- */
  var menu = $('#mobile-menu'), openBtn = $('[data-menu-open]');
  function focusables(el) { return $$('a[href], button:not([disabled])', el).filter(function (n) { return n.offsetParent !== null; }); }
  function openMenu() {
    menu.hidden = false; openBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden';
    var f = focusables(menu); if (f.length) f[0].focus();
  }
  function closeMenu(returnFocus) {
    if (menu.hidden) return;
    menu.hidden = true; openBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
    if (returnFocus !== false) openBtn.focus({ preventScroll: true }); // sticky 머리말 단추에 포커스하면 원래 자리로 튀는 것 방지
  }
  if (menu && openBtn) {
    openBtn.addEventListener('click', openMenu);
    $$('[data-menu-close]', menu).forEach(function (b) { b.addEventListener('click', function () { closeMenu(); }); });
    $$('[data-menu-link]', menu).forEach(function (a) { a.addEventListener('click', function () { closeMenu(false); }); });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(menu); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    var wide = window.matchMedia('(min-width: 992px)');
    var onWide = function () { if (wide.matches) closeMenu(false); };
    wide.addEventListener ? wide.addEventListener('change', onWide) : wide.addListener(onWide);
  }

  /* ---------- 가로 넘김(Swiper 모양: 끝에 맞춰 넘김, 화살표·트랙패드·키보드) ---------- */
  // [data-carousel-track]는 가로로 넘기는 틀(이름 붙은 영역, 키보드 포커스)이고, 그 안의 ul이 카드 목록이다(r30).
  // 넓은 화면(약속 4장을 한 줄에 다 보여 줌)처럼 넘길 것이 없으면 이름 붙은 영역·키보드 포커스·"옆으로 넘겨 보기" 이름을 뗀다(r32).
  $$('[data-carousel]').forEach(function (car) {
    var track = $('[data-carousel-track]', car), items = $$(':scope > ul > li', track);
    var prev = $('[data-carousel-prev]', car), next = $('[data-carousel-next]', car), status = $('[data-carousel-status]', car);
    var regionLabel = track.getAttribute('aria-label');
    function syncScrollable() {
      if (track.scrollWidth > track.clientWidth + 2) {
        track.setAttribute('role', 'region'); track.setAttribute('aria-label', regionLabel); track.tabIndex = 0;
      } else {
        track.removeAttribute('role'); track.removeAttribute('aria-label'); track.removeAttribute('tabindex');
      }
    }
    function stepW() { return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth; }
    function atEnd() { return track.scrollLeft + track.clientWidth >= track.scrollWidth - 2; }
    // 위치 안내는 낭독기용 문장("약속 4개 중 1번째")으로 쓴다. "1 / 4"는 '슬래시'로 읽혀서다(r33). 넘길 것이 없으면 비운다.
    var noun = status && status.getAttribute('data-carousel-status') || '항목';
    function update() {
      var i = atEnd() ? items.length - 1 : Math.round(track.scrollLeft / Math.max(1, stepW()));
      if (status) status.textContent = track.scrollWidth > track.clientWidth + 2 ? noun + ' ' + items.length + '개 중 ' + (i + 1) + '번째' : '';
      prev.setAttribute('aria-disabled', String(track.scrollLeft <= 2));
      next.setAttribute('aria-disabled', String(atEnd()));
    }
    function go(dir) { track.scrollBy({ left: dir * stepW(), behavior: reduceMotion ? 'auto' : 'smooth' }); }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    var t; track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(update, 80); }, { passive: true });
    window.addEventListener('resize', function () { syncScrollable(); update(); });
    syncScrollable(); update();
  });

  /* ---------- 자주 묻는 질문(높이 펼침: 열기 500ms, 닫기 300ms) ---------- */
  // 스크립트가 없으면 답이 모두 펼쳐져 있다(HTML: aria-expanded="true"). 여기서 접힌 상태로 시작한다(답은 맨 위에서 hidden).
  // 빠르게 여러 번 눌러도 상태가 꼬이지 않게 이전 움직임을 멈추고, 지금 높이에서 이어 간다(r32).
  $$('.faq-item button[aria-controls]').forEach(function (b) {
    var panel = document.getElementById(b.getAttribute('aria-controls')), anim = null;
    b.setAttribute('aria-expanded', String(!panel.hidden));
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      var from = panel.hidden ? 0 : panel.offsetHeight; // 움직이는 중이면 그 순간의 높이
      b.setAttribute('aria-expanded', String(!open));
      if (anim) { anim.cancel(); anim = null; }
      if (reduceMotion || !panel.animate) { panel.hidden = open; return; }
      if (open) {
        anim = panel.animate([{ height: from + 'px' }, { height: '0px' }], { duration: 300, easing: 'ease' });
        anim.onfinish = function () { anim = null; if (b.getAttribute('aria-expanded') === 'false') panel.hidden = true; };
      } else {
        panel.hidden = false;
        anim = panel.animate([{ height: from + 'px' }, { height: panel.offsetHeight + 'px' }], { duration: 500, easing: 'ease' });
        anim.onfinish = function () { anim = null; };
      }
    });
  });

  /* ---------- 크게 보기(라이트박스, 테마에 맞는 전체 화면 이미지) ---------- */
  var zoom = $('#zoom'), zoomImg = $('[data-zoom-img]'), zoomFrom = null;
  $$('[data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!zoom || !zoom.showModal) return;
      zoomFrom = b;
      // data-zoom-fixed: 테마와 상관없는 그림(K-에듀파인 연습 화면(가상 자료)은 늘 밝은 판)
      var fixed = b.hasAttribute('data-zoom-fixed');
      var name = b.getAttribute('data-zoom');
      zoomImg.src = 'assets/shots/' + name + (fixed ? '' : (isDark() ? '-dark' : '-light') + cvdSuffix()) + '.webp';
      // 페이지 그림처럼 다크 판이면 대체 글에 "다크"를 붙인다. "(합성 예시 자료)"로 끝나면 괄호 안에 함께 적는다.
      var alt = b.getAttribute('data-zoom-alt') || '';
      if (alt && isDark() && !fixed) alt = /\)$/.test(alt) ? alt.replace(/\)$/, ', 다크)') : alt + '(다크)';
      zoomImg.alt = alt;
      zoom.showModal();
    });
  });
  if (zoom) {
    $('[data-zoom-close]', zoom).addEventListener('click', function () { zoom.close(); });
    zoom.addEventListener('click', function (e) { if (e.target === zoom) zoom.close(); });
    zoom.addEventListener('close', function () { if (zoomFrom) zoomFrom.focus(); });
  }

  /* ---------- 내려받기 ----------
     PC 프로그램은 index.html의 진짜 링크(GitHub Releases, 스크립트 없이도 동작).
     확장 프로그램 스토어 주소는 게시 도구가 채운다(publish_config.json). 아직 비어 있으면(또는 자리표시 그대로면)
     링크를 떼고 '준비 중' 회색 단추로 바꾼다. 같은 단추를 다시 눌러도 낭독기가 다시 읽게 안내를 잠깐 비웠다가 다시 쓴다. */
  var msgTimer;
  function say(text) {
    var msg = $('[data-download-message]');
    if (!msg) return;
    clearTimeout(msgTimer);
    msg.textContent = '';
    msgTimer = setTimeout(function () { msg.textContent = text; }, 150);
  }
  // 스토어 버튼은 처음부터 '스토어 준비 중'(스크립트가 없어도 눌리지 않음). 게시 도구가 채운 주소(data-href)가 있으면 링크로 바꾼다.
  $$('a[data-store]').forEach(function (a) {
    var name = a.getAttribute('data-store'), href = a.getAttribute('data-href') || '';
    // 12-07: 스토어 심사 중(data-pending="1")이면 Chrome 웹 스토어 주소로 연다. 같은 브라우저(웨일)에서 열리고 웨일도 그 확장을 설치할 수 있다.
    // 승인되면 게시 설정의 EXTENSION_WHALE_PENDING을 비우고 다시 게시한다(publish/웨일_승인_뒤_되돌리기.cmd).
    var viaChrome = false;
    if (a.getAttribute('data-pending') === '1') {
      var chromeHref = ($('a[data-store="Chrome"]') || a).getAttribute('data-href') || '';
      if (name !== 'Chrome' && /^https:\/\//.test(chromeHref) && chromeHref.indexOf('{' + '{') < 0) { href = chromeHref; viaChrome = true; }
      else href = '';
    }
    if (/^https:\/\//.test(href) && href.indexOf('{' + '{') < 0) {
      a.setAttribute('href', href);
      ['role', 'tabindex', 'aria-disabled'].forEach(function (n) { a.removeAttribute(n); });
      a.classList.remove('download-soon');
      var state = $('.download-state', a);
      if (viaChrome) {
        a.setAttribute('data-via', 'Chrome');
        if (state) state.textContent = 'Chrome 웹 스토어에서 설치';
        a.setAttribute('aria-label', name + ' 확장 프로그램, 스토어 심사 중이라 Chrome 웹 스토어에서 설치하기');
        return;
      }
      if (state) state.textContent = '설치하기';
      a.setAttribute('aria-label', name + ' 확장 프로그램 설치하기');
      return;
    }
    // 크롬 스토어가 열려 있으면 그쪽으로 안내한다(웨일·삼성 인터넷은 Chrome 웹 스토어 확장을 설치할 수 있다).
    var chrome = $('a[data-store="Chrome"]');
    var chromeReady = name !== 'Chrome' && chrome && /^https:\/\//.test(chrome.getAttribute('data-href') || '') && (chrome.getAttribute('data-href') || '').indexOf('{' + '{') < 0;
    var text = chromeReady
      ? name + ' 스토어는 아직 심사 중이에요. 그동안은 Chrome 웹 스토어 버튼으로 설치할 수 있어요.'
      : name + ' 확장 프로그램은 스토어 등록을 준비하고 있어요. 등록되면 이 버튼으로 바로 설치할 수 있어요.';
    function notice(e) { e.preventDefault(); say(text); }
    a.addEventListener('click', notice);
    a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') notice(e); });
  });

  // 12-07: 지금 쓰는 브라우저의 스토어 버튼만 PC 프로그램 버튼처럼 진하게 보인다(셋 중 하나만 설치하므로).
  // 삼성 인터넷은 Chrome 웹 스토어 확장을 쓴다. 알 수 없는 브라우저나 아직 주소가 없는 스토어면 셋 다 그대로 둔다.
  (function () {
    var ua = navigator.userAgent || '';
    var name = /Whale\//.test(ua) ? 'Whale'
      : /Edg\//.test(ua) ? 'Microsoft Edge'
      : /(SamsungBrowser|Chrome)\//.test(ua) ? 'Chrome' : '';
    var a = name && $('a[data-store="' + name + '"]');
    // 12-07: 웨일 스토어가 아직 열리지 않았으면(주소 없음) 웨일에서도 설치되는 Chrome 웹 스토어 버튼을 진하게.
    if (a && name === 'Whale' && a.classList.contains('download-soon')) a = $('a[data-store="Chrome"]');
    if (!a || a.classList.contains('download-soon')) return;
    a.classList.add('download-primary');
    var state = $('.download-state', a);
    if (a.getAttribute('data-via') === 'Chrome') {
      if (state) state.textContent = 'Chrome 웹 스토어에서 설치 · 지금 쓰는 브라우저';
      a.setAttribute('aria-label', a.getAttribute('aria-label') + ', 지금 쓰는 브라우저');
      return;
    }
    if (state) state.textContent = '설치하기 · 지금 쓰는 브라우저';
    a.setAttribute('aria-label', a.getAttribute('data-store') + ' 확장 프로그램 설치하기, 지금 쓰는 브라우저');
  })();

  /* ---------- 첫 화면 소개 영상: 소리 없이 자동 재생 ----------
     화면에 보이는 동안만 소리 없이 재생하고, 나가면 멈춘다(소리는 조절 막대에서 켠다).
     움직임 줄이기·데이터 절약 모드, 좁은 화면이면 자동 재생하지 않는다. 사람이 직접 멈추거나 재생하면 그 뒤로는 손대지 않는다. */
  var heroVideo = $('#hero-video video');
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  // 휴대전화(좁은 화면)에서는 데이터를 아끼려고 자동 재생하지 않는다. 눌러서 본다.
  var wide = window.matchMedia('(min-width: 768px)').matches;
  if (heroVideo && wide && !reduceMotion && !saveData && 'IntersectionObserver' in window) {
    var userControlled = false, autoPlaying = false;
    heroVideo.muted = true;
    heroVideo.setAttribute('muted', '');
    ['pause', 'play'].forEach(function (type) {
      heroVideo.addEventListener(type, function () { if (!autoPlaying) userControlled = true; });
    });
    function autoPlay(on) {
      if (userControlled) return;
      autoPlaying = true;
      var done = function () { autoPlaying = false; };
      if (on) {
        var p = heroVideo.play();
        if (p && p.then) p.then(done, done); else done();
      } else {
        heroVideo.pause();
        done();
      }
    }
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { autoPlay(en.isIntersecting); });
    }, { threshold: 0.5 }).observe(heroVideo);
    onReduceMotion.push(function () { autoPlay(false); userControlled = true; });
  }

  /* ---------- 움직이는 화면(r18): 정지 화면(still-*) ↔ 반복 WebP(motion-*) ----------
     처음엔 정지 화면. 화면에 들어오면 움직이고(움직임 줄이기면 멈춘 채로, 보는 중에 켜도 멈춤), 단추로 언제든 멈추거나 다시 봐요.
     단추 이름은 HTML에서 구획마다 다르게 고정("근거 보기 움직임 멈추기"), 멈춤은 aria-pressed="true", 말풍선(data-tip)만 바뀐다(r32). */
  $$('[data-motion-box]').forEach(function (box) {
    var btn = $('[data-motion-toggle]', box), imgs = $$('img[data-motion]', box), userPaused = reduceMotion;
    function set(on) {
      imgs.forEach(function (img) {
        var s = img.getAttribute('src'), n = on ? s.replace('/still-', '/motion-') : s.replace('/motion-', '/still-');
        if (n !== s) img.setAttribute('src', n);
      });
      btn.setAttribute('aria-pressed', String(!on));
      btn.setAttribute('data-tip', on ? '움직임 멈추기' : '움직임 다시 보기');
    }
    set(false);
    onReduceMotion.push(function () { userPaused = true; set(false); });
    btn.addEventListener('click', function () { userPaused = btn.getAttribute('aria-pressed') === 'false'; set(!userPaused); });
    if (!('IntersectionObserver' in window)) { set(!userPaused); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (!userPaused) set(en.isIntersecting); });
    }, { rootMargin: '0px 0px -15% 0px' }).observe(box);
  });

  /* ---------- 현재 구획 표시(머리말 메뉴) ---------- */
  var NAV_OF = { promises: 'promises', faq: 'faq' };
  var navLinks = $$('.header-nav a.nav-link[href^="#"]');
  var sections = $$('main > section[id]');
  function markNav() {
    var line = window.innerHeight * 0.4, current = null;
    sections.forEach(function (s) { if (s.getBoundingClientRect().top <= line) current = s.id; });
    var target = current ? NAV_OF[current] : null;
    navLinks.forEach(function (a) {
      if (target && a.getAttribute('href') === '#' + target) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var navTimer;
  window.addEventListener('scroll', function () { clearTimeout(navTimer); navTimer = setTimeout(markNav, 60); }, { passive: true });
  markNav();

  /* ---------- 등장 효과: 구획 단위로 한 번만, 움직임 줄이기면 끈다 ---------- */
  var revealSections = $$('main > section, .site-footer').filter(function (s) { return $('[data-reveal]', s); });
  if (!reduceMotion && 'IntersectionObserver' in window) {
    root.classList.add('reveal-ready');
    revealSections.forEach(function (s) { s.setAttribute('data-reveal-section', ''); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-revealed');
        io.unobserve(en.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -15% 0px' });
    revealSections.forEach(function (s) { io.observe(s); });
  }
})();
