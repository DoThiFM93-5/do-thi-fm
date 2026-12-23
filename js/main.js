/* ==========================================================================
   ĐÔ THỊ FM – main.js
   Phần dùng chung cho mọi trang: header, footer, ticker, lịch phát sóng,
   tin giao thông, bản đồ, trang giới thiệu, form liên hệ.
   Nội dung lấy từ js/config.js – nhóm không cần sửa file này khi đổi nội dung.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.DTFM_CONFIG || {};
  var STATION = CFG.STATION || {};
  var TZ = typeof CFG.TIMEZONE_OFFSET === 'number' ? CFG.TIMEZONE_OFFSET : 7;

  /* ---------------- Tiện ích dùng chung ---------------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* Định dạng giây → mm:ss (hoặc h:mm:ss) */
  function fmt(t, withHours) {
    t = Math.max(0, Math.floor(Number(t) || 0));
    var h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    if (h || withHours) return h + ':' + pad(m) + ':' + pad(s);
    return pad(m) + ':' + pad(s);
  }
  /* 'mm:ss' hoặc 'h:mm:ss' → giây */
  function parseDur(str) {
    if (typeof str === 'number') return str;
    var p = String(str || '').split(':').map(Number);
    if (p.some(isNaN)) return 0;
    return p.reduce(function (acc, v) { return acc * 60 + v; }, 0);
  }
  /* Giờ hiện tại theo giờ Việt Nam (không phụ thuộc múi giờ máy người xem) */
  function vnNow() {
    var d = new Date(Date.now() + TZ * 3600000);
    return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds(), dow: d.getUTCDay() };
  }
  /* Giờ Việt Nam → mốc thời gian (ms) */
  function vnEpoch(y, mo, d, h, mi) { return Date.UTC(y, mo, d, h, mi || 0) - TZ * 3600000; }
  function toMin(hhmm) { var p = String(hhmm).split(':'); return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0); }
  function fmtDate(iso) {
    var p = String(iso || '').split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(iso || '');
  }

  /* ---------------- Biểu tượng SVG ---------------- */
  var ICONS = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.6v12.8a1 1 0 0 0 1.52.85l10.2-6.4a1 1 0 0 0 0-1.7L9.52 4.75A1 1 0 0 0 8 5.6z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.4" height="14" rx="1.2" fill="currentColor"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.2" fill="currentColor"/></svg>',
    back10: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 3.8v4.6h4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="12.4" y="15.6" text-anchor="middle" font-size="7.6" font-weight="800" fill="currentColor" font-family="Be Vietnam Pro, Arial, sans-serif">10</text></svg>',
    fwd10: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20 3.8v4.6h-4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="11.6" y="15.6" text-anchor="middle" font-size="7.6" font-weight="800" fill="currentColor" font-family="Be Vietnam Pro, Arial, sans-serif">10</text></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.6l1.4 4-2 1.5a11 11 0 0 0 6.4 6.4l1.5-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    radio: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.4 5.4a9.3 9.3 0 0 0 0 13.2M18.6 5.4a9.3 9.3 0 0 1 0 13.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    // Phóng to (mở trang chương trình) / thu nhỏ (về thanh phát ở đáy trang) – kiểu trình phát thu nhỏ của YouTube
    expand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-6.5 6.5M10 20H4v-6M4 20l6.5-6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    minimize: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="11.5" y="11.5" width="7" height="5.5" rx="1" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    // Nhãn loại tin
    jam: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="7" height="6" rx="1.5" fill="currentColor"/><rect x="11.5" y="9" width="5" height="6" rx="1.5" fill="currentColor" opacity=".7"/><rect x="18" y="9" width="3" height="6" rx="1" fill="currentColor" opacity=".45"/></svg>',
    crash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l9 16H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.5M12 17v.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    split: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-7l-6-6M12 14l6-6M6 4v4h4M18 4v4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 20.5h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };

  /* Logo tự vẽ: biểu tượng con đường dẫn tới điểm phát sóng */
  function logoSVG(cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 40 40" aria-hidden="true">' +
      '<rect width="40" height="40" rx="8" fill="#FFC20E"/>' +
      '<path d="M8.5 40 L18 21.5 h4 L31.5 40 Z" fill="#0B0B0B"/>' +
      '<path d="M20 24.5v3M20 30.5v3.6M20 37v3" stroke="#FFC20E" stroke-width="1.7"/>' +
      '<path d="M13.6 15.5a6.4 6.4 0 0 1 12.8 0" fill="none" stroke="#0B0B0B" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M9.2 15.5a10.8 10.8 0 0 1 21.6 0" fill="none" stroke="#0B0B0B" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
      '<circle cx="20" cy="15.8" r="2.6" fill="#0B0B0B"/>' +
      '</svg>';
  }

  /* Ảnh bìa: nếu item có cover thì dùng ảnh, không thì tự vẽ SVG */
  var coverSeq = 0;
  // Tập dùng ảnh riêng không làm thay đổi mẫu bìa tự vẽ của những tập sau.
  function coverIndex(i) {
    return (CFG.ARCHIVE || []).slice(0, i).filter(function (it) { return !it.cover; }).length;
  }
  function cover(item, i) {
    if (item && item.cover) return '<img src="' + esc(item.cover) + '" alt="" loading="lazy">';
    i = coverIndex(i);
    // Chỉ 2 màu của logo: nền vàng + hình đen, hoặc nền đen + hình vàng (xen kẽ)
    var Y = '#FFC20E', K = '#0B0B0B';
    var dark = i % 2 === 1;
    var c = dark ? [K, '#181818'] : [Y, Y];
    var id = 'cv' + (coverSeq++);
    var ink = dark ? Y : K;
    var art = '';
    switch (i % 5) {
      case 0: // con đường
        art = '<path d="M0 74h320" stroke="' + ink + '" stroke-opacity=".25" stroke-width="2"/>' +
          // con đường đặt lệch phải để không đè lên chữ "ĐÔ THỊ FM" ở góc dưới bên trái
          '<path d="M206 180 L244 74 h12 L294 180 Z" fill="' + ink + '" opacity=".88"/>' +
          '<path d="M250 82v10M250 102v16M250 130v22M250 164v16" stroke="' + c[0] + '" stroke-width="4"/>' +
          '<circle cx="250" cy="44" r="18" fill="' + ink + '" opacity=".18"/>';
        break;
      case 1: // sóng phát thanh
        art = [24, 48, 72, 96, 120].map(function (r, k) {
          return '<circle cx="250" cy="70" r="' + r + '" fill="none" stroke="' + ink + '" stroke-width="5" opacity="' + (0.75 - k * 0.13).toFixed(2) + '"/>';
        }).join('') + '<circle cx="250" cy="70" r="9" fill="' + ink + '"/>';
        break;
      case 2: // dạng sóng âm
        for (var k = 0; k < 30; k++) {
          var h = 14 + Math.abs(Math.sin(k * 0.62) * Math.cos(k * 0.21)) * 96;
          art += '<rect x="' + (18 + k * 9.8).toFixed(1) + '" y="' + (78 - h / 2).toFixed(1) + '" width="5" height="' + h.toFixed(1) + '" rx="2.5" fill="' + ink + '" opacity=".8"/>';
        }
        break;
      case 3: // vạch kẻ đường
        for (var j = -2; j < 9; j++) {
          art += '<path d="M' + (j * 44) + ' 180 L' + (j * 44 + 120) + ' 0" stroke="' + ink + '" stroke-width="12" stroke-dasharray="26 18" opacity=".32"/>';
        }
        art += '<rect x="196" y="28" width="96" height="40" rx="8" fill="' + ink + '" opacity=".85"/><text x="244" y="54" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-weight="800" font-size="16" fill="' + c[0] + '">ON AIR</text>';
        break;
      default: // ô phố
        for (var x = 0; x < 6; x++) for (var y = 0; y < 3; y++) {
          art += '<rect x="' + (14 + x * 52) + '" y="' + (12 + y * 44) + '" width="40" height="32" rx="5" fill="' + ink + '" opacity="' + ((x + y) % 3 === 0 ? 0.75 : 0.3) + '"/>';
        }
        art += '<path d="M0 100 H120 V56 H230 V148 H320" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="10 8" opacity=".8"/>';
    }
    return '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
      '<rect width="320" height="180" fill="url(#' + id + ')"/>' + art +
      '<text x="18" y="164" font-family="Be Vietnam Pro, Arial, sans-serif" font-weight="800" font-size="13" letter-spacing="1" fill="' + ink + '" opacity=".85">' + esc((STATION.name || '').toUpperCase() + ' ' + (STATION.frequency || '')) + '</text>' +
      '</svg>';
  }

  window.DTFM = {
    config: CFG,
    icons: ICONS,
    util: { pad: pad, esc: esc, fmt: fmt, parseDur: parseDur, vnNow: vnNow, vnEpoch: vnEpoch, toMin: toMin, fmtDate: fmtDate, cover: cover, logo: logoSVG, progURL: progURL, archiveList: archiveList, squareCover: squareCover, findArchive: findArchive }
  };

  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ---------------- Lịch phát sóng: tra cứu ---------------- */
  var DAY_NAMES = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var DAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  var DAY_MS = 86400000;
  function fmtMin(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function dateKey(info) { return info.y + '-' + pad(info.mo + 1) + '-' + pad(info.d); }
  function dayInfo(ms) { var d = new Date(ms); return { ms: ms, y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), dow: d.getUTCDay() }; }
  function todayInfo() { var n = vnNow(); return dayInfo(Date.UTC(n.y, n.mo, n.d)); }
  function parseISODate(s) { var p = String(s || '').split('-').map(Number); return p.length === 3 && !p.some(isNaN) ? Date.UTC(p[0], p[1] - 1, p[2]) : null; }

  /* Ghép các tiết mục (hằng tuần / đặc biệt) đè lên lịch: phần trùng giờ của chương trình cũ bị cắt bỏ */
  function overlay(list, extras, flag) {
    if (!extras || !extras.length) return list;
    var out = [];
    list.forEach(function (it) {
      var pieces = [[toMin(it.start), toMin(it.end)]];
      extras.forEach(function (x) {
        var xs = toMin(x.start), xe = toMin(x.end);
        var next = [];
        pieces.forEach(function (p) {
          if (xe <= p[0] || xs >= p[1]) { next.push(p); return; }
          if (xs > p[0]) next.push([p[0], xs]);
          if (xe < p[1]) next.push([xe, p[1]]);
        });
        pieces = next;
      });
      pieces.forEach(function (p) {
        var copy = {};
        for (var k in it) copy[k] = it[k];
        copy.start = fmtMin(p[0]); copy.end = fmtMin(p[1]);
        out.push(copy);
      });
    });
    extras.forEach(function (x) {
      var copy = {};
      for (var k in x) copy[k] = x[k];
      if (flag) copy[flag] = true;
      out.push(copy);
    });
    return out.sort(function (a, b) { return toMin(a.start) - toMin(b.start); });
  }

  /* Lịch của một ngày cụ thể: khung theo thứ + tiết mục hằng tuần + chương trình đặc biệt của ngày đó */
  function scheduleFor(info) {
    var S = CFG.SCHEDULE || {};
    var key = info.dow === 0 ? 'sunday' : (info.dow === 6 ? 'saturday' : 'weekday');
    var list = (S[key] || S.weekday || []).slice().sort(function (a, b) { return toMin(a.start) - toMin(b.start); });
    list = overlay(list, (CFG.SCHEDULE_WEEKLY || {})[info.dow], 'weekly');
    list = overlay(list, (CFG.SCHEDULE_SPECIAL || {})[dateKey(info)], 'special');
    return list;
  }
  function nowIndex(list, nowMin) {
    for (var i = 0; i < list.length; i++) {
      if (nowMin >= toMin(list[i].start) && nowMin < toMin(list[i].end)) return i;
    }
    return -1;
  }
  function slotHTML(it, o) {
    o = o || {};
    var cls = 'slot' + (o.now ? ' is-now' : '') + (it.featured ? ' is-featured' : '') + (o.past ? ' is-past' : '');
    var s = toMin(it.start), e = toMin(it.end);
    var prog = o.now ? Math.round(((o.nowMin - s) / Math.max(1, e - s)) * 100) : 0;
    return '<li class="' + cls + '">' +
      '<div class="slot__time">' + esc(it.start) + '<small>đến ' + esc(it.end) + '</small></div>' +
      '<div>' +
        '<div class="slot__title">' + esc(it.title) +
          (o.now ? ' <span class="tag-now"><span class="onair-dot"></span>ĐANG PHÁT</span>' : '') +
          (it.featured ? ' <span class="tag-ours">Nổi bật</span>' : '') +
          (it.badge ? ' <span class="tag-special">' + esc(it.badge) + '</span>' : '') +
        '</div>' +
        '<p class="slot__desc">' + esc(it.desc || '') + '</p>' +
        (it.featured && o.showLink ? '<p style="margin-top:8px"><a class="section__link" href="index.html#live-player">Nghe bản tin sáng ' + ICONS.arrow + '</a></p>' : '') +
        (o.now ? '<div class="slot__bar" aria-hidden="true"><span style="width:' + prog + '%"></span></div>' : '') +
      '</div></li>';
  }

  /* ---------------- Header ---------------- */
  var NAV = [
    { href: 'index.html', label: 'Trang chủ', page: 'home' },
    { href: 'lich-phat-song.html', label: 'Lịch phát sóng', page: 'schedule' },
    { href: 'nghe-lai.html', label: 'Nghe lại', page: 'replay' },
    { href: 'tin-giao-thong.html', label: 'Tin giao thông', page: 'news' },   // gồm cả bản đồ điểm nóng
    { href: 'gioi-thieu.html', label: 'Giới thiệu', page: 'about' },
    { href: 'lien-he.html', label: 'Liên hệ', page: 'contact' }
  ];
  var PAGE = document.body.getAttribute('data-page') || '';

  function brandName() {
    var n = esc(STATION.name || 'Đô Thị FM');
    return n.replace(/\s(FM)$/, ' <b>$1</b>');
  }

  function renderHeader() {
    var el = document.getElementById('site-header');
    if (!el) return;
    el.innerHTML =
      '<div class="container header__bar">' +
        '<a class="brand" href="index.html" aria-label="' + esc((STATION.name || '') + ' ' + (STATION.frequencyLabel || '')) + ' – Trang chủ">' +
          logoSVG('brand__mark') +
          '<span class="brand__text"><span class="brand__name">' + brandName() + '</span>' +
          '<span class="brand__freq">' + esc(STATION.frequency || '') + ' MHz</span></span>' +
        '</a>' +
        '<nav class="nav" id="site-nav" aria-label="Điều hướng chính"><ul class="nav__list">' +
          NAV.map(function (n) {
            return '<li><a class="nav__link" href="' + n.href + '"' + (n.page === PAGE ? ' aria-current="page"' : '') + '>' + n.label + '</a></li>';
          }).join('') +
        '</ul></nav>' +
        '<a class="onair-chip" href="lich-phat-song.html" aria-label="Đang phát theo lịch">' +
          '<span class="onair-dot"></span><span class="onair-chip__tag">ON AIR</span><strong data-onair-title>…</strong></a>' +
        '<button type="button" class="menu-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Mở menu">' + ICONS.menu + '</button>' +
      '</div>';

    var btn = $('.menu-toggle', el), nav = $('#site-nav', el);
    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
      btn.innerHTML = open ? ICONS.close : ICONS.menu;
    }
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); btn.focus(); }
    });
    updateOnAir();
    setInterval(updateOnAir, 30000);
  }

  function updateOnAir() {
    var el = document.querySelector('[data-onair-title]');
    if (!el) return;
    var n = vnNow();
    var list = scheduleFor(todayInfo());
    var i = nowIndex(list, n.h * 60 + n.mi);
    el.textContent = i >= 0 ? list[i].title : (STATION.onAirHours || '');
  }

  /* ---------------- Footer ---------------- */
  function renderFooter() {
    var el = document.getElementById('site-footer');
    if (!el) return;
    var tel = STATION.hotlineTel ? '<a href="tel:' + esc(STATION.hotlineTel) + '">' + esc(STATION.hotline) + '</a>' : esc(STATION.hotline || '');
    el.innerHTML =
      '<div class="container">' +
        '<div class="footer__grid">' +
          '<div>' +
            '<a class="brand" href="index.html">' + logoSVG('brand__mark') +
              '<span class="brand__text"><span class="brand__name">' + brandName() + '</span><span class="brand__freq">' + esc(STATION.frequencyLabel || '') + '</span></span></a>' +
            '<p class="footer__tagline">' + esc(STATION.tagline || '') + '. Thông tin giao thông, đô thị và đời sống người dân TP.HCM.</p>' +
          '</div>' +
          '<div><p class="footer__title">Chuyên mục</p><ul class="footer__links">' +
            NAV.map(function (n) { return '<li><a href="' + n.href + '">' + n.label + '</a></li>'; }).join('') +
          '</ul></div>' +
          '<div><p class="footer__title">Liên hệ</p><div class="footer__contact">' +
            '<span>Hotline: <strong>' + tel + '</strong></span>' +
            '<span>Email: <a href="mailto:' + esc(STATION.email || '') + '">' + esc(STATION.email || '') + '</a></span>' +
            '<span>' + esc(STATION.address || '') + ' · <a href="tin-giao-thong.html#tru-so">Xem bản đồ</a></span>' +
            '<span>' + esc(STATION.onAirHours || '') + ' trên ' + esc(STATION.frequencyLabel || '') + '</span>' +
          '</div></div>' +
        '</div>' +
        '<div class="footer__bottom">' +
          '<span>© ' + esc(STATION.year || '') + ' ' + esc(STATION.name || '') + ' – kênh phát thanh giả định. Tần số và số liệu mang tính minh họa.</span>' +
          '<span>Sản phẩm cuối kì · Lớp ' + esc(STATION.className || '') + ' · ' + esc(STATION.school || '') + ' · Giảng viên ' + esc(STATION.lecturer || '') + '</span>' +
        '</div>' +
      '</div>';
  }

  /* ---------------- Ticker tin nhanh ---------------- */
  function renderTicker() {
    var el = document.getElementById('ticker');
    var items = CFG.TICKER || [];
    if (!el || !items.length) { if (el) el.hidden = true; return; }
    var row = items.map(function (t) { return '<span class="ticker__item">' + esc(t) + '</span>'; }).join('');
    var chars = items.join('').length;
    el.innerHTML =
      '<div class="ticker__label"><span class="onair-dot"></span>Tin nhanh</div>' +
      '<div class="ticker__viewport" tabindex="0" aria-label="Tin nhanh – rê chuột hoặc chạm vào để dừng chạy chữ">' +
        '<div class="ticker__track" aria-hidden="true">' + row + row + '</div>' +
        '<span class="ticker__paused" aria-hidden="true">Đã dừng</span>' +
      '</div>' +
      '<ul class="sr-only">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    $('.ticker__track', el).style.setProperty('--ticker-dur', Math.max(30, Math.round(chars * 0.22)) + 's');

    /* Dừng chữ chạy:
       - Máy tính: rê chuột vào là dừng (CSS :hover), rời chuột là chạy tiếp.
       - Điện thoại: ấn giữ → dừng trong lúc giữ; chạm nhanh 1 lần → dừng hẳn, chạm lần nữa → chạy tiếp.
         Vuốt để cuộn trang thì không tính. */
    var vp = $('.ticker__viewport', el);
    var downAt = 0, sx = 0, sy = 0, moved = false, wasPaused = false;
    vp.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      downAt = Date.now(); sx = e.clientX; sy = e.clientY; moved = false;
      wasPaused = el.classList.contains('is-paused');
      el.classList.add('is-holding');
    });
    vp.addEventListener('pointermove', function (e) {
      if (downAt && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) moved = true;
    });
    vp.addEventListener('pointerup', function (e) {
      if (!downAt || e.pointerType === 'mouse') return;
      var quickTap = Date.now() - downAt < 350 && !moved;
      el.classList.remove('is-holding');
      if (quickTap) el.classList.toggle('is-paused', !wasPaused);
      downAt = 0;
    });
    vp.addEventListener('pointercancel', function () { el.classList.remove('is-holding'); downAt = 0; });
    vp.addEventListener('contextmenu', function (e) { e.preventDefault(); });   // ấn giữ không bật menu của trình duyệt
  }

  /* ---------------- Trang chủ: lịch hôm nay (rút gọn) ---------------- */
  function renderToday() {
    var el = document.getElementById('today-schedule');
    if (!el) return;
    function draw() {
      var n = vnNow();
      var nowMin = n.h * 60 + n.mi;
      var list = scheduleFor(todayInfo());
      var i = Math.max(0, nowIndex(list, nowMin));
      el.innerHTML = list.slice(i, i + 5).map(function (it, k) {
        return slotHTML(it, { now: k === 0 && nowIndex(list, nowMin) >= 0, nowMin: nowMin, showLink: true });
      }).join('');
      var lbl = document.getElementById('today-label');
      if (lbl) lbl.textContent = DAY_NAMES[n.dow] + ', ' + pad(n.d) + '/' + pad(n.mo + 1) + ' · giờ Việt Nam';
    }
    draw();
    setInterval(draw, 30000);
  }

  /* ---------------- Trang chủ: chương trình đã phát ---------------- */
  /* Link tới trang riêng của một chương trình */
  /* play = true: mở trang và phát luôn (bấm ảnh bìa, tên hoặc nút Nghe lại) */
  function progURL(id, play) { return 'chuong-trinh.html?id=' + encodeURIComponent(id) + (play ? '&phat=1' : ''); }
  /* Danh sách nghe lại theo đúng thứ tự trong ARCHIVE (bài cuối kì đứng đầu, Tập 2 ngay dưới Tập 1);
     i = vị trí trong ARCHIVE, quyết định kiểu ảnh bìa */
  function archiveList() {
    return (CFG.ARCHIVE || []).map(function (it, i) { return { it: it, i: i }; });
  }
  function epCardHTML(it, i) {
    var url = progURL(it.id, true);
    return '<article class="card ep">' +
      '<a class="ep__cover" href="' + url + '" tabindex="-1" aria-hidden="true">' + cover(it, i) + (it.tag ? '<span class="chip ep__tag">' + esc(it.tag) + '</span>' : '') + '</a>' +
      '<div class="ep__body">' +
        '<div class="ep__meta"><span>' + ICONS.calendar + fmtDate(it.date) + '</span><span>' + ICONS.clock + esc(it.duration || '') + '</span></div>' +
        '<h3 class="ep__title"><a href="' + url + '">' + esc(it.title) + '</a></h3>' +
        '<p class="ep__desc">' + esc(it.description || '') + '</p>' +
        '<div class="ep__actions">' +
          '<a class="btn btn--primary" href="' + url + '" data-replay-id="' + esc(it.id) + '" aria-label="Nghe lại: ' + esc(it.title) + '">' +
            ICONS.play + '<span class="eq" aria-hidden="true"><span></span><span></span><span></span><span></span></span><span class="btn__label">Nghe lại</span></a>' +
        '</div>' +
      '</div></article>';
  }
  function renderArchive() {
    var el = document.getElementById('archive-grid');
    if (!el) return;
    var list = archiveList();
    el.innerHTML = list.length ? list.map(function (x) { return epCardHTML(x.it, x.i); }).join('') : '<p class="empty">Chưa có chương trình nào.</p>';
  }

  /* ---------------- Tin giao thông ---------------- */
  var NEWS_TYPES = {
    'un-tac': { label: 'Ùn tắc', icon: ICONS.jam },
    'tai-nan': { label: 'Tai nạn', icon: ICONS.crash },
    'phan-luong': { label: 'Phân luồng', icon: ICONS.split },
    'canh-bao': { label: 'Cảnh báo', icon: ICONS.bell }
  };
  function newsHTML(n) {
    var t = NEWS_TYPES[n.type] || { label: n.type, icon: '' };
    return '<article class="card news t-' + esc(n.type) + '">' +
      '<div class="news__top"><span class="type-label">' + t.icon + esc(t.label) + '</span><span class="news__time">' + esc(n.time || '') + '</span></div>' +
      '<h3 class="news__title">' + esc(n.title) + '</h3>' +
      '<p class="news__place">' + ICONS.pin + esc(n.place || '') + '</p>' +
      '<p class="news__desc">' + esc(n.desc || '') + '</p>' +
      listenBtnHTML(n.section) +
      '</article>';
  }
  /* Nút "Nghe trong bản tin": phát bản tin sáng (bài cuối kì) từ đầu phần có mã section */
  function sectionByCode(code) {
    var list = CFG.SECTIONS || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].code) === String(code)) return list[i];
    return null;
  }
  function listenBtnHTML(code) {
    var s = code != null ? sectionByCode(code) : null;
    if (!s) return '';
    return '<button type="button" class="listen-at" data-listen-at="' + Number(s.start) + '" data-listen-name="' + esc(s.vi) + '"' +
      ' aria-label="Nghe đoạn ' + esc(s.vi) + ' trong bản tin sáng, từ phút ' + fmt(s.start) + '">' +
      ICONS.play + '<span>Nghe trong bản tin</span><span class="listen-at__time">' + fmt(s.start) + '</span></button>';
  }
  function sortedNews() {
    return (CFG.NEWS || []).slice().sort(function (a, b) { return toMin(b.time) - toMin(a.time); });
  }
  function renderLatestNews() {
    var el = document.getElementById('latest-news');
    if (!el) return;
    el.innerHTML = sortedNews().slice(0, 3).map(newsHTML).join('');
  }
  function renderNewsPage() {
    var list = document.getElementById('news-list');
    var bar = document.getElementById('news-filters');
    if (!list || !bar) return;
    var all = sortedNews();
    var current = 'all';
    var keys = ['all'].concat(Object.keys(NEWS_TYPES));
    bar.innerHTML = keys.map(function (k) {
      var count = k === 'all' ? all.length : all.filter(function (n) { return n.type === k; }).length;
      var label = k === 'all' ? 'Tất cả' : NEWS_TYPES[k].label;
      return '<button type="button" class="filter' + (k !== 'all' ? ' t-' + k : '') + '" data-filter="' + k + '" aria-pressed="' + (k === current) + '">' +
        (k !== 'all' ? '<span class="filter__dot" style="background:var(--type-color)"></span>' : '') +
        label + '<span class="filter__count">' + count + '</span></button>';
    }).join('');
    function draw() {
      var items = current === 'all' ? all : all.filter(function (n) { return n.type === current; });
      list.innerHTML = items.length ? items.map(newsHTML).join('') : '<p class="empty">Không có tin nào thuộc loại này.</p>';
      var st = document.getElementById('news-status');
      if (st) st.textContent = 'Đang hiển thị ' + items.length + ' tin' + (current === 'all' ? '' : ' loại ' + NEWS_TYPES[current].label.toLowerCase());
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]');
      if (!b) return;
      current = b.getAttribute('data-filter');
      bar.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      draw();
    });
    draw();
  }

  /* ---------------- Trang lịch phát sóng ---------------- */
  /* Xem lịch theo từng tuần, từ tuần hiện tại tới tuần chứa ngày SCHEDULE_UNTIL */
  function renderSchedulePage() {
    var tabs = document.getElementById('day-tabs');
    var panel = document.getElementById('schedule-list');
    if (!tabs || !panel) return;
    var prevBtn = document.getElementById('week-prev');
    var nextBtn = document.getElementById('week-next');
    var weekLabel = document.getElementById('week-label');
    var note = document.getElementById('schedule-day');

    var today = todayInfo();
    var until = parseISODate(CFG.SCHEDULE_UNTIL);
    if (until == null) until = today.ms + 6 * DAY_MS;
    var week0 = today.ms - ((today.dow + 6) % 7) * DAY_MS;          // Thứ Hai của tuần này
    var weekCount = Math.max(1, Math.floor((until - week0) / (7 * DAY_MS)) + 1);
    var week = 0;
    var selected = (today.dow + 6) % 7;

    function dayAt(w, i) { return dayInfo(week0 + (w * 7 + i) * DAY_MS); }
    function ddmm(info) { return pad(info.d) + '/' + pad(info.mo + 1); }
    function hasSchedule(info) { return info.ms <= until; }

    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Chọn ngày trong tuần');
    panel.setAttribute('role', 'tabpanel');

    function buildTabs() {
      var html = '';
      for (var i = 0; i < 7; i++) {
        var info = dayAt(week, i);
        var isToday = info.ms === today.ms;
        var ok = hasSchedule(info);
        var hasSpecial = !!(CFG.SCHEDULE_SPECIAL || {})[dateKey(info)];
        html += '<button type="button" role="tab" class="day-tab' + (isToday ? ' is-today' : '') + (hasSpecial ? ' has-special' : '') + '" id="day-tab-' + i + '"' +
          ' aria-controls="schedule-list" aria-selected="' + (i === selected) + '" tabindex="' + (i === selected ? 0 : -1) + '"' +
          (ok ? '' : ' disabled') + ' aria-label="' + DAY_NAMES[info.dow] + ' ' + ddmm(info) + (isToday ? ', hôm nay' : '') + (hasSpecial ? ', có chương trình đặc biệt' : '') + (ok ? '' : ', chưa có lịch') + '">' +
          '<strong>' + DAY_SHORT[info.dow] + '</strong><span>' + (isToday ? 'Hôm nay' : ddmm(info)) + '</span></button>';
      }
      tabs.innerHTML = html;
      var first = dayAt(week, 0), last = dayAt(week, 6);
      // Tuần chứa ngày hôm nay (theo giờ Việt Nam lúc mở trang) ghi "Tuần này", các tuần khác chỉ ghi ngày
      var isThisWeek = today.ms >= first.ms && today.ms <= last.ms;
      if (weekLabel) weekLabel.textContent = (isThisWeek ? 'Tuần này · ' : '') + ddmm(first) + ' – ' + ddmm(last) + '/' + last.y;
      if (prevBtn) prevBtn.disabled = week <= 0;
      if (nextBtn) nextBtn.disabled = week >= weekCount - 1;
    }

    /* Màn hình hẹp: cuộn ngang dãy ngày để ngày đang chọn nằm trong tầm nhìn */
    function showSelectedTab() {
      var b = tabs.querySelector('[aria-selected="true"]');
      if (!b) return;
      var r = b.getBoundingClientRect(), box = tabs.getBoundingClientRect();
      tabs.scrollLeft += (r.left + r.width / 2) - (box.left + box.width / 2);
    }

    function draw() {
      var info = dayAt(week, selected);
      var isToday = info.ms === today.ms;
      panel.setAttribute('aria-labelledby', 'day-tab-' + selected);
      if (!hasSchedule(info)) {
        panel.innerHTML = '<li class="empty">Lịch từ ngày ' + ddmm(info) + ' sẽ được cập nhật sau.</li>';
      } else {
        var now = vnNow();
        var nowMin = now.h * 60 + now.mi;
        var list = scheduleFor(info);
        var idx = isToday ? nowIndex(list, nowMin) : -1;
        var past = info.ms < today.ms;
        panel.innerHTML = list.map(function (it, i) {
          return slotHTML(it, { now: i === idx, past: past || (isToday && toMin(it.end) <= nowMin), nowMin: nowMin, showLink: true });
        }).join('');
      }
      if (note) note.textContent = DAY_NAMES[info.dow] + ' ' + ddmm(info) + '/' + info.y + (isToday ? ' (hôm nay)' : '') + ' · giờ Việt Nam';
    }

    function select(i, focus) {
      // Bỏ qua ngày chưa có lịch khi dùng phím mũi tên
      var dir = i < selected ? -1 : 1;
      for (var step = 0; step < 7; step++) {
        var j = ((i % 7) + 7) % 7;
        if (hasSchedule(dayAt(week, j))) { i = j; break; }
        i += dir;
      }
      selected = ((i % 7) + 7) % 7;
      tabs.querySelectorAll('[role="tab"]').forEach(function (b, j) {
        b.setAttribute('aria-selected', j === selected ? 'true' : 'false');
        b.tabIndex = j === selected ? 0 : -1;
        if (j === selected && focus) b.focus();
      });
      showSelectedTab();
      draw();
    }

    function goWeek(w, dayIdx) {
      week = Math.max(0, Math.min(weekCount - 1, w));
      if (typeof dayIdx === 'number') selected = dayIdx;
      else selected = week === 0 ? (today.dow + 6) % 7 : 0;
      if (!hasSchedule(dayAt(week, selected))) selected = 0;
      buildTabs();
      showSelectedTab();
      draw();
    }

    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('[role="tab"]');
      if (b && !b.disabled) select(Number(b.id.replace('day-tab-', '')));
    });
    tabs.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); select(selected + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); select(selected - 1, true); }
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { goWeek(week - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goWeek(week + 1); });

    // Điểm nhấn sắp tới: các chương trình đặc biệt từ hôm nay đến hết lịch
    var hl = document.getElementById('schedule-highlights');
    if (hl) {
      var items = [];
      Object.keys(CFG.SCHEDULE_SPECIAL || {}).sort().forEach(function (k) {
        var ms = parseISODate(k);
        if (ms == null || ms < today.ms || ms > until) return;
        CFG.SCHEDULE_SPECIAL[k].forEach(function (it) { items.push({ ms: ms, it: it }); });
      });
      if (!items.length) {
        hl.closest('section').hidden = true;
      } else {
        hl.innerHTML = items.map(function (x) {
          var info = dayInfo(x.ms);
          return '<li><button type="button" class="hl-item" data-ms="' + x.ms + '">' +
            '<span class="hl-date"><strong>' + pad(info.d) + '/' + pad(info.mo + 1) + '</strong><small>' + DAY_NAMES[info.dow] + '</small></span>' +
            '<span class="hl-body"><span class="hl-time">' + esc(x.it.start) + ' – ' + esc(x.it.end) + (x.it.badge ? ' · ' + esc(x.it.badge) : '') + '</span>' +
            '<strong>' + esc(x.it.title) + '</strong></span></button></li>';
        }).join('');
        hl.addEventListener('click', function (e) {
          var b = e.target.closest('[data-ms]');
          if (!b) return;
          var ms = Number(b.getAttribute('data-ms'));
          var offsetDays = Math.round((ms - week0) / DAY_MS);
          goWeek(Math.floor(offsetDays / 7), offsetDays % 7);
          var anchor = document.getElementById('schedule-top');
          if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
          var tab = tabs.querySelector('[aria-selected="true"]');
          if (tab) tab.focus({ preventScroll: true });
        });
      }
    }

    goWeek(0);
    setInterval(draw, 30000);
  }

  /* ---------------- Trang bản đồ ---------------- */
  var LEVELS = {
    'thong-thoang': 'Thông thoáng',
    'dong': 'Đông xe',
    'cam-xe': 'Cấm xe',
    'un-tac': 'Ùn tắc'
  };
  function renderMapPage() {
    var mapEl = document.getElementById('map');
    var listEl = document.getElementById('hotspot-list');
    var bar = document.getElementById('map-filters');
    if (!mapEl || !listEl) return;
    var spots = (CFG.HOTSPOTS || []).map(function (h, i) { h._i = i; return h; });
    var order = { 'un-tac': 0, 'cam-xe': 1, 'dong': 2, 'thong-thoang': 3 };
    spots.sort(function (a, b) { return (order[a.level] - order[b.level]) || a.name.localeCompare(b.name, 'vi'); });
    var current = 'all';
    var markers = {};
    var map = null;
    var activeId = null;
    var st = STATION.location && typeof STATION.location.lat === 'number' ? STATION.location : null;
    var stMarker = null;

    function stationPopup() {
      return '<strong>' + esc(STATION.name || '') + ' – ' + esc(STATION.frequencyLabel || '') + '</strong><br>' +
        esc(STATION.address || '') + '<br>Hotline: <strong>' + esc(STATION.hotline || '') + '</strong>';
    }
    function focusStation() {
      if (!map || !stMarker) return;
      // Mở popup sau khi bay xong, để bản đồ tự dịch cho popup nằm trọn trong khung
      map.once('moveend', function () { stMarker.openPopup(); });
      map.flyTo([st.lat, st.lng], 16, { duration: 0.8 });
    }
    // Thẻ trụ sở kênh phía trên danh sách
    var stCard = document.getElementById('station-card');
    if (stCard && st) {
      stCard.innerHTML = '<button type="button" class="station-item" id="tru-so">' + logoSVG() +
        '<span><small>Trụ sở kênh</small><strong>' + esc(STATION.name || '') + ' · ' + esc(STATION.frequencyLabel || '') + '</strong>' +
        '<span>' + esc(STATION.address || '') + '</span></span></button>';
      stCard.firstChild.addEventListener('click', function () {
        focusStation();
        if (window.matchMedia('(max-width: 959px)').matches) mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    function popupHTML(h) {
      return '<strong>' + esc(h.name) + '</strong><br><span style="color:var(--text-2)">' + esc(h.road) + '</span><br>' +
        '<span class="lv-' + h.level + '" style="color:var(--lv);font-weight:700">● ' + LEVELS[h.level] + '</span> · cập nhật ' + esc(h.updated || '') +
        (h.note ? '<br>' + esc(h.note) : '') + listenBtnHTML(h.section);
    }

    if (window.L) {
      map = window.L.map(mapEl, { scrollWheelZoom: false, zoomControl: false }).setView([10.79, 106.69], 12);
      // Màn hình hẹp: popup gần chiếm hết bề ngang, nên đặt nút + − xuống góc dưới để không che popup
      window.L.control.zoom({ position: window.matchMedia('(max-width: 959px)').matches ? 'bottomleft' : 'topleft' }).addTo(map);
      /* Nền bản đồ:
         - Khi đưa lên hosting (http/https): dùng OpenStreetMap, làm tối bằng CSS cho hợp tông trang.
         - Khi mở trực tiếp từ file (file:///...): máy chủ OSM chặn và trả về ảnh 403 "Access blocked"
           (do trình duyệt không gửi địa chỉ trang). Lúc đó dùng nền tối của Esri (không cần đăng ký). */
      var isLocalFile = window.location.protocol === 'file:';
      // Cả hai nền đều là bản đồ màu, làm tối bằng cùng một bộ lọc CSS (.map--dim) nên nhìn giống nhau
      mapEl.classList.add('map--dim');
      if (!isLocalFile) {
        window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);
      } else {
        // Bản đồ đường phố có màu của Esri (không cần đăng ký, chạy được khi mở file trực tiếp)
        window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 19, attribution: 'Nền bản đồ &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
        }).addTo(map);
      }
      map.on('focus click', function () { map.scrollWheelZoom.enable(); });
      map.on('blur mouseout', function () { map.scrollWheelZoom.disable(); });
      // Leaflet chặn click lan ra ngoài popup → gắn sự kiện cho nút "Nghe trong bản tin" khi popup mở
      map.on('popupopen', function (e) {
        var el = e.popup.getElement();
        var b = el && el.querySelector('[data-listen-at]');
        if (b) b.onclick = function () {
          if (window.DTFM_Player) window.DTFM_Player.listenAt(Number(b.getAttribute('data-listen-at')), b.getAttribute('data-listen-name'));
        };
      });
      spots.forEach(function (h) {
        var m = window.L.marker([h.lat, h.lng], {
          title: h.name + ' – ' + LEVELS[h.level],
          alt: h.name,
          icon: window.L.divIcon({ className: 'hs-marker lv-' + h.level, html: '<span></span>', iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -12] })
        }).bindPopup(popupHTML(h));
        m.on('click', function () { setActive(h._i, false); });
        m.addTo(map);
        markers[h._i] = m;
      });
      var pts = spots.map(function (h) { return [h.lat, h.lng]; });
      if (st) {
        stMarker = window.L.marker([st.lat, st.lng], {
          title: (STATION.name || '') + ' – trụ sở kênh', alt: STATION.name, zIndexOffset: 1000,
          icon: window.L.divIcon({ className: 'st-marker', html: '<span class="st-pin">' + logoSVG() + esc(STATION.name || '') + '</span>', iconSize: [120, 36], iconAnchor: [17, 42], popupAnchor: [0, -40] })
        }).bindPopup(stationPopup()).addTo(map);
        pts.push([st.lat, st.lng]);
      }
      /* Căn khung cho thấy đủ mọi điểm. Gọi lại sau khi trang tải xong và khi đổi kích thước màn hình
         (lúc khởi tạo khung bản đồ có thể chưa đúng kích thước cuối) – trừ khi người xem đã tự kéo/chọn điểm. */
      var userMoved = false;
      map.on('dragstart popupopen', function () { userMoved = true; });
      function fitAll() {
        if (!pts.length || userMoved || activeId != null) return;
        map.invalidateSize();
        map.fitBounds(pts, { padding: [30, 30], animate: false });
      }
      fitAll();
      window.addEventListener('load', function () { setTimeout(fitAll, 50); });
      var fitTimer = null;
      window.addEventListener('resize', function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitAll, 200); });
    } else {
      mapEl.innerHTML = '<div class="map-fallback"><p>Không tải được bản đồ (cần kết nối Internet).<br>Danh sách điểm nóng vẫn hiển thị bên dưới.</p></div>';
    }

    function setActive(i, fly) {
      activeId = i;
      listEl.querySelectorAll('.hs-item').forEach(function (b) { b.classList.toggle('is-active', Number(b.getAttribute('data-i')) === i); });
      var h = spots.filter(function (s) { return s._i === i; })[0];
      if (map && h && fly) {
        map.flyTo([h.lat, h.lng], 15, { duration: 0.8 });
        markers[i].openPopup();
      }
    }

    function draw() {
      var items = current === 'all' ? spots : spots.filter(function (h) { return h.level === current; });
      listEl.innerHTML = items.map(function (h) {
        return '<li><button type="button" class="hs-item lv-' + h.level + (h._i === activeId ? ' is-active' : '') + '" data-i="' + h._i + '">' +
          '<span class="lv-dot"></span>' +
          '<span><strong>' + esc(h.name) + '</strong><small>' + esc(h.road) + '</small>' + (h.note ? '<p>' + esc(h.note) + '</p>' : '') + '</span>' +
          '<span><span class="hs-level">' + LEVELS[h.level] + '</span><span class="hs-time">' + esc(h.updated || '') + '</span></span>' +
          '</button></li>';
      }).join('') || '<li class="empty">Không có điểm nào.</li>';
      // Nút "Xem thêm" (chỉ hiện trên màn hình hẹp, xem CSS .hs-more)
      if (moreBtn) {
        var hidden = Math.max(0, items.length - 5);
        moreBtn.hidden = hidden === 0;
        var open = !listEl.classList.contains('is-collapsed');
        moreBtn.textContent = open ? 'Thu gọn danh sách' : 'Xem thêm ' + hidden + ' điểm nóng';
        moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (map) {
        spots.forEach(function (h) {
          var show = current === 'all' || h.level === current;
          var m = markers[h._i];
          if (show && !map.hasLayer(m)) m.addTo(map);
          if (!show && map.hasLayer(m)) map.removeLayer(m);
        });
      }
    }
    listEl.addEventListener('click', function (e) {
      var b = e.target.closest('.hs-item');
      if (!b) return;
      setActive(Number(b.getAttribute('data-i')), true);
      if (window.matchMedia('(max-width: 959px)').matches) mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    if (bar) {
      var keys = ['all', 'un-tac', 'cam-xe', 'dong', 'thong-thoang'];
      bar.innerHTML = keys.map(function (k) {
        var count = k === 'all' ? spots.length : spots.filter(function (h) { return h.level === k; }).length;
        return '<button type="button" class="filter' + (k !== 'all' ? ' lv-' + k : '') + '" data-filter="' + k + '" aria-pressed="' + (k === current) + '">' +
          (k !== 'all' ? '<span class="filter__dot" style="background:var(--lv)"></span>' : '') +
          (k === 'all' ? 'Tất cả' : LEVELS[k]) + '<span class="filter__count">' + count + '</span></button>';
      }).join('');
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('[data-filter]');
        if (!b) return;
        current = b.getAttribute('data-filter');
        bar.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        draw();
      });
    }
    var moreBtn = document.getElementById('hotspot-more');
    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        var collapse = !listEl.classList.contains('is-collapsed');
        listEl.classList.toggle('is-collapsed', collapse);
        draw();
        if (collapse) listEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
    draw();
    // Mở từ link "Xem trên bản đồ" (tin-giao-thong.html#tru-so) → cuộn tới bản đồ rồi bay tới trụ sở kênh
    function goStation() {
      mapEl.scrollIntoView({ block: 'center' });
      focusStation();
    }
    if (window.location.hash === '#tru-so') setTimeout(goStation, 400);
    // Bấm link "Xem bản đồ" ở chân trang khi đang ở chính trang này
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href$="#tru-so"]');
      if (!a) return;
      e.preventDefault();
      goStation();
    });
  }

  /* ---------------- Trang Nghe lại (danh sách kiểu kết quả tìm kiếm) ----------------
     Dữ liệu lấy từ ARCHIVE trong js/config.js. Bấm ảnh bìa hoặc tên chương trình để mở
     trang riêng của chương trình và nghe luôn (chuong-trinh.html?id=…&phat=1). */
  function plain(s) {
    // bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu ("ban tin" khớp "Bản tin")
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  }
  var NOTE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5.5l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="2.6" fill="currentColor"/><circle cx="17.5" cy="15.5" r="2.6" fill="currentColor"/></svg>';
  function renderReplayPage() {
    var listEl = document.getElementById('replay-list');
    if (!listEl) return;
    var form = document.getElementById('replay-search');
    var input = document.getElementById('replay-q');
    var chipsEl = document.getElementById('replay-chips');
    var countEl = document.getElementById('replay-count');
    var all = archiveList();
    var today = todayInfo().ms;
    var tag = 'all';
    var q = '';
    try { q = new URLSearchParams(window.location.search).get('q') || ''; } catch (e) { q = ''; }
    if (input) input.value = q;

    // Chip lọc theo thể loại (lấy từ tag của từng chương trình)
    var tags = [];
    (CFG.ARCHIVE || []).forEach(function (x) { if (x.tag && tags.indexOf(x.tag) === -1) tags.push(x.tag); });
    chipsEl.innerHTML = ['all'].concat(tags).map(function (t) {
      return '<button type="button" class="yt-chip" data-tag="' + esc(t) + '" aria-pressed="' + (t === tag) + '">' + (t === 'all' ? 'Tất cả' : esc(t)) + '</button>';
    }).join('');

    function rowHTML(x) {
      var it = x.it;
      var ms = parseISODate(it.date);
      var isNew = ms != null && today - ms <= 14 * DAY_MS && today >= ms;
      var label = 'Nghe lại: ' + it.title;
      return '<li class="yt-item">' +
        '<a class="yt-thumb" href="' + progURL(it.id, true) + '" data-replay-id="' + esc(it.id) + '" aria-label="' + esc(label) + '">' +
          cover(it, x.i) +
          '<span class="yt-now"><span class="eq" aria-hidden="true"><span></span><span></span><span></span><span></span></span><span class="yt-now__on">Đang phát</span><span class="yt-now__off">Đã tạm dừng</span></span>' +
          '<span class="yt-hover">' + ICONS.play + '</span>' +
          '<span class="yt-dur">' + NOTE_ICON + esc(it.duration || '') + '</span>' +
        '</a>' +
        '<div class="yt-body">' +
          '<h2 class="yt-title"><a href="' + progURL(it.id, true) + '" title="Mở trang chương trình">' + esc(it.title) + '</a></h2>' +
          '<p class="yt-meta">' + esc(it.tag || '') + (it.date ? ' • ' + fmtDate(it.date) : '') + '</p>' +
          '<p class="yt-channel"><span class="yt-avatar">' + logoSVG() + '</span>' + esc(STATION.name || '') + ' ' + esc(STATION.frequency || '') + '</p>' +
          '<p class="yt-desc">' + esc(it.description || '') + '</p>' +
          (isNew ? '<span class="yt-badge">Mới</span>' : '') +
        '</div></li>';
    }

    function draw() {
      var words = plain(q).split(/\s+/).filter(Boolean);
      var items = all.filter(function (x) {
        if (tag !== 'all' && x.it.tag !== tag) return false;
        var hay = plain([x.it.title, x.it.tag, x.it.description, fmtDate(x.it.date)].join(' '));
        return words.every(function (w) { return hay.indexOf(w) !== -1; });
      });
      listEl.innerHTML = items.length ? items.map(rowHTML).join('')
        : '<li class="empty">Không tìm thấy chương trình nào' + (q ? ' khớp với “' + esc(q) + '”' : '') + '.</li>';
      if (countEl) countEl.textContent = items.length + ' chương trình' + (q ? ' cho “' + q + '”' : '') + (tag !== 'all' ? ' · ' + tag : '');
      if (window.DTFM_Player) window.DTFM_Player.Replay.render();   // cập nhật trạng thái "Đang phát"
    }

    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); q = input.value.trim(); draw(); });
    if (input) input.addEventListener('input', function () { q = input.value.trim(); draw(); });
    chipsEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tag]');
      if (!b) return;
      tag = b.getAttribute('data-tag');
      chipsEl.querySelectorAll('[data-tag]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      draw();
    });
    draw();
  }

  /* ---------------- Trang riêng của từng chương trình (chuong-trinh.html?id=...) ----------------
     Bố cục theo trang nghe lại của BBC: khối đầu trang có ảnh vuông, tên chương trình, nút phát lớn;
     bên dưới là lời chạy chữ, các phần trong chương trình, thông tin và các tập khác.
     Phần này chỉ dựng khung; nút phát, thanh tua, chạy chữ do js/player.js gắn vào. */
  function findArchive(id) {
    var list = CFG.ARCHIVE || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) return { it: list[i], i: i };
    return null;
  }
  /* Ảnh bìa vuông tự vẽ (khi chương trình chưa có ảnh): chỉ dùng vàng – đen */
  function squareCover(it, i) {
    if (it && it.cover) return '<img src="' + esc(it.cover) + '" alt="" loading="lazy">';
    var dark = coverIndex(i) % 2 === 1;
    var bg = dark ? '#0B0B0B' : '#FFC20E', ink = dark ? '#FFC20E' : '#0B0B0B';
    var rings = [28, 52, 76, 100, 124].map(function (r, k) {
      return '<circle cx="164" cy="44" r="' + r + '" fill="none" stroke="' + ink + '" stroke-width="5" opacity="' + (0.9 - k * 0.16).toFixed(2) + '"/>';
    }).join('');
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<rect width="200" height="200" fill="' + bg + '"/>' + rings + '<circle cx="164" cy="44" r="10" fill="' + ink + '"/>' +
      '<text x="16" y="160" font-family="Be Vietnam Pro, Arial, sans-serif" font-weight="800" font-size="12" letter-spacing="1.2" fill="' + ink + '" opacity=".8">' + esc((STATION.name || '').toUpperCase() + ' ' + (STATION.frequency || '')) + '</text>' +
      '<text x="16" y="184" font-family="Be Vietnam Pro, Arial, sans-serif" font-weight="800" font-size="20" fill="' + ink + '">' + esc(String(it && it.tag || '').toUpperCase()) + '</text>' +
      '</svg>';
  }
  function renderProgrammePage() {
    var root = document.getElementById('programme');
    if (!root) return;
    var id = '';
    try { id = new URLSearchParams(window.location.search).get('id') || ''; } catch (e) { id = ''; }
    var found = findArchive(id) || (!id && (CFG.ARCHIVE || []).length ? { it: CFG.ARCHIVE[0], i: 0 } : null);
    if (!found) {
      root.innerHTML = '<section class="page-hero"><div class="container"><span class="kicker">Nghe lại</span>' +
        '<h1>Không tìm thấy chương trình</h1><p>Đường dẫn có thể đã cũ. Bạn xem danh sách chương trình ở trang Nghe lại nhé.</p>' +
        '<p style="margin-top:18px"><a class="btn btn--primary" href="nghe-lai.html">Tới trang Nghe lại</a></p></div></section>';
      return;
    }
    var it = found.it, idx = found.i;
    root.setAttribute('data-id', it.id);
    document.title = it.title + ' – Nghe lại – ' + (STATION.name || 'Đô Thị FM');
    var d = parseISODate(it.date);
    var dateLong = d != null ? DAY_NAMES[new Date(d).getUTCDay()] + ', ' + fmtDate(it.date) : '';
    var mins = Math.round(parseDur(it.duration) / 60);
    var others = archiveList().filter(function (x) { return x.it.id !== it.id; });

    var chapters = '';
    var sections = it.chapters === true ? CFG.SECTIONS : it.chapters;
    if (Array.isArray(sections) && sections.length) {
      chapters = '<section class="prog-block" aria-labelledby="prog-ch-title">' +
        '<h2 class="prog-block__title" id="prog-ch-title">Các phần trong chương trình</h2>' +
        '<ol class="chapters prog-chapters" id="prog-chapters">' +
        sections.slice().sort(function (a, b) { return a.start - b.start; }).map(function (s) {
          return '<li class="chapter"><button type="button" class="chapter__btn" data-prog-seek="' + Number(s.start) + '" data-start="' + Number(s.start) + '">' +
            '<span class="chapter__code">' + esc(s.code) + '</span>' +
            '<span class="chapter__body"><strong>' + esc(s.vi || s.name) + '</strong><span>' + esc(s.name) + '</span></span>' +
            '<span class="chapter__time">' + fmt(s.start) + '</span></button></li>';
        }).join('') + '</ol></section>';
    }

    root.innerHTML =
      '<section class="prog-hero">' +
        '<div class="container">' +
          '<nav class="crumbs" aria-label="Vị trí trang"><a href="nghe-lai.html">Nghe lại</a><span aria-hidden="true">/</span><span>' + esc(it.tag || 'Chương trình') + '</span></nav>' +
          '<div class="prog-hero__grid">' +
            '<div class="prog-hero__cover">' + squareCover(it, idx) + '</div>' +
            '<div class="prog-hero__body">' +
              '<p class="prog-hero__station">' + logoSVG('prog-hero__logo') + '<span>' + esc(STATION.name || '') + ' ' + esc(STATION.frequency || '') + '</span></p>' +
              '<h1 class="prog-hero__title">' + esc(it.title) + '</h1>' +
              '<p class="prog-hero__meta">' + [dateLong, mins ? mins + ' phút' : '', it.tag].filter(Boolean).map(esc).join(' · ') + '</p>' +
              '<div class="prog-player" id="prog-player" data-state="ready">' +
                '<div class="prog-player__row">' +
                  '<button type="button" class="prog-play" data-role="play" aria-label="Phát">' + ICONS.play + '</button>' +
                  '<div class="prog-player__info"><strong data-role="state-text">Nghe ngay</strong>' +
                    '<span class="tabular"><span data-role="cur">00:00</span> / <span data-role="dur">' + esc(it.duration || '00:00') + '</span></span></div>' +
                  '<button type="button" class="btn btn--primary btn--sm" data-role="resume" hidden>' + ICONS.play + 'Tiếp tục nghe</button>' +
                '</div>' +
                '<div class="progress" data-role="track">' +
                  '<div class="progress__rail"><span class="progress__played"></span></div>' +
                  '<div class="progress__ticks" data-role="ticks"></div>' +
                  '<input type="range" min="0" max="100" step="1" value="0" data-role="seek" aria-label="Thanh tua ' + esc(it.title) + '">' +
                '</div>' +
                '<div class="prog-player__controls">' +
                  '<button type="button" class="ctrl ctrl--sm" data-role="back10" aria-label="Tua lùi 10 giây">' + ICONS.back10 + '</button>' +
                  '<button type="button" class="ctrl ctrl--sm" data-role="fwd10" aria-label="Tua tới 10 giây">' + ICONS.fwd10 + '</button>' +
                  '<button type="button" class="speed" data-role="speed" aria-label="Tốc độ phát: 1 lần">1×</button>' +
                  '<button type="button" class="speed prog-mini" data-role="minimize" title="Thu nhỏ thành thanh phát ở đáy trang, vẫn nghe tiếp">' + ICONS.minimize + '<span>Thu nhỏ</span></button>' +
                  '<span class="prog-player__vol" data-role="vol-slot"></span>' +
                '</div>' +
                '<p class="prog-player__note" data-role="unavailable" hidden>Tập này chưa có file âm thanh – nhóm đang cập nhật.</p>' +
              '</div>' +
              (it.description ? '<p class="prog-hero__desc">' + esc(it.description) + '</p>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="container prog-layout">' +
        '<div class="prog-main">' +
          '<section class="prog-block" aria-labelledby="prog-ly-title">' +
            '<div class="prog-block__head"><h2 class="prog-block__title" id="prog-ly-title">Lời chương trình</h2>' +
              '<span class="prog-block__hint">Bấm vào một câu để nghe từ chỗ đó</span></div>' +
            (it.transcript
              ? '<div class="prog-lyrics" id="prog-lyrics" data-transcript="' + esc(it.transcript) + '"><p class="lyrics__loading">Đang tải lời…</p></div>'
              : '<p class="empty">Chương trình này chưa có lời chạy chữ.</p>') +
          '</section>' +
          chapters +
        '</div>' +
        '<aside class="prog-side">' +
          '<section class="prog-block" aria-labelledby="prog-info-title">' +
            '<h2 class="prog-block__title" id="prog-info-title">Thông tin</h2>' +
            '<dl class="prog-info">' +
              (dateLong ? '<div><dt>Phát sóng</dt><dd>' + esc(dateLong) + '</dd></div>' : '') +
              '<div><dt>Thời lượng</dt><dd>' + esc(it.duration || '') + '</dd></div>' +
              (it.tag ? '<div><dt>Thể loại</dt><dd>' + esc(it.tag) + '</dd></div>' : '') +
              (it.host ? '<div><dt>Thực hiện</dt><dd>' + esc(it.host) + '</dd></div>' : '') +
              '<div><dt>Kênh</dt><dd>' + esc(STATION.name || '') + ' · ' + esc(STATION.frequencyLabel || '') + '</dd></div>' +
            '</dl>' +
          '</section>' +
          (others.length ? '<section class="prog-block" aria-labelledby="prog-more-title">' +
            '<h2 class="prog-block__title" id="prog-more-title">Nghe thêm</h2>' +
            '<ul class="prog-more">' + others.map(function (x) {
              return '<li class="prog-more__item">' +
                '<a class="prog-more__cover" href="' + progURL(x.it.id, true) + '" tabindex="-1" aria-hidden="true">' + cover(x.it, x.i) + '</a>' +
                '<div class="prog-more__text"><a href="' + progURL(x.it.id, true) + '">' + esc(x.it.title) + '</a>' +
                  '<span>' + esc(x.it.tag || '') + ' · ' + esc(x.it.duration || '') + '</span></div>' +
                '<a class="ctrl ctrl--sm prog-more__play" href="' + progURL(x.it.id, true) + '" data-replay-id="' + esc(x.it.id) + '" aria-label="Nghe ' + esc(x.it.title) + '">' + ICONS.play + '</a>' +
              '</li>';
            }).join('') + '</ul></section>' : '') +
        '</aside>' +
      '</div>';
  }

  /* ---------------- Trang giới thiệu ---------------- */
  function renderAbout() {
    var steps = document.getElementById('program-structure');
    if (steps) {
      var secs = (CFG.SECTIONS || []).slice().sort(function (a, b) { return a.start - b.start; });
      var total = (CFG.LIVE && CFG.LIVE.durationFallback) || 0;
      steps.innerHTML = secs.map(function (s, i) {
        var end = i + 1 < secs.length ? secs[i + 1].start : total;
        var isSong = /bài hát|quảng cáo/i.test(s.name);   // phần nhạc/quảng cáo tô màu khác
        return '<li class="card step' + (isSong ? ' step--song' : '') + '">' +
          '<span class="step__num">' + esc(s.code) + '</span>' +
          '<div><h3>' + esc(s.name) + (s.vi && s.vi !== s.name ? '<small>' + esc(s.vi) + '</small>' : '') + '</h3>' +
          '<p>' + esc(s.desc || '') + '</p>' +
          '<span class="step__time">' + fmt(s.start) + ' – ' + fmt(end) + '</span></div></li>';
      }).join('');
    }
    var team = document.getElementById('team-list');
    if (team) {
      team.innerHTML = (CFG.TEAM || []).map(function (m) {
        var words = String(m.name || '').trim().split(/\s+/);
        var initials = (words[0] ? words[0][0] : '') + (words.length > 1 ? words[words.length - 1][0] : '');
        return '<li class="card member"><span class="member__avatar" aria-hidden="true">' + esc(initials.toUpperCase()) + '</span>' +
          '<div><strong>' + esc(m.name) + '</strong><span class="member__role">' + esc(m.role || '') + '</span>' +
          (m.task ? '<p>' + esc(m.task) + '</p>' : '') + '</div></li>';
      }).join('');
    }
  }

  /* ---------------- Gắn chữ từ config vào trang ----------------
     <span data-cfg="STATION.hotline"></span> sẽ được điền nội dung tương ứng. */
  function bindConfigText() {
    document.querySelectorAll('[data-cfg]').forEach(function (el) {
      var path = el.getAttribute('data-cfg').split('.');
      var v = CFG;
      for (var i = 0; i < path.length && v != null; i++) v = v[path[i]];
      if (v != null && typeof v !== 'object') el.textContent = v;
    });
    document.querySelectorAll('[data-cfg-mail]').forEach(function (el) {
      if (STATION.email) el.setAttribute('href', 'mailto:' + STATION.email);
    });
    document.querySelectorAll('[data-cfg-tel]').forEach(function (el) {
      if (STATION.hotlineTel) el.setAttribute('href', 'tel:' + STATION.hotlineTel);
      else el.removeAttribute('href');
    });
    if (STATION.name) document.title = document.title.replace('Đô Thị FM', STATION.name);
  }

  /* ---------------- Trang liên hệ: form phản ánh ----------------
     LƯU Ý: form này CHỈ LÀM PHẦN GIAO DIỆN. Dữ liệu chưa được gửi đi đâu cả
     (không có máy chủ, không lưu lại). Bấm "Gửi" chỉ hiện thông báo minh họa.
     TODO: nhóm cập nhật nếu muốn nhận phản ánh thật (ví dụ nối với Google Forms). */
  function setupContactForm() {
    var form = document.getElementById('report-form');
    if (!form) return;
    var status = document.getElementById('form-status');
    var whenInput = form.querySelector('#f-when');
    function fillNow() {
      if (!whenInput || whenInput.value) return;
      var n = vnNow();
      whenInput.value = pad(n.h) + ':' + pad(n.mi);
    }
    fillNow();
    var phoneInput = form.querySelector('#f-phone');
    /* Số điện thoại không bắt buộc, nhưng đã nhập thì phải là số (9–12 chữ số) */
    function phoneOK() {
      var v = phoneInput ? phoneInput.value.trim() : '';
      if (!v) return true;
      return /^\+?[\d\s().-]+$/.test(v) && /^\d{9,12}$/.test(v.replace(/\D/g, ''));
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault(); // không gửi đi đâu
      var firstBad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        var bad = f.type === 'checkbox' ? !f.checked : !String(f.value).trim();
        f.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad && !firstBad) firstBad = f;
      });
      if (firstBad) {
        status.className = 'form__status is-err';
        status.textContent = 'Bạn vui lòng điền đủ các mục có dấu *.';
        firstBad.focus();
        return;
      }
      if (!phoneOK()) {
        phoneInput.setAttribute('aria-invalid', 'true');
        status.className = 'form__status is-err';
        status.textContent = 'Số điện thoại chưa đúng (ví dụ 0901 234 567), hoặc bạn để trống.';
        phoneInput.focus();
        return;
      }
      var name = String(form.querySelector('#f-name').value).trim();
      status.className = 'form__status is-ok';
      status.textContent = 'Cảm ơn ' + name + '! Phản ánh của bạn đã được ghi nhận (bản minh họa – chưa gửi tới tòa soạn).';
      form.reset();
      fillNow();
      form.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
    });
    form.addEventListener('input', function (e) {
      var fixed = e.target === phoneInput ? phoneOK() : String(e.target.value).trim();
      if (e.target.getAttribute('aria-invalid') === 'true' && fixed) e.target.setAttribute('aria-invalid', 'false');
    });
  }

  /* ---------------- Khởi động ---------------- */
  renderHeader();
  renderFooter();
  bindConfigText();
  renderTicker();
  renderToday();
  renderArchive();
  renderLatestNews();
  renderNewsPage();
  renderSchedulePage();
  renderReplayPage();
  renderProgrammePage();
  renderAbout();
  setupContactForm();
  // Bản đồ cần Leaflet (tải qua CDN) – chạy sau khi trang tải xong
  if (document.getElementById('map')) {
    if (document.readyState === 'complete') renderMapPage();
    else window.addEventListener('load', renderMapPage);
  }
})();
