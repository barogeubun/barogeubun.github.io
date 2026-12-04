// 첫 그리기 전에 테마를 정한다. 기본은 라이트, 저장값(light|dark|system)이 있으면 그것을 따른다.
// 색 보기(default|contrast|cvd|gray)도 같이 정한다. 저장소를 못 쓰면(사생활 보호 창 등) 라이트·기본으로 둔다.
(function () {
  var root = document.documentElement;
  var choice = 'light', vision = 'default';
  try {
    var saved = window.localStorage.getItem('barogeubun-site-theme');
    if (saved === 'dark' || saved === 'system' || saved === 'light') choice = saved;
    var savedVision = window.localStorage.getItem('barogeubun-site-vision');
    if (savedVision === 'contrast' || savedVision === 'gray') vision = savedVision;
  } catch (e) { /* 라이트·기본 유지 */ }
  if (choice === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', choice);
  root.setAttribute('data-theme-choice', choice);
  root.setAttribute('data-vision-choice', vision);
  if (vision === 'cvd' || vision === 'gray') root.setAttribute('data-color-mode', vision);
  if (vision === 'cvd') root.setAttribute('data-cvd', 'on'); // 앱 토큰(tokens.css)의 색약 친화 이름
  // 선명하게: 직접 고르거나, OS 대비 증가 설정을 따른다(DESIGN_RULES §3).
  if (vision === 'contrast' || (window.matchMedia && window.matchMedia('(prefers-contrast: more)').matches)) root.setAttribute('data-contrast', 'more');
  // 히어로 첫 화면(LCP)은 지금 보이는 테마 판만 먼저 받는다(r31). index.html의 테마 그림은 모두 lazy라 숨은 판은 받지 않고,
  // 이 파일은 CSS보다 앞에 있어 CSS를 기다리지 않고 바로 받기 시작한다. 스크립트가 없으면 lazy가 꺼져 그림은 그대로 보인다.
  var first = new Image();
  first.fetchPriority = 'high';
  first.src = 'assets/video/barogeubun-intro-poster.webp';
  root.classList.add('js');
})();
