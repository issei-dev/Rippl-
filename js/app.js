// File: js/app.js
(function () {
  'use strict';

  /* ============================================
     定数
     ============================================ */

  const KEY_ACCOUNT = 'rippl.currentAccountId';
  const KEY_POSTS   = 'rippl.localPosts';
  const KEY_LIKES   = 'rippl.likes';
  const MAX_LEN     = 280;

  /* ============================================
     シードデータ
     data/accounts.json, data/posts.json が存在すれば
     そちらを優先。無い場合は以下を使用する。
     ============================================ */

  const SEED_ACCOUNTS = [
    {
      id: 'mari',
      displayName: '北條 まり',
      handle: 'mari_hojo',
      bio: '海京県在住。光のきれいな時間だけ、写真を撮っています。\n最近は港のあたりばかり歩いています。',
      avatar: './images/avatars/mari.webp',
      header: './images/headers/mari.webp',
      location: '海京県 湊区',
      joinedAt: '2026年1月',
      accent: '#E8A0BF'
    },
    {
      id: 'yuno',
      displayName: '白瀬 ゆの',
      handle: 'yuno_shirase',
      bio: 'コーヒーと本と、夜更かし。\n海京中央図書館によくいます。',
      avatar: './images/avatars/yuno.webp',
      header: './images/headers/yuno.webp',
      location: '海京県 中央区',
      joinedAt: '2025年11月',
      accent: '#7FB3D5'
    },
    {
      id: 'kaikyo_times',
      displayName: '海京タイムズ',
      handle: 'kaikyo_times',
      bio: '海京県のできごとを毎日おとどけ。交通・天気・イベント情報。',
      avatar: './images/avatars/times.webp',
      header: './images/headers/times.webp',
      location: '海京県',
      joinedAt: '2024年4月',
      accent: '#0EA5A0'
    }
  ];

  const SEED_POSTS = [
    {
      id: '0008',
      accountId: 'mari',
      text: '夕方の海沿い。光がよかったので少しだけ。\n風がぬるくて、もう夏の終わりの匂いがした。',
      images: ['./images/posts/0008_1.webp', './images/posts/0008_2.webp'],
      createdAt: '2026-08-26T18:22:00+09:00',
      likeCount: 128
    },
    {
      id: '0007',
      accountId: 'kaikyo_times',
      text: '【交通】海京環状道 湊南JCT付近、工事のため本日22時から翌5時まで通行止め。迂回は臨海線をご利用ください。',
      images: [],
      createdAt: '2026-08-26T15:40:00+09:00',
      likeCount: 34
    },
    {
      id: '0006',
      accountId: 'yuno',
      text: '図書館の3階、窓際の席が空いてると一日の勝ちが確定する。',
      images: ['./images/posts/0006_1.webp'],
      createdAt: '2026-08-26T12:05:00+09:00',
      likeCount: 96
    },
    {
      id: '0005',
      accountId: 'mari',
      text: '新しいレンズ、思ったよりずっと寄れる。しばらくこれ一本でいけそう。',
      images: [
        './images/posts/0005_1.webp',
        './images/posts/0005_2.webp',
        './images/posts/0005_3.webp'
      ],
      createdAt: '2026-08-25T20:10:00+09:00',
      likeCount: 211
    },
    {
      id: '0004',
      accountId: 'kaikyo_times',
      text: '【天気】明日の海京県は曇りのち晴れ。最高31℃、最低24℃。夕方から南寄りの風がやや強まる見込みです。',
      images: [],
      createdAt: '2026-08-25T17:00:00+09:00',
      likeCount: 12
    },
    {
      id: '0003',
      accountId: 'yuno',
      text: '深夜に読む短編がいちばんよく効く。',
      images: [],
      createdAt: '2026-08-24T23:48:00+09:00',
      likeCount: 58
    },
    {
      id: '0002',
      accountId: 'mari',
      text: '朝の港。人がいない時間のここが好き。',
      images: [
        './images/posts/0002_1.webp',
        './images/posts/0002_2.webp',
        './images/posts/0002_3.webp',
        './images/posts/0002_4.webp'
      ],
      createdAt: '2026-08-24T07:15:00+09:00',
      likeCount: 340
    },
    {
      id: '0001',
      accountId: 'kaikyo_times',
      text: '【イベント】湊区の夏祭り、今週末開催。臨時バスの運行と交通規制の情報をまとめました。',
      images: ['./images/posts/0001_1.webp'],
      createdAt: '2026-08-23T10:30:00+09:00',
      likeCount: 77
    }
  ];

  /* ============================================
     状態
     ============================================ */

  const state = {
    accounts: [],
    seedPosts: [],
    localPosts: [],
    likes: {},
    currentAccountId: null,
    route: { name: 'home', param: null },
    profileTab: 'posts',
    lightbox: { images: [], index: 0 }
  };

  const $app       = document.getElementById('app');
  const $tabbar    = document.getElementById('tabbar');
  const $acctBtn   = document.getElementById('acctBtn');
  const $acctAvt   = document.getElementById('acctBtnAvatar');
  const $acctPanel = document.getElementById('acctPanel');
  const $overlay   = document.getElementById('overlay');
  const $lightbox  = document.getElementById('lightbox');
  const $lbImg     = document.getElementById('lbImg');
  const $lbNav     = document.getElementById('lbNav');
  const $lbClose   = document.getElementById('lbClose');

  /* ============================================
     ユーティリティ
     ============================================ */

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* 保存不可でも表示は継続する */
    }
  }

  function relTime(iso) {
    const then = new Date(iso).getTime();
    if (isNaN(then)) return '';
    const diff = Math.floor((Date.now() - then) / 1000);
    if (diff < 60)     return diff <= 0 ? 'いま' : diff + '秒';
    if (diff < 3600)   return Math.floor(diff / 60) + '分';
    if (diff < 86400)  return Math.floor(diff / 3600) + '時間';
    if (diff < 604800) return Math.floor(diff / 86400) + '日';
    const d = new Date(then);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  /* 画像が無い場合の代替（グラデーション SVG） */
  function placeholder(label, w, h, color) {
    const c = color || '#0EA5A0';
    const size = Math.round(Math.min(w, h) * 0.34);
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + c + '" stop-opacity="0.85"/>' +
      '<stop offset="1" stop-color="' + c + '" stop-opacity="0.35"/>' +
      '</linearGradient></defs>' +
      '<rect width="100%" height="100%" fill="url(#g)"/>' +
      '<text x="50%" y="50%" dy="0.36em" text-anchor="middle" fill="#ffffff" ' +
      'font-family="system-ui,sans-serif" font-size="' + size + '" font-weight="700" ' +
      'opacity="0.9">' + esc(label) + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function imgTag(src, alt, cls, fbLabel, fbW, fbH, fbColor) {
    const fb = placeholder(fbLabel, fbW, fbH, fbColor);
    return '<img class="' + cls + '" loading="lazy" decoding="async"' +
           ' src="' + esc(src || fb) + '" alt="' + esc(alt) + '"' +
           ' onerror="this.onerror=null;this.src=&quot;' + fb.replace(/"/g, '&quot;') + '&quot;">';
  }

  function accountOf(id) {
    return state.accounts.find(function (a) { return a.id === id; }) || state.accounts[0];
  }

  function allPosts() {
    return state.localPosts.concat(state.seedPosts).sort(function (a, b) {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  function postsOf(accountId) {
    return allPosts().filter(function (p) { return p.accountId === accountId; });
  }

  function lockScroll(on) {
    document.body.classList.toggle('is-locked', !!on);
  }

  /* ============================================
     描画：投稿カード
     ============================================ */

  function mediaGridHTML(post, acc) {
    if (!post.images || post.images.length === 0) return '';
    const n = Math.min(post.images.length, 4);
    let html = '<div class="media-grid" data-count="' + n + '" data-post="' + esc(post.id) + '">';
    for (let i = 0; i < n; i++) {
      html += imgTag(
        post.images[i],
        acc.displayName + 'の投稿画像 ' + (i + 1),
        'media-item',
        'IMAGE',
        800, 450,
        acc.accent
      ).replace('<img ', '<img data-index="' + i + '" ');
    }
    return html + '</div>';
  }

  function postHTML(post) {
    const acc = accountOf(post.accountId);
    const liked = !!state.likes[post.id];
    const base = typeof post.likeCount === 'number' ? post.likeCount : 0;
    const count = base + (liked ? 1 : 0);

    return '' +
      '<article class="post" data-post="' + esc(post.id) + '">' +
        '<a href="#/u/' + esc(acc.id) + '">' +
          imgTag(acc.avatar, acc.displayName, 'post-avatar', acc.displayName.charAt(0), 132, 132, acc.accent) +
        '</a>' +
        '<div class="post-body">' +
          '<div class="post-head">' +
            '<a class="post-name" href="#/u/' + esc(acc.id) + '">' + esc(acc.displayName) + '</a>' +
            '<span class="post-handle">@' + esc(acc.handle) + '</span>' +
            '<span class="post-time">· ' + esc(relTime(post.createdAt)) + '</span>' +
            (post.local ? '<span class="badge-local">デモ投稿</span>' : '') +
          '</div>' +
          (post.text ? '<p class="post-text">' + esc(post.text) + '</p>' : '') +
          mediaGridHTML(post, acc) +
          '<div class="post-actions">' +
            '<button class="act act-like' + (liked ? ' is-on' : '') + '" type="button" data-like="' + esc(post.id) + '">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true">' +
                '<path d="M12 20s-7.2-4.5-9-8.4C1.4 8.1 3.4 5 6.6 5c1.9 0 3.3 1 5.4 3.3C14.1 6 15.5 5 17.4 5c3.2 0 5.2 3.1 3.6 6.6C19.2 15.5 12 20 12 20z" ' +
                'fill="' + (liked ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"></path>' +
              '</svg><span>' + count + '</span></button>' +
            '<span class="act">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true">' +
                '<path d="M21 12c0 4.4-4 8-9 8-1 0-2-.1-2.9-.4L4 21l1.5-3.6C4 16 3 14.1 3 12c0-4.4 4-8 9-8s9 3.6 9 8z" ' +
                'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"></path>' +
              '</svg><span>' + (post.replyCount || 0) + '</span></span>' +
            '<span class="act">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true">' +
                '<path d="M4 14v3.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V14M12 4v11M8 7.5 12 3.5 16 7.5" ' +
                'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path>' +
              '</svg></span>' +
            (post.local
              ? '<button class="act act-del" type="button" data-del="' + esc(post.id) + '">削除</button>'
              : '') +
          '</div>' +
        '</div>' +
      '</article>';
  }

  /* ============================================
     描画：各画面
     ============================================ */

  function renderHome() {
    const posts = allPosts();
    $app.innerHTML =
      '<div class="section-title">水面（みなも）</div>' +
      (posts.length
        ? posts.map(postHTML).join('')
        : '<div class="empty">まだリプルがありません。</div>');
    window.scrollTo(0, 0);
  }

  function renderCompose() {
    const acc = accountOf(state.currentAccountId);
    $app.innerHTML =
      '<div class="compose">' +
        '<div class="compose-head">' +
          imgTag(acc.avatar, acc.displayName, '', acc.displayName.charAt(0), 132, 132, acc.accent) +
          '<div class="compose-as">このアカウントで投稿します' +
            '<b>' + esc(acc.displayName) + ' <span style="font-weight:400;color:var(--sub);font-size:13px">@' + esc(acc.handle) + '</span></b>' +
          '</div>' +
        '</div>' +
        '<textarea id="composeText" placeholder="いま、どうしてる？" maxlength="400"></textarea>' +
        '<div class="compose-foot">' +
          '<span class="counter" id="counter">0 / ' + MAX_LEN + '</span>' +
          '<button class="btn-submit" id="submitBtn" type="button" disabled>リプルする</button>' +
        '</div>' +
        '<div class="compose-note">' +
          'このデモでは画像つき投稿はリポジトリ側（<code>data/posts.json</code> と <code>images/posts/</code>）で管理しています。' +
          'この画面から追加できるのはテキストのみで、内容はこの端末のブラウザにのみ保存されます。' +
        '</div>' +
      '</div>';

    const $ta = document.getElementById('composeText');
    const $ct = document.getElementById('counter');
    const $sb = document.getElementById('submitBtn');

    function sync() {
      const len = Array.from($ta.value.trim()).length;
      $ct.textContent = len + ' / ' + MAX_LEN;
      $ct.classList.toggle('is-over', len > MAX_LEN);
      $sb.disabled = (len === 0 || len > MAX_LEN);
    }

    $ta.addEventListener('input', sync);
    $sb.addEventListener('click', function () {
      const text = $ta.value.trim();
      if (!text || Array.from(text).length > MAX_LEN) return;
      state.localPosts.unshift({
        id: 'local_' + Date.now(),
        accountId: state.currentAccountId,
        text: text,
        images: [],
        createdAt: new Date().toISOString(),
        likeCount: 0,
        local: true
      });
      writeJSON(KEY_POSTS, state.localPosts);
      location.hash = '#/home';
    });

    sync();
    window.scrollTo(0, 0);
  }

  function renderProfile(accountId) {
    const acc = accountOf(accountId);
    const posts = postsOf(acc.id);
    const isMe = acc.id === state.currentAccountId;

    const medias = [];
    posts.forEach(function (p) {
      (p.images || []).forEach(function (src) {
        medias.push({ src: src, postId: p.id });
      });
    });

    let tabBody;
    if (state.profileTab === 'media') {
      tabBody = medias.length
        ? '<div class="media-tab">' + medias.map(function (m, i) {
            return imgTag(m.src, acc.displayName + 'の画像', 'media-thumb', 'IMAGE', 400, 400, acc.accent)
              .replace('<img ', '<img data-media="' + i + '" ');
          }).join('') + '</div>'
        : '<div class="empty">画像つきのリプルはまだありません。</div>';
    } else {
      tabBody = posts.length
        ? posts.map(postHTML).join('')
        : '<div class="empty">まだリプルがありません。</div>';
    }

    $app.innerHTML =
      imgTag(acc.header, acc.displayName + 'のヘッダー画像', 'prof-header', 'Rippl', 1500, 500, acc.accent) +
      '<div class="prof-info">' +
        '<div class="prof-avatar-row">' +
          imgTag(acc.avatar, acc.displayName, 'prof-avatar', acc.displayName.charAt(0), 240, 240, acc.accent) +
          '<span class="prof-tag">' + (isMe ? '現在のアカウント' : 'このアカウントに切替') + '</span>' +
        '</div>' +
        '<h1 class="prof-name">' + esc(acc.displayName) + '</h1>' +
        '<div class="prof-handle">@' + esc(acc.handle) + '</div>' +
        (acc.bio ? '<p class="prof-bio">' + esc(acc.bio) + '</p>' : '') +
        '<div class="prof-meta">' +
          (acc.location ? '<span>📍 ' + esc(acc.location) + '</span>' : '') +
          (acc.joinedAt ? '<span>🗓 ' + esc(acc.joinedAt) + 'から利用</span>' : '') +
        '</div>' +
        '<div class="prof-count"><b>' + posts.length + '</b> リプル　<b>' + medias.length + '</b> 枚</div>' +
      '</div>' +
      '<div class="prof-tabs">' +
        '<button class="prof-tab' + (state.profileTab === 'posts' ? ' is-active' : '') + '" type="button" data-ptab="posts">リプル</button>' +
        '<button class="prof-tab' + (state.profileTab === 'media' ? ' is-active' : '') + '" type="button" data-ptab="media">画像</button>' +
      '</div>' +
      tabBody;

    /* プロフィール上のタグから直接アカウント切替 */
    const $tag = $app.querySelector('.prof-tag');
    if ($tag && !isMe) {
      $tag.style.cursor = 'pointer';
      $tag.addEventListener('click', function () {
        switchAccount(acc.id);
      });
    }

    /* 画像タブのサムネイル */
    $app.querySelectorAll('[data-media]').forEach(function (el) {
      el.addEventListener('click', function () {
        openLightbox(medias.map(function (m) { return m.src; }), Number(el.dataset.media), acc.accent);
      });
    });

    window.scrollTo(0, 0);
  }

  /* ============================================
     アカウント切替
     ============================================ */

  function renderAcctPanel() {
    $acctPanel.innerHTML =
      '<div class="acct-panel-title">アカウントを切り替える</div>' +
      state.accounts.map(function (a) {
        const cur = a.id === state.currentAccountId;
        return '<button class="acct-item' + (cur ? ' is-current' : '') + '" type="button" data-acct="' + esc(a.id) + '">' +
          imgTag(a.avatar, a.displayName, '', a.displayName.charAt(0), 114, 114, a.accent) +
          '<span class="acct-item-meta">' +
            '<span class="acct-item-name">' + esc(a.displayName) + '</span>' +
            '<span class="acct-item-handle">@' + esc(a.handle) + '</span>' +
          '</span>' +
          (cur ? '<span class="acct-check">✓</span>' : '') +
        '</button>';
      }).join('') +
      '<div class="acct-panel-foot">' +
        '<button class="acct-reset" id="resetBtn" type="button">デモ投稿をすべて消去</button>' +
      '</div>';

    $acctPanel.querySelectorAll('[data-acct]').forEach(function (el) {
      el.addEventListener('click', function () {
        switchAccount(el.dataset.acct);
      });
    });

    document.getElementById('resetBtn').addEventListener('click', function () {
      if (!confirm('この端末に保存されたデモ投稿とスタンプを消去します。よろしいですか？')) return;
      state.localPosts = [];
      state.likes = {};
      writeJSON(KEY_POSTS, []);
      writeJSON(KEY_LIKES, {});
      closePanel();
      render();
    });
  }

  function openPanel() {
    renderAcctPanel();
    $acctPanel.hidden = false;
    $overlay.hidden = false;
    $acctBtn.setAttribute('aria-expanded', 'true');
    lockScroll(true);
  }

  function closePanel() {
    $acctPanel.hidden = true;
    $overlay.hidden = true;
    $acctBtn.setAttribute('aria-expanded', 'false');
    lockScroll(false);
  }

  function switchAccount(id) {
    state.currentAccountId = id;
    localStorage.setItem(KEY_ACCOUNT, id);
    closePanel();
    syncHeaderAvatar();
    render();
  }

  function syncHeaderAvatar() {
    const acc = accountOf(state.currentAccountId);
    const fb = placeholder(acc.displayName.charAt(0), 96, 96, acc.accent);
    $acctAvt.onerror = function () { this.onerror = null; this.src = fb; };
    $acctAvt.src = acc.avatar || fb;
    $acctAvt.alt = acc.displayName + '（タップでアカウント切替）';
  }

  /* ============================================
     ライトボックス
     ============================================ */

  function openLightbox(images, index, color) {
    if (!images || !images.length) return;
    state.lightbox = { images: images, index: index || 0, color: color };
    $lightbox.hidden = false;
    lockScroll(true);
    paintLightbox();
  }

  function paintLightbox() {
    const lb = state.lightbox;
    const fb = placeholder('IMAGE', 1200, 900, lb.color);
    $lbImg.onerror = function () { this.onerror = null; this.src = fb; };
    $lbImg.src = lb.images[lb.index] || fb;
    $lbImg.alt = '拡大画像 ' + (lb.index + 1) + ' / ' + lb.images.length;
    $lbNav.innerHTML = lb.images.length > 1
      ? lb.images.map(function (_, i) {
          return '<span class="lb-dot' + (i === lb.index ? ' is-on' : '') + '"></span>';
        }).join('')
      : '';
  }

  function closeLightbox() {
    $lightbox.hidden = true;
    lockScroll(false);
  }

  /* スワイプで前後移動 */
  let touchX = null;
  $lightbox.addEventListener('touchstart', function (e) {
    touchX = e.changedTouches[0].clientX;
  }, { passive: true });

  $lightbox.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    const lb = state.lightbox;
    if (Math.abs(dx) < 44 || lb.images.length < 2) return;
    lb.index = (lb.index + (dx < 0 ? 1 : -1) + lb.images.length) % lb.images.length;
    paintLightbox();
  }, { passive: true });

  $lbImg.addEventListener('click', closeLightbox);
  $lbClose.addEventListener('click', closeLightbox);

  /* ============================================
     ルーティング
     ============================================ */

  function parseHash() {
    const raw = (location.hash || '#/home').replace(/^#\/?/, '');
    const seg = raw.split('/').filter(Boolean);
    if (seg[0] === 'u' && seg[1]) return { name: 'profile', param: decodeURIComponent(seg[1]) };
    if (seg[0] === 'me')          return { name: 'profile', param: state.currentAccountId };
    if (seg[0] === 'compose')     return { name: 'compose', param: null };
    return { name: 'home', param: null };
  }

  function syncTabbar() {
    const acc = accountOf(state.currentAccountId);
    const active =
      state.route.name === 'compose' ? 'compose' :
      state.route.name === 'profile' ? 'profile' : 'home';
    $tabbar.querySelectorAll('.tab').forEach(function (el) {
      el.classList.toggle('is-active', el.dataset.tab === active);
      if (el.dataset.tab === 'profile') el.href = '#/u/' + acc.id;
    });
  }

  function render() {
    state.route = parseHash();
    syncTabbar();
    if (state.route.name === 'compose')      renderCompose();
    else if (state.route.name === 'profile') renderProfile(state.route.param);
    else                                     renderHome();
  }

  /* ============================================
     イベント（委譲）
     ============================================ */

  $app.addEventListener('click', function (e) {
    /* いいね */
    const like = e.target.closest('[data-like]');
    if (like) {
      const id = like.dataset.like;
      state.likes[id] = !state.likes[id];
      writeJSON(KEY_LIKES, state.likes);
      render();
      return;
    }

    /* デモ投稿の削除 */
    const del = e.target.closest('[data-del]');
    if (del) {
      const id = del.dataset.del;
      state.localPosts = state.localPosts.filter(function (p) { return p.id !== id; });
      writeJSON(KEY_POSTS, state.localPosts);
      render();
      return;
    }

    /* 投稿内の画像 → ライトボックス */
    const grid = e.target.closest('.media-grid');
    if (grid && e.target.tagName === 'IMG') {
      const post = allPosts().find(function (p) { return p.id === grid.dataset.post; });
      if (post) {
        const acc = accountOf(post.accountId);
        openLightbox(post.images, Number(e.target.dataset.index || 0), acc.accent);
      }
      return;
    }

    /* プロフィールのタブ切替 */
    const ptab = e.target.closest('[data-ptab]');
    if (ptab) {
      state.profileTab = ptab.dataset.ptab;
      renderProfile(state.route.param);
    }
  });

  $acctBtn.addEventListener('click', function () {
    if ($acctPanel.hidden) openPanel();
    else closePanel();
  });

  $overlay.addEventListener('click', closePanel);

  window.addEventListener('hashchange', function () {
    if (!$acctPanel.hidden) closePanel();
    if (!$lightbox.hidden) closeLightbox();
    state.profileTab = 'posts';
    render();
  });

  window.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$lightbox.hidden) closeLightbox();
    else if (!$acctPanel.hidden) closePanel();
  });

  /* ============================================
     起動
     ============================================ */

  function fetchJSON(path) {
    return fetch(path, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function boot() {
    Promise.all([
      fetchJSON('./data/accounts.json'),
      fetchJSON('./data/posts.json')
    ]).then(function (res) {
      const a = res[0];
      const p = res[1];

      state.accounts = (a && Array.isArray(a.accounts) && a.accounts.length)
        ? a.accounts
        : SEED_ACCOUNTS;

      state.seedPosts = (p && Array.isArray(p.posts))
        ? p.posts
        : SEED_POSTS;

      state.localPosts = readJSON(KEY_POSTS, []);
      state.likes = readJSON(KEY_LIKES, {});

      const saved = localStorage.getItem(KEY_ACCOUNT);
      state.currentAccountId =
        (saved && state.accounts.some(function (x) { return x.id === saved; }))
          ? saved
          : state.accounts[0].id;

      syncHeaderAvatar();
      render();
    });
  }

  boot();
})();
