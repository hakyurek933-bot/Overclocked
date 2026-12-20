(() => {
  const cfg = window.OVERCLOCKED_CONFIG;
  if (!cfg) return;

  const LS = {
    comments: "oc_comments_v3"
  };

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

  // Ürünler her zaman data.js üzerinden gelir (ziyaretçiler değiştiremez)
  const tools = cfg.tools || [];
  let comments = readLS(LS.comments, cfg.defaultComments || []);

  let activeCategory = "Tümü";
  let searchQuery = "";
  let toastTimer = null;

  const categoriesList = ["Tümü", ...cfg.categoryCards.map((c) => c.id)];

  const categoryGrid = document.getElementById("categoryGrid");
  const filterBar = document.getElementById("filterBar");
  const toolsGrid = document.getElementById("toolsGrid");
  const statusTableBody = document.getElementById("statusTableBody");
  const wallFeed = document.getElementById("wallFeed");
  const faqList = document.getElementById("faqList");
  const searchInput = document.getElementById("searchInput");
  const commentCategory = document.getElementById("commentCategory");
  const commentHint = document.getElementById("commentHint");
  const toast = document.getElementById("toast");

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  // Discord links
  ["headerDiscordBtn", "heroDiscordBtn", "footerDiscordBtn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = cfg.discordUrl;
  });

  // Populate comment categories
  commentCategory.innerHTML =
    `<option value="Genel">Genel</option>` +
    cfg.categoryCards.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.title)}</option>`).join("");

  function roleBadge(roleKey) {
    const r = cfg.roles[roleKey] || cfg.roles.uye;
    return `<span class="role-badge ${r.cls}">${r.label}</span>`;
  }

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
      toolsGrid.innerHTML = `<div class="empty-state">Bu kategoride veya aramada eşleşen ürün bulunamadı.</div>`;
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
        showToast("İndirme linki yakında eklenecek (data.js).");
      }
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

  // Comment submit (no login required)
  document.getElementById("commentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const rawAuthor = document.getElementById("commentAuthor").value.trim();
    const author = rawAuthor || "Misafir";
    const text = document.getElementById("commentText").value.trim();
    if (!text) return;

    comments.unshift({
      id: "c-" + Date.now(),
      author,
      role: "uye",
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
