/* ===================== 社区交流网站 · 页面渲染 ===================== */

/* ---------- 工具函数 ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const getChannel = (id) => CHANNELS.find((c) => c.id === id);
const getPost = (id) => POSTS.find((p) => p.id === id);
const postsOf = (channelId) => POSTS.filter((p) => p.channel === channelId);

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[m]));
}

function timeAgo(minutes) {
  if (minutes < 60) return `${minutes} 分钟前`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} 小时前`;
  if (minutes < 60 * 24 * 7) return `${Math.floor(minutes / 1440)} 天前`;
  return `${Math.floor(minutes / 10080)} 周前`;
}

function initials(name) {
  const n = String(name).trim();
  if (!n) return "?";
  // 中文取最后两字，英文取首字母
  return /[\u4e00-\u9fa5]/.test(n) ? n.slice(-2) : n.slice(0, 2).toUpperCase();
}

function channelChip(channel, size) {
  return `<span class="tag" style="--chip:${channel.tint};--chip-ink:${channel.color}">${channel.icon} ${escapeHtml(channel.name)}</span>`;
}

/* ---------- 顶部导航 ---------- */
function renderHeader(activeChannel) {
  const el = $("#site-header");
  if (!el) return;

  el.innerHTML = `
    <div class="header-bar">
      <div class="wrap header-inner">
        <a class="logo" href="#/">
          社区交流
        </a>
        <form class="search" onsubmit="event.preventDefault();location.hash='#/search/'+encodeURIComponent(this.q.value)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>
          </svg>
          <input name="q" type="search" placeholder="搜索帖子、话题或用户" />
        </form>
        <div class="header-actions">
          <button class="btn" type="button" onclick="notReady('发帖')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span>发帖</span>
          </button>
          <div class="avatar" title="游客">游</div>
        </div>
      </div>
    </div>
    <nav class="sub-nav">
      <div class="wrap sub-nav-inner">
        <a class="nav-link${activeChannel ? "" : " is-active"}" href="#/">首页</a>
      </div>
    </nav>
  `;
}

function renderFooter() {
  const el = $("#site-footer");
  if (!el) return;
  el.innerHTML = `
    <div class="wrap">
      <span>社区交流 · 校园交流平台</span>
      <span class="spacer"></span>
      <span>社区规范</span>
      <span>关于我们</span>
      <span>Powered by 纯前端静态页面</span>
    </div>
  `;
}

function notReady(what) {
  alert(`「${what}」功能还在开发中，这一版只做展示。`);
}

/* ---------- 通用：帖子列表项 ---------- */
function postRowHtml(post) {
  const ch = getChannel(post.channel);
  return `
    <article class="post-row" onclick="location.hash='#/post/${post.id}'">
      <div class="post-avatar" style="background:${post.avatarColor}">${escapeHtml(initials(post.author))}</div>
      <div class="post-main">
        <div class="post-title">${escapeHtml(post.title)}</div>
        <p class="post-excerpt">${escapeHtml(post.excerpt)}</p>
        <div class="post-foot">
          ${channelChip(ch)}
          <span class="author">${escapeHtml(post.author)}</span>
          <span class="dot">·</span>
          <span>${timeAgo(post.minutesAgo)}</span>
          <span class="dot">·</span>
          <span>👁 ${post.views}</span>
          <span class="dot">·</span>
          <span>💬 ${post.comments}</span>
          <span class="reactions"><span>♥ ${post.likes}</span></span>
        </div>
      </div>
    </article>
  `;
}

/* ---------- 空数据占位（内容固定显示「暂无」） ---------- */
const EMPTY_TEXT = "暂无";
const EMPTY_SUB = "内容暂未发布，敬请期待";

function emptyBlock(sub = EMPTY_SUB) {
  return `<div class="empty"><div class="big">${EMPTY_TEXT}</div><p>${sub}</p></div>`;
}

/* ---------- 首页 ---------- */
function renderHome() {
  const sorted = [...POSTS].sort((a, b) => a.minutesAgo - b.minutesAgo).slice(0, 8);
  const hot = [...POSTS]
    .sort((a, b) => (b.views + b.likes * 3) - (a.views + a.likes * 3))
    .slice(0, 6);

  $("#app").innerHTML = `
    <div class="wrap">
      <section class="hero">
        <h1>欢迎来到社区交流</h1>
        <p>选一个你感兴趣的频道，看看大家在聊什么。</p>
      </section>

      <div class="section-title">
        <h2>交流频道</h2>
        <span>共 ${CHANNELS.length} 个频道</span>
      </div>

      <div class="channel-grid">
        ${CHANNELS.map((c) => {
          const list = postsOf(c.id);
          return `
          <a class="channel-card" href="#/channel/${c.id}" style="--tint:${c.tint}">
            <div class="channel-icon">${c.icon}</div>
            <div class="channel-name">${c.name}</div>
            <div class="channel-desc">${escapeHtml(c.desc)}</div>
            <div class="channel-meta">
              <span>帖子 <b>${list.length}</b></span>
              <span>回复 <b>${list.reduce((s, p) => s + p.comments, 0)}</b></span>
            </div>
          </a>`;
        }).join("")}
      </div>

      <div class="home-columns">
        <section class="panel">
          <div class="panel-head">
            <h3>最新发布</h3>
            ${sorted.length ? `<a class="link" href="#/channel/tech">查看全部 →</a>` : ""}
          </div>
          <div class="panel-body">
            ${sorted.length ? sorted.map(postRowHtml).join("") : emptyBlock()}
          </div>
        </section>

        <div>
          <section class="panel" style="margin-bottom:18px">
            <div class="panel-head"><h3>热门话题</h3></div>
            ${hot.length
              ? `<ol class="rank-list">
                  ${hot.map((p, i) => `
                    <li onclick="location.hash='#/post/${p.id}'" style="cursor:pointer">
                      <span class="rank-num">${i + 1}</span>
                      <a class="rank-title" href="#/post/${p.id}">${escapeHtml(p.title)}</a>
                      <span class="rank-heat">${p.views}</span>
                    </li>`).join("")}
                 </ol>`
              : `<div class="panel-body">${emptyBlock("暂时还没有热门话题")}</div>`}
          </section>

          <section class="panel">
            <div class="panel-head"><h3>标签</h3></div>
            ${(() => {
              const allTags = {};
              POSTS.forEach((p) => p.tags.forEach((t) => (allTags[t] = (allTags[t] || 0) + 1)));
              const tagArr = Object.entries(allTags).sort((a, b) => b[1] - a[1]).slice(0, 14);
              return tagArr.length
                ? `<div class="tag-cloud">
                    ${tagArr.map(([t, n]) => `<span class="tag" onclick="notReady('标签筛选')"># ${escapeHtml(t)} <span style="opacity:.6;margin-left:4px">${n}</span></span>`).join("")}
                   </div>`
                : `<div class="panel-body">${emptyBlock("还没有标签")}</div>`;
            })()}
          </section>
        </div>
      </div>
    </div>
  `;
  document.title = "社区交流 · 首页";
}

/* ---------- 频道页 ---------- */
function renderChannel(channelId) {
  const ch = getChannel(channelId);
  if (!ch) return renderNotFound();

  const list = postsOf(channelId).sort((a, b) => a.minutesAgo - b.minutesAgo);
  const totalReplies = list.reduce((s, p) => s + p.comments, 0);
  const totalViews = list.reduce((s, p) => s + p.views, 0);

  $("#app").innerHTML = `
    <div class="wrap">
      <div class="crumb">
        <a href="#/">首页</a>
        <span>/</span>
        <span>${ch.name}</span>
      </div>

      <section class="channel-hero" style="--tint:${ch.tint}">
        <div class="channel-icon">${ch.icon}</div>
        <div>
          <h1>${ch.name}</h1>
          <p>${escapeHtml(ch.desc)}</p>
        </div>
        <div class="stats">
          <div class="stat"><b>${list.length}</b><span>帖子</span></div>
          <div class="stat"><b>${totalReplies}</b><span>回复</span></div>
          <div class="stat"><b>${totalViews}</b><span>浏览</span></div>
        </div>
      </section>

      <div class="toolbar">
        <button class="chip active" type="button">最新发布</button>
        <button class="chip" type="button" onclick="notReady('热门排序')">最多浏览</button>
        <button class="chip" type="button" onclick="notReady('回复最多')">回复最多</button>
        <span class="spacer"></span>
        <button class="btn btn-primary" type="button" onclick="notReady('发帖')">＋ 发布新帖</button>
      </div>

      <div class="post-list">
        ${list.length
          ? list.map(postRowHtml).join("")
          : emptyBlock("这个频道还没有帖子")}
      </div>
    </div>
  `;
  document.title = `${ch.name} · 社区交流`;
}

/* ---------- 帖子详情 ---------- */
function renderPost(postId) {
  const post = getPost(postId);
  if (!post) return renderNotFound();
  const ch = getChannel(post.channel);
  const related = POSTS.filter((p) => p.channel === post.channel && p.id !== post.id).slice(0, 4);

  const bodyHtml = post.body
    .map((block) => {
      if (typeof block === "string") return `<p>${escapeHtml(block)}</p>`;
      if (block.quote) return `<blockquote>${escapeHtml(block.quote)}</blockquote>`;
      if (block.list) return `<ul>${block.list.map((li) => `<li>${escapeHtml(li)}</li>`).join("")}</ul>`;
      return "";
    })
    .join("");

  $("#app").innerHTML = `
    <div class="wrap">
      <div class="crumb">
        <a href="#/">首页</a><span>/</span>
        <a href="#/channel/${ch.id}">${ch.name}</a><span>/</span>
        <span>帖子详情</span>
      </div>

      <div class="detail-grid">
        <div>
          <article class="panel post-article">
            <div class="post-head">
              <div class="post-avatar" style="background:${post.avatarColor}">${escapeHtml(initials(post.author))}</div>
              <div class="meta">
                <b>${escapeHtml(post.author)}</b><br>
                ${post.time} · ${channelChip(ch)}
              </div>
            </div>
            <h1>${escapeHtml(post.title)}</h1>
            <div class="body">${bodyHtml}</div>
            <div class="post-actions">
              <button class="btn btn-primary" type="button" onclick="notReady('点赞')">♥ 赞同 ${post.likes}</button>
              <button class="btn" type="button" onclick="notReady('收藏')">☆ 收藏</button>
              <button class="btn" type="button" onclick="notReady('分享')">↗ 分享</button>
              <span style="margin-left:auto;color:var(--ink-faint);font-size:13px">👁 ${post.views} 次浏览</span>
            </div>
          </article>

          <section class="panel" style="margin-top:20px">
            <div class="panel-head"><h3>全部回复（${post.replies.length}）</h3></div>
            <div class="panel-body">
              ${post.replies.map((r) => `
                <div class="reply">
                  <div class="post-avatar" style="background:${r.color};width:36px;height:36px;font-size:13px">${escapeHtml(initials(r.name))}</div>
                  <div>
                    <span class="name">${escapeHtml(r.name)}</span>
                    <span class="when">${escapeHtml(r.when)}</span>
                    <p>${escapeHtml(r.text)}</p>
                  </div>
                </div>`).join("")}
            </div>
          </section>
        </div>

        <aside>
          <section class="side-card">
            <h3>关于这个频道</h3>
            <div class="kv"><span>频道</span><span>${ch.icon} ${ch.name}</span></div>
            <div class="kv"><span>帖子数</span><span>${postsOf(ch.id).length}</span></div>
            <div class="kv"><span>作者</span><span>${escapeHtml(post.author)}</span></div>
            <div class="kv"><span>发布于</span><span>${post.time}</span></div>
          </section>

          <section class="side-card">
            <h3>同频道推荐</h3>
            ${related.length
              ? related.map((p) => `<div class="kv"><a href="#/post/${p.id}" style="color:var(--brand)">${escapeHtml(p.title)}</a></div>`).join("")
              : `<div class="kv"><span>暂无其他帖子</span></div>`}
          </section>
        </aside>
      </div>
    </div>
  `;
  document.title = `${post.title} · 社区交流`;
}

/* ---------- 搜索（简化） ---------- */
function renderSearch(keyword) {
  const q = (keyword || "").trim();
  const hits = q
    ? POSTS.filter((p) =>
        (p.title + p.excerpt + p.author + p.tags.join("")).toLowerCase().includes(q.toLowerCase())
      )
    : [];

  $("#app").innerHTML = `
    <div class="wrap">
      <div class="section-title"><h2>搜索「${escapeHtml(q)}」</h2><span>找到 ${hits.length} 条结果</span></div>
      <div class="post-list">
        ${hits.length ? hits.map(postRowHtml).join("") : `<div class="empty"><div class="big">🔍</div>没有找到相关帖子。</div>`}
      </div>
    </div>
  `;
  document.title = `搜索：${q} · 社区交流`;
}

/* ---------- 404 ---------- */
function renderNotFound() {
  $("#app").innerHTML = `
    <div class="wrap">
      <div class="empty">
        <div class="big">🧭</div>
        <p>这个页面不存在，可能链接已经失效了。</p>
        <p><a class="btn btn-primary" href="#/" style="display:inline-flex;margin-top:8px">返回首页</a></p>
      </div>
    </div>
  `;
  document.title = "页面不存在 · 社区交流";
}

/* ---------- 路由 ---------- */
function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  let activeChannel = null;

  window.scrollTo({ top: 0 });

  if (parts.length === 0) {
    renderHome();
  } else if (parts[0] === "channel" && parts[1]) {
    activeChannel = parts[1];
    renderChannel(parts[1]);
  } else if (parts[0] === "post" && parts[1]) {
    const p = getPost(parts[1]);
    if (p) activeChannel = p.channel;
    renderPost(parts[1]);
  } else if (parts[0] === "search") {
    renderSearch(decodeURIComponent(parts[1] || ""));
  } else {
    renderNotFound();
  }

  renderHeader(activeChannel);
}

/* ---------- 启动 ---------- */
function boot() {
  renderFooter();
  route();
  window.addEventListener("hashchange", route);
}

document.addEventListener("DOMContentLoaded", boot);
