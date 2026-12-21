(() => {
  const cfg = window.OVERCLOCKED_CONFIG;
  if (!cfg) return;

  const LS = {
    users: "oc_users_v5",
    session: "oc_session_v5",
    tools: "oc_tools_v5",
    comments: "oc_comments_v5",
    bcast: "oc_bcast_v5",
    bans: "oc_bans_v5",
    giveaways: "oc_giveaways_v1",
    visitsLocal: "oc_visits_local_v1",
    downloads: "oc_downloads_v1",
    maintenance: "oc_maintenance_v1"
  };
  const VISIT_API_BASE = "https://api.counterapi.dev/v1/overclocked-win-site/visits";
  const todayKey = new Date().toISOString().slice(0, 10);

  let visitStats = {
    total: 0,
    today: 0,
    source: "Yerel"
  };

  async function trackVisit(increment) {
    const local = readLS(LS.visitsLocal, { total: 0, byDay: {} });
    if (increment) {
      local.total = (local.total || 0) + 1;
      local.byDay[todayKey] = (local.byDay[todayKey] || 0) + 1;
      writeLS(LS.visitsLocal, local);
    }
    visitStats.total = local.total || 0;
    visitStats.today = local.byDay[todayKey] || 0;
    visitStats.source = "Yerel Sayaç";

    try {
      const endpoint = increment ? `${VISIT_API_BASE}/up` : VISIT_API_BASE;
      const res = await fetch(endpoint, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.count === "number") {
          visitStats.total = data.count;
          visitStats.source = "Canlı Sayaç (CounterAPI)";
        }
      }
    } catch {
      // Offline or blocked: fallback cleanly to local counter
    }
    renderAdminStats();
  }

  function renderAdminStats() {
    const vEl = document.getElementById("adminStatVisits");
    const tEl = document.getElementById("adminStatToday");
    const uEl = document.getElementById("adminStatUsers");
    const cEl = document.getElementById("adminStatComments");
    const sEl = document.getElementById("adminStatSource");
    const upEl = document.getElementById("adminStatUpdated");
    const dEl = document.getElementById("adminStatDownloads");
    const mBtn = document.getElementById("toggleMaintBtn");
    if (!vEl) return;
    vEl.textContent = visitStats.total.toLocaleString("tr-TR");
    tEl.textContent = visitStats.today.toLocaleString("tr-TR");
    uEl.textContent = users.length.toLocaleString("tr-TR");
    cEl.textContent = comments.length.toLocaleString("tr-TR");
    if (dEl) {
      const totalDl = Object.values(downloadsMap).reduce((a, b) => a + (Number(b) || 0), 0);
      dEl.textContent = totalDl.toLocaleString("tr-TR");
    }
    if (mBtn) {
      mBtn.textContent = maintenanceMode ? "Açık" : "Kapalı";
      mBtn.classList.toggle("is-on", maintenanceMode);
    }
    sEl.textContent = visitStats.source;
    upEl.textContent = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  }

  function syncMaintenanceOverlay() {
    const ov = document.getElementById("maintenanceOverlay");
    if (!ov) return;
    const shouldBlock = maintenanceMode && !isAdmin;
    ov.hidden = !shouldBlock;
    document.body.style.overflow = shouldBlock ? "hidden" : "";
  }
  const AUTH_SALT = "oc_salt_2026:";

  const statusMeta = {
    online: { label: "Çalışıyor", cls: "dot-online" },
    updating: { label: "Güncelleniyor", cls: "dot-updating" },
    down: { label: "Bakımda", cls: "dot-down" }
  };

  function readLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function writeLS(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore storage quota issues
    }
  }

  async function hashPassword(plain) {
    const data = new TextEncoder().encode(AUTH_SALT + plain);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function mergeById(remoteList, localList) {
    const out = [];
    const seen = new Set();
    for (const item of [...(remoteList || []), ...(localList || [])]) {
      if (!item || !item.id || seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
    return out;
  }

  let users = readLS(LS.users, cfg.defaultUsers || []);
  let session = readLS(LS.session, null);
  let tools = mergeById(cfg.tools, readLS(LS.tools, []));
  let comments = mergeById(cfg.defaultComments, readLS(LS.comments, []));
  let broadcast = readLS(LS.bcast, null) || cfg.defaultBroadcast || null;
  let bannedUsers = Array.from(new Set([...(cfg.defaultBannedUsers || []), ...readLS(LS.bans, [])]));
  let giveaways = mergeById(cfg.defaultGiveaways, readLS(LS.giveaways, []));
  let downloadsMap = readLS(LS.downloads, {});
  let maintenanceMode = readLS(LS.maintenance, false) === true;
  let isAdmin = Boolean(session && (session.role === "kurucu" || session.role === "yonetici"));
  let authMode = "login";

  let activeCategory = "Tümü";
  let searchQuery = "";
  let toastTimer = null;

  const categoriesList = ["Tümü", ...cfg.categoryCards.map((c) => c.id)];

  const broadcastBar = document.getElementById("broadcastBar");
  const broadcastBadge = document.getElementById("broadcastBadge");
  const broadcastText = document.getElementById("broadcastText");
  const categoryGrid = document.getElementById("categoryGrid");
  const filterBar = document.getElementById("filterBar");
  const toolsGrid = document.getElementById("toolsGrid");
  const statusTableBody = document.getElementById("statusTableBody");
  const wallFeed = document.getElementById("wallFeed");
  const faqList = document.getElementById("faqList");
  const searchInput = document.getElementById("searchInput");
  const commentCategory = document.getElementById("commentCategory");
  const prodCategory = document.getElementById("prodCategory");
  const commentHint = document.getElementById("commentHint");
  const toast = document.getElementById("toast");

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  // Discord links
  ["headerDiscordBtn", "heroDiscordBtn", "footerDiscordBtn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = cfg.discordUrl;
  });

  // Populate selects
  commentCategory.innerHTML =
    `<option value="Genel">Genel</option>` +
    cfg.categoryCards.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.title)}</option>`).join("");
  prodCategory.innerHTML = cfg.categoryCards
    .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.title)}</option>`)
    .join("");

  function roleBadge(roleKey) {
    const r = cfg.roles[roleKey] || cfg.roles.uye;
    return `<span class="role-badge ${r.cls}">${r.label}</span>`;
  }

  function renderBroadcast() {
    if (!broadcast || !broadcast.message) {
      broadcastBar.hidden = true;
      return;
    }
    broadcastBadge.textContent = broadcast.type || "DUYURU";
    broadcastText.textContent = broadcast.message;
    broadcastBar.classList.toggle("is-warning", broadcast.type === "BAKIM");
    broadcastBar.hidden = false;
  }

  document.getElementById("broadcastCloseBtn").addEventListener("click", () => {
    broadcastBar.hidden = true;
  });

  function updateStats() {
    document.getElementById("statActiveCount").textContent = tools.length;
    document.getElementById("statCatCount").textContent = cfg.categoryCards.length;
    document.getElementById("statCommentCount").textContent = comments.length;
  }

  function renderCategories() {
    categoryGrid.innerHTML = cfg.categoryCards
      .map(
        (c) => `
          <button type="button" class="cat-card ${c.vip ? "vip" : ""}" data-jump="${escapeHtml(c.id)}">
            <span class="cat-badge">${escapeHtml(c.badge)}</span>
            <h3>${escapeHtml(c.title)}</h3>
            <p>${escapeHtml(c.desc)}</p>
            <span class="cat-cta">${escapeHtml(c.cta)} →</span>
          </button>
        `
      )
      .join("");

    categoryGrid.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.jump === "ÇEKİLİŞ") {
          document.getElementById("cekilis").scrollIntoView({ behavior: "smooth" });
          return;
        }
        activeCategory = btn.dataset.jump;
        renderFilters();
        renderTools();
        document.getElementById("araclar").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderFilters() {
    filterBar.innerHTML = categoriesList
      .map(
        (cat) =>
          `<button type="button" class="filter-chip ${cat === activeCategory ? "active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join("");

    filterBar.querySelectorAll(".filter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        renderFilters();
        renderTools();
      });
    });
  }

  function renderTools() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = tools.filter((tool) => {
      const catOk = activeCategory === "Tümü" || tool.category === activeCategory;
      const qOk =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (!filtered.length) {
      toolsGrid.innerHTML = tools.length
        ? `<div class="empty-state">Bu kategoride veya aramada eşleşen ürün bulunamadı.</div>`
        : `<div class="empty-state">Henüz ürün eklenmedi. Yeni ürünler yakında burada yayınlanacak.</div>`;
      return;
    }

    toolsGrid.innerHTML = filtered
      .map((tool) => {
        const st = statusMeta[tool.status] || statusMeta.online;
        const tags = (tool.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
        return `
          <article class="tool-card">
            <div class="tool-top">
              <span class="tool-cat">${escapeHtml(tool.category)}</span>
              <span class="status-badge"><i class="dot ${st.cls}"></i>${st.label}</span>
            </div>
            <h3>${escapeHtml(tool.name)}</h3>
            <p>${escapeHtml(tool.description)}</p>
            <div class="tool-tags">${tags}</div>
            <div class="tool-foot">
              <span class="tool-ver">${escapeHtml(tool.version)} · ${escapeHtml(tool.size)}</span>
              <button class="btn btn-sm btn-primary" type="button" data-open-tool="${escapeHtml(tool.id)}">İndir</button>
            </div>
          </article>
        `;
      })
      .join("");

    toolsGrid.querySelectorAll("[data-open-tool]").forEach((btn) => {
      btn.addEventListener("click", () => openToolModal(btn.dataset.openTool));
    });
  }

  function renderStatusTable() {
    if (!tools.length) {
      statusTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-dim);">Henüz aktif modül bulunmuyor.</td></tr>`;
      return;
    }
    statusTableBody.innerHTML = tools
      .map((tool) => {
        const st = statusMeta[tool.status] || statusMeta.online;
        return `
          <tr>
            <td><strong>${escapeHtml(tool.name)}</strong></td>
            <td class="mono">${escapeHtml(tool.category)}</td>
            <td class="mono">${escapeHtml(tool.version)}</td>
            <td class="mono">${escapeHtml(tool.platform || "Win 10 / 11")}</td>
            <td><span class="status-badge"><i class="dot ${st.cls}"></i>${st.label}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  function renderComments() {
    wallFeed.innerHTML = comments
      .map((c) => {
        const stars = "★".repeat(c.rating) + "☆".repeat(5 - c.rating);
        return `
          <article class="comment-card">
            <div class="comment-head">
              <div class="comment-author">
                <span>${escapeHtml(c.author)}</span>
                ${roleBadge(c.role)}
              </div>
              <div class="comment-meta">
                <span>${escapeHtml(c.category)}</span>
                <span class="stars" aria-label="${c.rating} yıldız">${stars}</span>
                <span>${escapeHtml(c.date)}</span>
              </div>
            </div>
            <p class="comment-text">${escapeHtml(c.text)}</p>
            <div class="comment-foot">
              <button type="button" class="like-btn" data-like="${escapeHtml(c.id)}">▲ Beğen (${c.likes || 0})</button>
              ${isAdmin ? `<button type="button" class="btn btn-danger-ghost" data-del-comment="${escapeHtml(c.id)}">Sil</button>` : ""}
            </div>
          </article>
        `;
      })
      .join("");

    wallFeed.querySelectorAll("[data-like]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = comments.find((c) => c.id === btn.dataset.like);
        if (item) {
          item.likes = (item.likes || 0) + 1;
          writeLS(LS.comments, comments);
          renderComments();
        }
      });
    });
    wallFeed.querySelectorAll("[data-del-comment]").forEach((btn) => {
      btn.addEventListener("click", () => {
        comments = comments.filter((c) => c.id !== btn.dataset.delComment);
        writeLS(LS.comments, comments);
        renderComments();
        updateStats();
        showToast("Yorum silindi.");
      });
    });
  }

  function renderFaq() {
    faqList.innerHTML = cfg.faqs
      .map(
        (item, idx) => `
          <details class="faq-item" ${idx === 0 ? "open" : ""}>
            <summary class="faq-q"><span>${escapeHtml(item.q)}</span><span class="faq-icon">+</span></summary>
            <div class="faq-a">${escapeHtml(item.a)}</div>
          </details>
        `
      )
      .join("");
  }

  function renderGiveaways() {
    const grid = document.getElementById("giveawayGrid");
    if (!grid) return;
    if (!giveaways.length) {
      grid.innerHTML = `<div class="empty-state">Şu an aktif çekiliş yok. Yeni çekilişler burada duyurulacak.</div>`;
      return;
    }

    grid.innerHTML = giveaways
      .map((g) => {
        const ended = Array.isArray(g.winners) && g.winners.length > 0;
        const count = (g.entries || []).length;
        const defaultName = session ? session.username : "";
        return `
          <article class="giveaway-card ${ended ? "ended" : ""}">
            <div class="tool-top">
              <span class="cat-badge" style="margin:0;">${ended ? "TAMAMLANDI" : "AKTİF"}</span>
              <span class="tool-ver">${count} Katılımcı</span>
            </div>
            <h3>${escapeHtml(g.title)}</h3>
            <p class="giveaway-prize">Ödül: ${escapeHtml(g.prize)}</p>
            <div class="giveaway-meta">
              <span>Bitiş: ${escapeHtml(g.endsAt)}</span>
              <span>${g.winnersCount} Kazanan</span>
            </div>
            ${
              ended
                ? `<div class="giveaway-winners">Kazanan: ${g.winners.map((w) => escapeHtml(w)).join(", ")}</div>`
                : `<form class="giveaway-join-row" data-join-gw="${escapeHtml(g.id)}">
                     <input type="text" name="nick" placeholder="Takma adın" value="${escapeHtml(defaultName)}" maxlength="24" required />
                     <button type="submit" class="btn btn-sm btn-primary">Katıl</button>
                   </form>`
            }
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-join-gw]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nick = form.nick.value.trim();
        if (!nick) return;
        if (bannedUsers.some((u) => u.toLowerCase() === nick.toLowerCase())) {
          showToast("Yasaklı kullanıcı çekilişe katılamaz.");
          return;
        }
        const g = giveaways.find((item) => item.id === form.dataset.joinGw);
        if (!g) return;
        g.entries = g.entries || [];
        if (g.entries.some((n) => n.toLowerCase() === nick.toLowerCase())) {
          showToast("Bu isimle zaten katıldın.");
          return;
        }
        g.entries.push(nick);
        writeLS(LS.giveaways, giveaways);
        renderGiveaways();
        renderAdminLists();
        showToast("Çekilişe katıldın!");
      });
    });
  }

  function renderAdminLists() {
    const adminToolsList = document.getElementById("adminToolsList");
    if (adminToolsList) {
      adminToolsList.innerHTML = tools.length
        ? tools
            .map(
              (t) => `
                <div class="admin-list-item">
                  <div>
                    <strong>${escapeHtml(t.name)}</strong>
                    <span class="muted"> · ${escapeHtml(t.category)} · ${escapeHtml(t.version)}</span>
                  </div>
                  <button type="button" class="btn btn-danger-ghost" data-admin-del-tool="${escapeHtml(t.id)}">Sil</button>
                </div>
              `
            )
            .join("")
        : `<div class="admin-list-item"><span class="muted">Henüz ürün eklenmedi.</span></div>`;

      adminToolsList.querySelectorAll("[data-admin-del-tool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          tools = tools.filter((t) => t.id !== btn.dataset.adminDelTool);
          writeLS(LS.tools, tools);
          renderAll();
          showToast("Ürün silindi.");
        });
      });
    }

    const adminGiveawaysList = document.getElementById("adminGiveawaysList");
    if (adminGiveawaysList) {
      adminGiveawaysList.innerHTML = giveaways.length
        ? giveaways
            .map((g) => {
              const ended = Array.isArray(g.winners) && g.winners.length > 0;
              return `
                <div class="admin-list-item">
                  <div>
                    <strong>${escapeHtml(g.title)}</strong>
                    <span class="muted"> · ${(g.entries || []).length} katılımcı ${ended ? "· Bitti" : "· Aktif"}</span>
                  </div>
                  <div class="tool-actions">
                    ${!ended ? `<button type="button" class="btn btn-sm btn-primary" data-pick-gw="${escapeHtml(g.id)}">Kazanan Seç</button>` : ""}
                    <button type="button" class="btn btn-danger-ghost" data-del-gw="${escapeHtml(g.id)}">Sil</button>
                  </div>
                </div>
              `;
            })
            .join("")
        : `<div class="admin-list-item"><span class="muted">Henüz çekiliş açılmadı.</span></div>`;

      adminGiveawaysList.querySelectorAll("[data-pick-gw]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const g = giveaways.find((item) => item.id === btn.dataset.pickGw);
          if (!g || !(g.entries || []).length) {
            showToast("Kazanan seçmek için en az 1 katılımcı gerekli.");
            return;
          }
          const pool = [...g.entries];
          const winners = [];
          const pickCount = Math.min(g.winnersCount || 1, pool.length);
          for (let i = 0; i < pickCount; i++) {
            const idx = Math.floor(Math.random() * pool.length);
            winners.push(pool.splice(idx, 1)[0]);
          }
          g.winners = winners;
          writeLS(LS.giveaways, giveaways);
          renderGiveaways();
          renderAdminLists();
          showToast(`Kazanan: ${winners.join(", ")}`);
        });
      });

      adminGiveawaysList.querySelectorAll("[data-del-gw]").forEach((btn) => {
        btn.addEventListener("click", () => {
          giveaways = giveaways.filter((item) => item.id !== btn.dataset.delGw);
          writeLS(LS.giveaways, giveaways);
          renderGiveaways();
          renderAdminLists();
          showToast("Çekiliş silindi.");
        });
      });
    }

    const bannedList = document.getElementById("bannedList");
    if (bannedList) {
      bannedList.innerHTML = bannedUsers.length
        ? bannedUsers
            .map(
              (name) => `
                <div class="admin-list-item">
                  <span><strong>${escapeHtml(name)}</strong></span>
                  <button type="button" class="btn btn-danger-ghost" data-unban="${escapeHtml(name)}">Banı Kaldır</button>
                </div>
              `
            )
            .join("")
        : `<div class="admin-list-item"><span class="muted">Yasaklı kullanıcı yok.</span></div>`;

      bannedList.querySelectorAll("[data-unban]").forEach((btn) => {
        btn.addEventListener("click", () => {
          bannedUsers = bannedUsers.filter((n) => n !== btn.dataset.unban);
          writeLS(LS.bans, bannedUsers);
          renderAdminLists();
          showToast("Yasak kaldırıldı.");
        });
      });
    }
  }

  // Modal helpers
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => {
      if (e.target === bd) closeModal(bd.id);
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-backdrop").forEach((bd) => {
        if (!bd.hidden) closeModal(bd.id);
      });
    }
  });

  function openToolModal(id) {
    const tool = tools.find((t) => t.id === id);
    if (!tool) return;
    const st = statusMeta[tool.status] || statusMeta.online;
    document.getElementById("modalCategory").textContent = tool.category;
    document.getElementById("modalTitle").textContent = tool.name;
    document.getElementById("modalDesc").textContent = tool.description;
    document.getElementById("modalMeta").innerHTML = `
      <div class="meta-box"><span>SÜRÜM</span><strong>${escapeHtml(tool.version)}</strong></div>
      <div class="meta-box"><span>BOYUT</span><strong>${escapeHtml(tool.size)}</strong></div>
      <div class="meta-box"><span>DURUM</span><strong>${st.label}</strong></div>
    `;
    document.getElementById("modalHash").textContent = tool.sha256 || "Doğrulama özeti eklenecek";
    document.getElementById("modalChangelog").innerHTML = (tool.changelog || ["Güncel sürüm."])
      .map((l) => `<li>${escapeHtml(l)}</li>`)
      .join("");

    const dlBtn = document.getElementById("modalDownloadBtn");
    dlBtn.href = tool.downloadUrl || "#";
    dlBtn.onclick = (ev) => {
      if (!tool.downloadUrl || tool.downloadUrl.startsWith("#")) {
        ev.preventDefault();
        showToast("İndirme linki henüz eklenmedi.");
        return;
      }
      downloadsMap[tool.id] = (downloadsMap[tool.id] || 0) + 1;
      writeLS(LS.downloads, downloadsMap);
      renderAdminStats();
      showToast("İndirme başlatıldı.");
    };

    document.getElementById("copyHashBtn").textContent = "Kopyala";
    openModal("toolModal");
  }

  document.getElementById("copyHashBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById("modalHash").textContent);
      document.getElementById("copyHashBtn").textContent = "Kopyalandı";
      showToast("SHA-256 özeti panoya kopyalandı.");
    } catch {
      document.getElementById("copyHashBtn").textContent = "Hata";
    }
  });

  function syncAdminHeader() {
    isAdmin = Boolean(session && (session.role === "kurucu" || session.role === "yonetici"));
    const area = document.getElementById("headerAuthArea");
    if (!area) return;

    if (session) {
      area.innerHTML = `
        ${isAdmin ? `<button type="button" class="btn btn-sm btn-primary" id="headerAdminBtn">Admin Paneli</button>` : ""}
        <div class="user-chip">
          <span>${escapeHtml(session.username)}</span>
          ${roleBadge(session.role)}
        </div>
        <button type="button" class="btn btn-sm btn-ghost" id="headerLogoutBtn">Çıkış</button>
      `;
      if (isAdmin) {
        document.getElementById("headerAdminBtn").addEventListener("click", () => {
          renderAdminLists();
          openModal("adminPanelModal");
        });
      }
      document.getElementById("headerLogoutBtn").addEventListener("click", () => {
        session = null;
        writeLS(LS.session, null);
        closeModal("adminPanelModal");
        renderAll();
        showToast("Oturum kapatıldı.");
      });
    } else {
      area.innerHTML = `
        <button type="button" class="btn btn-sm btn-ghost" id="openLoginBtn">Giriş Yap</button>
        <button type="button" class="btn btn-sm btn-primary" id="openRegisterBtn">Kayıt Ol</button>
      `;
      document.getElementById("openLoginBtn").addEventListener("click", () => openAuth("login"));
      document.getElementById("openRegisterBtn").addEventListener("click", () => openAuth("register"));
    }
  }

  function openAuth(mode) {
    authMode = mode;
    document.getElementById("authError").textContent = "";
    document.querySelectorAll(".auth-tab").forEach((t) => t.classList.toggle("active", t.dataset.authMode === mode));
    document.getElementById("authEmailRow").hidden = mode !== "register";
    document.getElementById("authModalTitle").textContent = mode === "login" ? "Giriş Yap" : "Kayıt Ol";
    document.getElementById("authSubmitBtn").textContent = mode === "login" ? "Giriş Yap" : "Hesap Oluştur";
    openModal("authModal");
  }

  document.querySelectorAll(".auth-tab").forEach((t) => {
    t.addEventListener("click", () => openAuth(t.dataset.authMode));
  });

  document.getElementById("openAdminGateBtn").addEventListener("click", () => {
    if (isAdmin) {
      renderAdminLists();
      openModal("adminPanelModal");
    } else {
      openAuth("login");
    }
  });

  document.getElementById("authForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("authUserInput").value.trim();
    const email = document.getElementById("authEmailInput").value.trim();
    const password = document.getElementById("authPassInput").value;
    const passwordHash = await hashPassword(password);
    const errEl = document.getElementById("authError");

    if (authMode === "login") {
      const found = users.find(
        (u) =>
          (u.username.toLowerCase() === username.toLowerCase() ||
            (u.email && u.email.toLowerCase() === username.toLowerCase())) &&
          u.passwordHash === passwordHash
      );
      if (!found) {
        errEl.textContent = "Kullanıcı adı veya şifre hatalı.";
        return;
      }
      session = { username: found.username, role: found.role };
      writeLS(LS.session, session);
      closeModal("authModal");
      e.target.reset();
      renderAll();
      if (found.role === "kurucu") {
        showToast("Kurucu olarak giriş yapıldı.");
      } else {
        showToast(`Hoş geldin, ${found.username}!`);
      }
    } else {
      if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        errEl.textContent = "Bu kullanıcı adı zaten alınmış.";
        return;
      }
      const newUser = { username, email, passwordHash, role: "uye" };
      users.push(newUser);
      writeLS(LS.users, users);
      session = { username: newUser.username, role: "uye" };
      writeLS(LS.session, session);
      closeModal("authModal");
      e.target.reset();
      renderAll();
      showToast("Hesabın oluşturuldu!");
    }
  });

  document.getElementById("adminLogoutBtn").addEventListener("click", () => {
    session = null;
    writeLS(LS.session, null);
    closeModal("adminPanelModal");
    renderAll();
    showToast("Oturum kapatıldı.");
  });

  // Admin Tabs
  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.adminTab;
      document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".admin-pane").forEach((p) => (p.hidden = p.id !== `pane-${target}`));
    });
  });

  // Broadcast Form
  document.getElementById("bcastForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const type = document.getElementById("bcastType").value;
    const message = document.getElementById("bcastMessage").value.trim();
    if (!message) return;
    broadcast = { type, message };
    writeLS(LS.bcast, broadcast);
    renderBroadcast();
    showToast("Broadcast yayınlandı!");
  });

  document.getElementById("clearBcastBtn").addEventListener("click", () => {
    if (!isAdmin) return;
    broadcast = null;
    writeLS(LS.bcast, null);
    renderBroadcast();
    document.getElementById("bcastMessage").value = "";
    showToast("Duyuru kaldırıldı.");
  });

  // Add Product Form
  document.getElementById("addProductForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const rawTags = document.getElementById("prodTags").value;
    const newTool = {
      id: "oc-" + Date.now(),
      name: document.getElementById("prodName").value.trim(),
      category: document.getElementById("prodCategory").value,
      version: document.getElementById("prodVersion").value.trim(),
      size: document.getElementById("prodSize").value.trim(),
      status: document.getElementById("prodStatus").value,
      platform: "Win 10 / 11",
      updated: "Bugün",
      downloadUrl: document.getElementById("prodUrl").value.trim(),
      description: document.getElementById("prodDesc").value.trim(),
      tags: rawTags ? rawTags.split(",").map((t) => t.trim()).filter(Boolean) : ["Ücretsiz"],
      sha256: "Doğrulama özeti eklenecek",
      changelog: ["Yeni ürün eklendi."]
    };
    tools.unshift(newTool);
    writeLS(LS.tools, tools);
    e.target.reset();
    activeCategory = "Tümü";
    renderAll();
    showToast("Ürün başarıyla eklendi.");
  });

  // Add Giveaway Form (Admin)
  const addGiveawayForm = document.getElementById("addGiveawayForm");
  if (addGiveawayForm) {
    addGiveawayForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!isAdmin) return;
      const newGw = {
        id: "gw-" + Date.now(),
        title: document.getElementById("gwTitle").value.trim(),
        prize: document.getElementById("gwPrize").value.trim(),
        endsAt: document.getElementById("gwEnds").value.trim(),
        winnersCount: Number(document.getElementById("gwWinnersCount").value) || 1,
        entries: [],
        winners: []
      };
      giveaways.unshift(newGw);
      writeLS(LS.giveaways, giveaways);
      e.target.reset();
      renderGiveaways();
      renderAdminLists();
      showToast("Çekiliş başlatıldı!");
    });
  }

  // Ban Form
  document.getElementById("banForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const name = document.getElementById("banInput").value.trim();
    if (!name) return;
    if (!bannedUsers.some((u) => u.toLowerCase() === name.toLowerCase())) {
      bannedUsers.push(name);
      writeLS(LS.bans, bannedUsers);
    }
    e.target.reset();
    renderAdminLists();
    showToast(`${name} yasaklandı.`);
  });

  // Comment submit (checks ban list)
  document.getElementById("commentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const rawAuthor = document.getElementById("commentAuthor").value.trim();
    const author = rawAuthor || "Misafir";

    if (bannedUsers.some((u) => u.toLowerCase() === author.toLowerCase())) {
      commentHint.textContent = "Bu kullanıcı adı yönetici tarafından yasaklandı.";
      showToast("Bu kullanıcı yorum yapamaz.");
      return;
    }

    const text = document.getElementById("commentText").value.trim();
    if (!text) return;

    comments.unshift({
      id: "c-" + Date.now(),
      author,
      role: isAdmin ? "kurucu" : "uye",
      category: commentCategory.value,
      rating: Number(document.getElementById("commentRating").value),
      text,
      date: "Bugün",
      likes: 0
    });
    writeLS(LS.comments, comments);
    e.target.reset();
    commentHint.textContent = "Yorumun duvara eklendi.";
    showToast("Yorumun başarıyla gönderildi.");
    renderComments();
    updateStats();
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderTools();
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderAll() {
    syncAdminHeader();
    syncMaintenanceOverlay();
    renderBroadcast();
    renderCategories();
    renderFilters();
    renderTools();
    renderGiveaways();
    renderStatusTable();
    renderComments();
    renderFaq();
    renderAdminLists();
    renderAdminStats();
    updateStats();
  }

  // Change Password Form (Admin Account)
  const changePasswordForm = document.getElementById("changePasswordForm");
  if (changePasswordForm) {
    changePasswordForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!isAdmin || !session) return;
      const errEl = document.getElementById("changePassError");
      errEl.textContent = "";

      const curPass = document.getElementById("curPassInput").value;
      const newPass = document.getElementById("newPassInput").value;
      const confirmPass = document.getElementById("newPassConfirmInput").value;

      if (newPass.length < 6) {
        errEl.textContent = "Yeni şifre en az 6 karakter olmalı.";
        return;
      }
      if (newPass !== confirmPass) {
        errEl.textContent = "Yeni şifreler birbiriyle eşleşmiyor.";
        return;
      }

      const idx = users.findIndex((u) => u.username.toLowerCase() === session.username.toLowerCase());
      if (idx === -1) {
        errEl.textContent = "Hesap bulunamadı.";
        return;
      }
      const curHash = await hashPassword(curPass);
      if (users[idx].passwordHash !== curHash) {
        errEl.textContent = "Mevcut şifre hatalı.";
        return;
      }

      users[idx].passwordHash = await hashPassword(newPass);
      writeLS(LS.users, users);
      e.target.reset();
      showToast("Şifren başarıyla güncellendi.");
    });
  }

  const maintDiscordBtn = document.getElementById("maintDiscordBtn");
  if (maintDiscordBtn) maintDiscordBtn.href = cfg.discordUrl;

  const maintAdminBtn = document.getElementById("maintAdminBtn");
  if (maintAdminBtn) {
    maintAdminBtn.addEventListener("click", () => {
      document.getElementById("maintenanceOverlay").hidden = true;
      openAuth("login");
    });
  }

  const toggleMaintBtn = document.getElementById("toggleMaintBtn");
  if (toggleMaintBtn) {
    toggleMaintBtn.addEventListener("click", () => {
      if (!isAdmin) return;
      maintenanceMode = !maintenanceMode;
      writeLS(LS.maintenance, maintenanceMode);
      renderAdminStats();
      syncMaintenanceOverlay();
      showToast(maintenanceMode ? "Bakım modu açıldı." : "Bakım modu kapatıldı.");
    });
  }

  // Scroll to top button
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  if (scrollTopBtn) {
    window.addEventListener("scroll", () => {
      scrollTopBtn.hidden = window.scrollY < 420;
    }, { passive: true });
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Export current state as data.js so everyone on all browsers sees it after pushing to GitHub
  const exportDataJsBtn = document.getElementById("exportDataJsBtn");
  if (exportDataJsBtn) {
    exportDataJsBtn.addEventListener("click", () => {
      if (!isAdmin) return;
      const exportedConfig = {
        ...cfg,
        tools,
        defaultComments: comments,
        defaultBroadcast: broadcast,
        defaultBannedUsers: bannedUsers,
        defaultGiveaways: giveaways
      };
      const fileContent = `window.OVERCLOCKED_CONFIG = ${JSON.stringify(exportedConfig, null, 2)};\n`;
      const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "data.js";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("data.js indirildi! GitHub'a yükleyince herkeste görünür.");
    });
  }

  const refreshStatsBtn = document.getElementById("refreshStatsBtn");
  if (refreshStatsBtn) {
    refreshStatsBtn.addEventListener("click", () => {
      trackVisit(false);
      showToast("İstatistikler yenilendi.");
    });
  }

  renderAll();
  trackVisit(true);
})();
