(() => {
  const cfg = window.OVERCLOCKED_CONFIG;
  if (!cfg) return;

  const LS = {
    users: "oc_users_v3",
    session: "oc_session_v3",
    tools: "oc_tools_v2",
    comments: "oc_comments_v2"
  };
  const AUTH_SALT = "oc_salt_2026:";

  async function hashPassword(plain) {
    const data = new TextEncoder().encode(AUTH_SALT + plain);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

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
    localStorage.setItem(key, JSON.stringify(val));
  }

  let users = readLS(LS.users, cfg.defaultUsers);
  let session = readLS(LS.session, null);
  let tools = readLS(LS.tools, cfg.tools);
  let comments = readLS(LS.comments, cfg.defaultComments);

  let activeCategory = "Tümü";
  let searchQuery = "";
  let authMode = "login";

  const categoriesList = ["Tümü", ...cfg.categoryCards.map((c) => c.id)];

  const headerAuthArea = document.getElementById("headerAuthArea");
  const categoryGrid = document.getElementById("categoryGrid");
  const filterBar = document.getElementById("filterBar");
  const toolsGrid = document.getElementById("toolsGrid");
  const statusTableBody = document.getElementById("statusTableBody");
  const wallFeed = document.getElementById("wallFeed");
  const faqList = document.getElementById("faqList");
  const searchInput = document.getElementById("searchInput");
  const inlineAdminBtn = document.getElementById("inlineAdminBtn");
  const wallStatusNote = document.getElementById("wallStatusNote");
  const commentHint = document.getElementById("commentHint");

  // Discord links
  ["heroDiscordBtn", "footerDiscordBtn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = cfg.discordUrl;
  });

  // Populate category selects
  const commentCategory = document.getElementById("commentCategory");
  const prodCategory = document.getElementById("prodCategory");
  commentCategory.innerHTML = `<option value="Genel">Genel</option>` + cfg.categoryCards.map((c) => `<option value="${c.id}">${c.title}</option>`).join("");
  prodCategory.innerHTML = cfg.categoryCards.map((c) => `<option value="${c.id}">${c.title}</option>`).join("");

  function isFounder() {
    return session && (session.role === "kurucu" || session.role === "yonetici");
  }

  function roleBadge(roleKey) {
    const r = cfg.roles[roleKey] || cfg.roles.uye;
    return `<span class="role-badge ${r.cls}">${r.label}</span>`;
  }

  function updateStats() {
    document.getElementById("statActiveCount").textContent = tools.length;
    document.getElementById("statCatCount").textContent = cfg.categoryCards.length;
    document.getElementById("statCommentCount").textContent = comments.length;
  }

  function renderHeaderAuth() {
    if (session) {
      headerAuthArea.innerHTML = `
        ${isFounder() ? `<button type="button" class="btn btn-sm btn-primary" id="openAdminBtn">Kurucu Paneli</button>` : ""}
        <div class="user-chip">
          <span>${escapeHtml(session.username)}</span>
          ${roleBadge(session.role)}
        </div>
        <button type="button" class="btn btn-sm btn-ghost" id="logoutBtn">Çıkış</button>
      `;
      if (isFounder()) {
        document.getElementById("openAdminBtn").addEventListener("click", () => openModal("adminModal"));
      }
      document.getElementById("logoutBtn").addEventListener("click", () => {
        session = null;
        writeLS(LS.session, null);
        renderAll();
      });
      inlineAdminBtn.hidden = !isFounder();
      wallStatusNote.textContent = `${session.username} olarak yorum yapıyorsunuz.`;
      commentHint.textContent = "";
    } else {
      headerAuthArea.innerHTML = `
        <button type="button" class="btn btn-sm btn-ghost" id="openLoginBtn">Giriş Yap</button>
        <button type="button" class="btn btn-sm btn-primary" id="openRegisterBtn">Kayıt Ol</button>
      `;
      document.getElementById("openLoginBtn").addEventListener("click", () => openAuth("login"));
      document.getElementById("openRegisterBtn").addEventListener("click", () => openAuth("register"));
      inlineAdminBtn.hidden = true;
      wallStatusNote.textContent = "Yorum yazmak için giriş yapın.";
    }
  }

  function renderCategories() {
    categoryGrid.innerHTML = cfg.categoryCards
      .map(
        (c) => `
          <button type="button" class="cat-card ${c.vip ? "vip" : ""}" data-jump="${c.id}">
            <span class="cat-badge">${c.badge}</span>
            <h3>${c.title}</h3>
            <p>${c.desc}</p>
            <span class="cat-cta">${c.cta} →</span>
          </button>
        `
      )
      .join("");

    categoryGrid.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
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
          `<button type="button" class="filter-chip ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>`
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
      toolsGrid.innerHTML = `<div class="empty-state">Bu kategoride henüz ürün yok.</div>`;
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
              <div class="tool-actions">
                ${isFounder() ? `<button class="btn btn-danger-ghost" type="button" data-del-tool="${tool.id}">Sil</button>` : ""}
                <button class="btn btn-sm btn-primary" type="button" data-open-tool="${tool.id}">İndir</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    toolsGrid.querySelectorAll("[data-open-tool]").forEach((btn) => {
      btn.addEventListener("click", () => openToolModal(btn.dataset.openTool));
    });
    toolsGrid.querySelectorAll("[data-del-tool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tools = tools.filter((t) => t.id !== btn.dataset.delTool);
        writeLS(LS.tools, tools);
        renderAll();
      });
    });
  }

  function renderStatusTable() {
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
              <button type="button" class="like-btn" data-like="${c.id}">▲ Beğen (${c.likes || 0})</button>
              ${isFounder() ? `<button type="button" class="btn btn-danger-ghost" data-del-comment="${c.id}">Sil</button>` : ""}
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
      });
    });
  }

  function renderFaq() {
    faqList.innerHTML = cfg.faqs
      .map(
        (item, idx) => `
          <details class="faq-item" ${idx === 0 ? "open" : ""}>
            <summary class="faq-q"><span>${item.q}</span><span class="faq-icon">+</span></summary>
            <div class="faq-a">${item.a}</div>
          </details>
        `
      )
      .join("");
  }

  // Modals
  function openModal(id) {
    document.getElementById(id).hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal(id) {
    document.getElementById(id).hidden = true;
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
    document.getElementById("modalChangelog").innerHTML = (tool.changelog || ["Yeni sürüm eklendi."]).map((l) => `<li>${escapeHtml(l)}</li>`).join("");
    document.getElementById("modalDownloadBtn").href = tool.downloadUrl || "#";
    document.getElementById("copyHashBtn").textContent = "Kopyala";
    openModal("toolModal");
  }

  document.getElementById("copyHashBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById("modalHash").textContent);
      document.getElementById("copyHashBtn").textContent = "Kopyalandı";
    } catch {
      document.getElementById("copyHashBtn").textContent = "Hata";
    }
  });

  // Auth modal
  const authTabs = document.querySelectorAll(".auth-tab");
  const authEmailRow = document.getElementById("authEmailRow");
  const authModalTitle = document.getElementById("authModalTitle");
  const authSubmitBtn = document.getElementById("authSubmitBtn");
  const authError = document.getElementById("authError");

  function openAuth(mode) {
    authMode = mode;
    authError.textContent = "";
    authTabs.forEach((t) => t.classList.toggle("active", t.dataset.authMode === mode));
    authEmailRow.hidden = mode !== "register";
    authModalTitle.textContent = mode === "login" ? "Giriş Yap" : "Kayıt Ol";
    authSubmitBtn.textContent = mode === "login" ? "Giriş Yap" : "Hesap Oluştur";
    openModal("authModal");
  }
  authTabs.forEach((t) => t.addEventListener("click", () => openAuth(t.dataset.authMode)));

  document.getElementById("authForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("authUsername").value.trim();
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    const passwordHash = await hashPassword(password);

    if (authMode === "login") {
      const found = users.find((u) => (u.username === username || u.email === username) && u.passwordHash === passwordHash);
      if (!found) {
        authError.textContent = "Kullanıcı adı veya şifre hatalı.";
        return;
      }
      session = { username: found.username, role: found.role };
      writeLS(LS.session, session);
      closeModal("authModal");
      e.target.reset();
      renderAll();
    } else {
      if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        authError.textContent = "Bu kullanıcı adı zaten alınmış.";
        return;
      }
      const newUser = { username, email, passwordHash, role: "uye" };
      users.push(newUser);
      writeLS(LS.users, users);
      session = { username: newUser.username, role: newUser.role };
      writeLS(LS.session, session);
      closeModal("authModal");
      e.target.reset();
      renderAll();
    }
  });

  // Add product (Founder)
  inlineAdminBtn.addEventListener("click", () => openModal("adminModal"));
  document.getElementById("addProductForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isFounder()) return;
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
      sha256: "Yeni eklendi — SHA-256 doğrulama özeti güncellenebilir",
      changelog: ["Kurucu panelinden eklendi."]
    };
    tools.unshift(newTool);
    writeLS(LS.tools, tools);
    e.target.reset();
    closeModal("adminModal");
    activeCategory = newTool.category;
    renderAll();
  });

  // Comment submit
  document.getElementById("commentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!session) {
      commentHint.textContent = "Önce giriş yapmalısınız.";
      openAuth("login");
      return;
    }
    const text = document.getElementById("commentText").value.trim();
    if (!text) return;
    comments.unshift({
      id: "c-" + Date.now(),
      author: session.username,
      role: session.role,
      category: commentCategory.value,
      rating: Number(document.getElementById("commentRating").value),
      text,
      date: "Bugün",
      likes: 0
    });
    writeLS(LS.comments, comments);
    e.target.reset();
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
    renderHeaderAuth();
    renderCategories();
    renderFilters();
    renderTools();
    renderStatusTable();
    renderComments();
    renderFaq();
    updateStats();
  }

  renderAll();
})();
