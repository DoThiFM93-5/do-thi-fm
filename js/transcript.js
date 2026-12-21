/* ==========================================================================
   ĐÔ THỊ FM – transcript.js
   Chạy chữ (lời chương trình) theo âm thanh đang phát.

   - Chế độ 'replay' (trang riêng của chương trình): giống lời bài hát trên Spotify.
     Thấy cả dòng đã nói và dòng sắp tới, dòng đang nói sáng nhất, tự cuộn theo.
     Bấm vào một dòng để nghe từ chỗ đó.
   - Chế độ 'live' (player trực tiếp ở trang chủ): nói tới đâu hiện chữ tới đó,
     KHÔNG hiện trước chữ sắp nói.

   Dữ liệu lời nằm trong js/loi/<tên>.js (tạo tự động từ file thu âm, xem ghi chú
   trong từng file). Mỗi dòng: [giây bắt đầu, giây kết thúc, mã người nói, lời, [mốc từng chữ]].
   File này không phụ thuộc player.js – player.js gọi DTFM_Lyrics.mount(...).
   ========================================================================== */
(function () {
  'use strict';

  var U = (window.DTFM && window.DTFM.util) || {};
  var esc = U.esc || function (s) { return String(s); };
  window.DTFM_TRANSCRIPTS = window.DTFM_TRANSCRIPTS || {};

  /* ---------------- Tải file lời (dùng thẻ <script> để chạy được cả khi mở file trực tiếp) ---------------- */
  var loading = {};
  function load(name, cb) {
    if (!name) { cb(null); return; }
    var have = window.DTFM_TRANSCRIPTS[name];
    if (have) { cb(have); return; }
    if (loading[name]) { loading[name].push(cb); return; }
    loading[name] = [cb];
    var s = document.createElement('script');
    s.src = 'js/loi/' + encodeURIComponent(name) + '.js';
    var live = (window.DTFM_CONFIG || {}).LIVE;
    if (live && name === live.transcript && live.audio) {
      var version = live.audio.match(/[?&]v=([a-zA-Z0-9_-]+)/);
      if (version) s.src += '?v=' + version[1];
    }
    s.async = true;
    function done() {
      var list = loading[name] || [];
      delete loading[name];
      var data = window.DTFM_TRANSCRIPTS[name] || null;
      list.forEach(function (f) { f(data); });
    }
    s.onload = done;
    s.onerror = done;
    document.head.appendChild(s);
  }

  /* Tìm dòng cuối cùng đã bắt đầu tại thời điểm t (tìm nhị phân) */
  function lineAt(lines, t) {
    var lo = 0, hi = lines.length - 1, ans = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (lines[mid][0] <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Khối chạy chữ ----------------
     opts: {
       mode: 'replay' | 'live',
       getTime: function () → giây đang phát,
       isActive: function () → true nếu đang trong phiên nghe chương trình này (không thì hiện lời chờ),
       onSeek: function (giây)   (chỉ chế độ replay: bấm vào dòng để tua),
       idleText: chữ hiện khi chưa phát
     } */
  function mount(root, data, opts) {
    opts = opts || {};
    var mode = opts.mode === 'live' ? 'live' : 'replay';
    var lines = (data && data.lines) || [];
    var speakers = (data && data.speakers) || {};
    root.classList.add('lyrics', 'lyrics--' + mode);

    /* Dựng toàn bộ dòng một lần; khi phát chỉ đổi class */
    var html = '';
    var prevSpk = null;
    lines.forEach(function (ln, i) {
      var spk = ln[2];
      var label = speakers[spk] || '';
      var isMusic = /^♪/.test(ln[3]);
      if (label && spk !== prevSpk && !isMusic) {
        html += '<p class="lyrics__spk" data-for="' + i + '">' + esc(label) + '</p>';
      }
      prevSpk = isMusic ? prevSpk : spk;
      var words = String(ln[3]).split(' ');
      html += '<p class="lyrics__line' + (isMusic ? ' lyrics__line--music' : '') + '" data-i="' + i + '">' +
        words.map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ') + '</p>';
    });
    root.innerHTML =
      '<div class="lyrics__scroll" tabindex="0" aria-label="' + (mode === 'live' ? 'Lời đang phát trực tiếp' : 'Lời chương trình, bấm vào một dòng để nghe từ đó') + '">' +
        '<p class="lyrics__idle">' + esc(opts.idleText || (mode === 'live' ? 'Lời sẽ hiện ở đây khi chương trình bắt đầu nói.' : 'Bấm phát để chữ chạy theo lời.')) + '</p>' +
        '<div class="lyrics__body">' + html + '</div>' +
        (mode === 'live' ? '<p class="lyrics__wait" aria-hidden="true">♪</p>' : '') +
        (data && data.note && mode === 'replay' ? '<p class="lyrics__note">' + esc(data.note) + '</p>' : '') +
      '</div>' +
      '<button type="button" class="lyrics__sync" hidden>' + (mode === 'live' ? 'Xuống lời mới nhất' : 'Về đoạn đang phát') + '</button>';

    var scroller = root.querySelector('.lyrics__scroll');
    var syncBtn = root.querySelector('.lyrics__sync');
    var idleEl = root.querySelector('.lyrics__idle');
    var waitEl = root.querySelector('.lyrics__wait');
    var lineEls = root.querySelectorAll('.lyrics__line');
    var spkEls = {};
    root.querySelectorAll('.lyrics__spk').forEach(function (el) { spkEls[el.getAttribute('data-for')] = el; });
    var wordEls = [];
    for (var k = 0; k < lineEls.length; k++) wordEls.push(lineEls[k].querySelectorAll('.w'));

    var cur = -2;          // dòng đang nói (-1: chưa tới dòng đầu)
    var shownUpTo = -1;    // live: dòng cuối cùng đang hiện
    var saidCount = -1;    // số chữ đã nói trong dòng hiện tại
    var follow = true;     // tự cuộn theo lời
    var lastT = -1, lastActive = null;
    var autoScrolling = false;

    /* ---- Cuộn ---- */
    function scrollToLine(i, smooth) {
      var el = lineEls[i];
      if (!el) return;
      var target;
      if (mode === 'live') target = scroller.scrollHeight;   // live: luôn bám dòng mới nhất ở dưới cùng
      else target = el.offsetTop - scroller.clientHeight * 0.32;
      autoScrolling = true;
      try { scroller.scrollTo({ top: Math.max(0, target), behavior: smooth && !reduceMotion ? 'smooth' : 'auto' }); }
      catch (e) { scroller.scrollTop = Math.max(0, target); }
      clearTimeout(scrollToLine.t);
      scrollToLine.t = setTimeout(function () { autoScrolling = false; }, 600);
    }
    // Người xem tự cuộn (chuột, ngón tay, phím) → tạm dừng tự cuộn, hiện nút quay lại
    function userScrolled() {
      if (!follow) return;
      follow = false;
      syncBtn.hidden = false;
    }
    // Chỉ tính khi khung lời thật sự cuộn được theo hướng đó (cuộn trang đi ngang qua khung thì không tính).
    // Trực tiếp: lời mới nằm dưới cùng nên chỉ cuộn NGƯỢC LÊN mới là muốn đọc lại.
    function userMoves(dir) {
      if (dir < 0 && scroller.scrollTop > 1) userScrolled();
      else if (dir > 0 && mode !== 'live' && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight > 1) userScrolled();
    }
    var touchY = null;
    scroller.addEventListener('wheel', function (e) { userMoves(e.deltaY); }, { passive: true });
    scroller.addEventListener('touchstart', function (e) { touchY = e.touches[0].clientY; }, { passive: true });
    scroller.addEventListener('touchmove', function (e) {
      if (touchY == null) return;
      var d = touchY - e.touches[0].clientY;
      if (Math.abs(d) > 6) userMoves(d);
    }, { passive: true });
    scroller.addEventListener('keydown', function (e) {
      if (['ArrowUp', 'PageUp', 'Home'].indexOf(e.key) !== -1) userMoves(-1);
      else if (['ArrowDown', 'PageDown', 'End'].indexOf(e.key) !== -1) userMoves(1);
    });
    // live: cuộn xuống tận cùng thì tự bám lại
    scroller.addEventListener('scroll', function () {
      if (mode !== 'live' || follow || autoScrolling) return;
      if (scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 8) { follow = true; syncBtn.hidden = true; }
    }, { passive: true });
    syncBtn.addEventListener('click', function () {
      follow = true;
      syncBtn.hidden = true;
      if (cur >= 0) scrollToLine(cur, true);
    });

    /* ---- Bấm vào dòng để tua (chỉ replay) ---- */
    if (mode === 'replay' && opts.onSeek) {
      root.querySelector('.lyrics__body').addEventListener('click', function (e) {
        var el = e.target.closest('.lyrics__line');
        if (!el) return;
        var sel = window.getSelection && String(window.getSelection());
        if (sel) return;   // đang bôi đen chữ để copy thì không tua
        var ln = lines[Number(el.getAttribute('data-i'))];
        if (!ln) return;
        follow = true; syncBtn.hidden = true;
        opts.onSeek(ln[0] + 0.01);
      });
    }

    function setLineClass(i, cls) {
      var el = lineEls[i];
      if (!el) return;
      var want = 'lyrics__line' + (el.classList.contains('lyrics__line--music') ? ' lyrics__line--music' : '') + (cls ? ' ' + cls : '');
      if (el.className !== want) el.className = want;
    }

    /* ---- Cập nhật theo thời gian ---- */
    function update(force) {
      var active = opts.isActive ? !!opts.isActive() : true;
      if (active !== lastActive) {
        lastActive = active;
        root.classList.toggle('is-idle', !active);
        idleEl.hidden = active;
        force = true;
      }
      if (!active) return;
      var t = Number(opts.getTime()) || 0;
      if (!force && Math.abs(t - lastT) < 0.03) return;
      var jumped = Math.abs(t - lastT) > 2.5;
      lastT = t;

      var i = lineAt(lines, t);
      var inGap = i < 0 || t > lines[i][1] + 1.2;   // đang có nhạc/khoảng lặng giữa hai câu

      if (mode === 'replay') {
        if (i !== cur || force) {
          var from = Math.min(i, cur), to = Math.max(i, cur);
          if (force || from < 0) { from = 0; to = lineEls.length - 1; }
          for (var a = Math.max(0, from); a <= to; a++) setLineClass(a, a < i ? 'is-past' : (a === i ? 'is-current' : ''));
          if (cur >= 0 && wordEls[cur]) for (var b = 0; b < wordEls[cur].length; b++) wordEls[cur][b].className = 'w';
          cur = i; saidCount = -1;
          if (follow && i >= 0) scrollToLine(i, !jumped);
        }
        root.classList.toggle('in-gap', inGap);
      } else {
        // live: hiện các dòng đã bắt đầu, ẩn dòng chưa tới
        if (i !== shownUpTo || force) {
          var lo = Math.min(i, shownUpTo), hi = Math.max(i, shownUpTo);
          if (force) { lo = 0; hi = lineEls.length - 1; }
          for (var c = Math.max(0, lo); c <= hi; c++) {
            var hide = c > i;
            if (lineEls[c].hidden !== hide) lineEls[c].hidden = hide;
            var sp = spkEls[c];
            if (sp && sp.hidden !== hide) sp.hidden = hide;
            setLineClass(c, c < i ? 'is-past' : (c === i ? 'is-current' : ''));
            if (c < i) for (var d = 0; d < wordEls[c].length; d++) wordEls[c][d].className = 'w';
          }
          shownUpTo = i; cur = i; saidCount = -1;
        }
        root.classList.toggle('has-text', i >= 0);
        if (waitEl) waitEl.hidden = !inGap || i < 0 && t < 3;
      }

      // Chữ trong dòng đang nói: replay tô sáng dần, live hiện dần
      if (i >= 0) {
        var ln = lines[i], offs = ln[4] || [], ws = wordEls[i];
        var n = 0;
        for (var w = 0; w < ws.length; w++) { if (ln[0] + (offs[w] != null ? offs[w] : 0) <= t + 0.05) n = w + 1; }
        if (n !== saidCount) {
          for (var x = 0; x < ws.length; x++) {
            var want = x < n ? 'w is-said' : (mode === 'live' ? 'w is-hidden' : 'w');
            if (ws[x].className !== want) ws[x].className = want;
          }
          saidCount = n;
          if (mode === 'live' && follow) scrollToLine(i, !jumped);
        }
      }
    }

    var inst = { root: root, update: update, refresh: function () { update(true); } };
    instances.push(inst);
    update(true);
    return inst;
  }

  /* Một vòng lặp chung cho mọi khối chạy chữ: mượt hơn sự kiện timeupdate (chỉ ~4 lần/giây) */
  var instances = [];
  function frame() {
    if (document.visibilityState !== 'hidden') {
      for (var i = 0; i < instances.length; i++) {
        if (document.body.contains(instances[i].root)) instances[i].update(false);
      }
    }
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);

  window.DTFM_Lyrics = { load: load, mount: mount };
})();
