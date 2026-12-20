(() => {
  const cfg = window.OVERCLOCKED_CONFIG;
  if (!cfg) return;

  const statusMeta = {
    online: { label: "Çalışıyor", cls: "dot-online" },
    updating: { label: "Güncelleniyor", cls: "dot-updating" },
    down: { label: "Bakımda", cls: "dot-down" }
  };

  let activeCategory = cfg.categories[0];
  let searchQuery = "";

  const filterBar = document.getElementById("filterBar");
  const toolsGrid = document.getElementById("toolsGrid");
  const statusTableBody = document.getElementById("statusTableBody");
  const faqList = document.getElementById("faqList");
  const searchInput = document.getElementById("searchInput");

  // Discord links
  ["headerDiscordBtn", "heroDiscordBtn", "footerDiscordBtn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = cfg.discordUrl;
  });

  // Telemetry stats
  const onlineCount = cfg.tools.filter((t) => t.status === "online").length;
  document.getElementById("statActiveCount").textContent = `${onlineCount}/${cfg.tools.length}`;
  document.getElementById("statLastCheck").textContent = cfg.lastCheck;

  function renderFilters() {
    filterBar.innerHTML = cfg.categories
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
    const filtered = cfg.tools.filter((tool) => {
      const catOk = activeCategory === "Tümü" || tool.category === activeCategory;
      const qOk =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (!filtered.length) {
      toolsGrid.innerHTML = `<div class="empty-state">Aramanla eşleşen araç bulunamadı.</div>`;
      return;
    }

    toolsGrid.innerHTML = filtered
      .map((tool) => {
        const st = statusMeta[tool.status] || statusMeta.online;
        const tags = tool.tags.map((tag) => `<span class="tag">${tag}</span>`).join("");
        return `
          <article class="tool-card">
            <div class="tool-top">
              <span class="tool-cat">${tool.category}</span>
              <span class="status-badge"><i class="dot ${st.cls}"></i>${st.label}</span>
            </div>
            <h3>${tool.name}</h3>
            <p>${tool.description}</p>
            <div class="tool-tags">${tags}</div>
            <div class="tool-foot">
              <span class="tool-ver">${tool.version} · ${tool.size}</span>
              <button class="btn btn-sm btn-primary" type="button" data-open="${tool.id}">İndir</button>
            </div>
          </article>
        `;
      })
      .join("");

    toolsGrid.querySelectorAll("[data-open]").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.dataset.open));
    });
  }

  function renderStatusTable() {
    statusTableBody.innerHTML = cfg.tools
      .map((tool) => {
        const st = statusMeta[tool.status] || statusMeta.online;
        return `
          <tr>
            <td><strong>${tool.name}</strong></td>
            <td class="mono">${tool.category}</td>
            <td class="mono">${tool.version}</td>
            <td class="mono">${tool.platform}</td>
            <td><span class="status-badge"><i class="dot ${st.cls}"></i>${st.label}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  function renderFaq() {
    faqList.innerHTML = cfg.faqs
      .map(
        (item, idx) => `
          <details class="faq-item" ${idx === 0 ? "open" : ""}>
            <summary class="faq-q">
              <span>${item.q}</span>
              <span class="faq-icon">+</span>
            </summary>
            <div class="faq-a">${item.a}</div>
          </details>
        `
      )
      .join("");
  }

  // Modal logic
  const modal = document.getElementById("toolModal");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalMeta = document.getElementById("modalMeta");
  const modalHash = document.getElementById("modalHash");
  const modalChangelog = document.getElementById("modalChangelog");
  const modalDownloadBtn = document.getElementById("modalDownloadBtn");
  const copyHashBtn = document.getElementById("copyHashBtn");

  function openModal(id) {
    const tool = cfg.tools.find((t) => t.id === id);
    if (!tool) return;
    const st = statusMeta[tool.status] || statusMeta.online;

    modalCategory.textContent = tool.category.toUpperCase();
    modalTitle.textContent = tool.name;
    modalDesc.textContent = tool.description;
    modalMeta.innerHTML = `
      <div class="meta-box"><span>SÜRÜM</span><strong>${tool.version}</strong></div>
      <div class="meta-box"><span>BOYUT</span><strong>${tool.size}</strong></div>
      <div class="meta-box"><span>DURUM</span><strong>${st.label}</strong></div>
    `;
    modalHash.textContent = tool.sha256;
    modalChangelog.innerHTML = tool.changelog.map((line) => `<li>${line}</li>`).join("");
    modalDownloadBtn.href = tool.downloadUrl;
    copyHashBtn.textContent = "Kopyala";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.getElementById("modalClose").addEventListener("click", closeModal);
  document.getElementById("modalCloseSecondary").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  copyHashBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(modalHash.textContent);
      copyHashBtn.textContent = "Kopyalandı";
      setTimeout(() => (copyHashBtn.textContent = "Kopyala"), 1600);
    } catch {
      copyHashBtn.textContent = "Hata";
    }
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderTools();
  });

  renderFilters();
  renderTools();
  renderStatusTable();
  renderFaq();
})();
