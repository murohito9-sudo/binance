(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const dialog = $("#intelligenceDialog");
  const memoryForm = $("#memoryForm");
  const knowledgeForm = $("#knowledgeForm");
  const researchForm = $("#researchForm");
  const memoryList = $("#memoryList");
  const knowledgeList = $("#knowledgeList");
  const researchResults = $("#researchResults");
  const status = $("#intelligenceStatus");

  async function api(path, options = {}) {
    const method = String(options.method || "GET").toUpperCase();
    const response = await fetch(path, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(method !== "GET" && window.NalarAuth?.csrfToken
          ? { "X-CSRF-Token": window.NalarAuth.csrfToken }
          : {}),
        ...(options.headers || {}),
      },
    });
    let payload = {};
    try { payload = await response.json(); } catch {}
    if (!response.ok) throw new Error(payload.error || "Permintaan gagal (" + response.status + ").");
    return payload;
  }

  function notice(message, error = false) {
    status.textContent = message;
    status.dataset.kind = error ? "error" : "ok";
  }

  function tagsFromInput(value) {
    return String(value || "").split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 8);
  }

  function addRecord(container, item, kind) {
    const card = document.createElement("article");
    card.className = "intel-record";
    const heading = document.createElement("div");
    heading.className = "intel-record-heading";
    const title = document.createElement("strong");
    title.textContent = item.title || "Tanpa judul";
    const type = document.createElement("span");
    type.className = "intel-record-kind";
    type.textContent = kind === "memory" ? item.kind : "Sumber";
    heading.append(title, type);
    const body = document.createElement("p");
    body.textContent = item.content || "";
    card.append(heading, body);
    if (item.source_url) {
      const link = document.createElement("a");
      link.href = item.source_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Buka sumber";
      card.append(link);
    }
    const actions = document.createElement("div");
    actions.className = "intel-record-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "text-button";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => {
      if (kind === "memory") {
        $("#memoryId").value = item.id;
        $("#memoryKind").value = item.kind;
        $("#memoryTitle").value = item.title;
        $("#memoryContent").value = item.content;
        $("#memoryTags").value = Array.isArray(item.tags) ? item.tags.join(", ") : "";
        $("#memoryImportance").value = String(item.importance || 3);
        $("#saveMemory").textContent = "Perbarui memori";
        $("#cancelMemoryEdit").hidden = false;
        $("#memoryTitle").focus();
      } else {
        $("#knowledgeId").value = item.id;
        $("#knowledgeTitle").value = item.title;
        $("#knowledgeContent").value = item.content;
        $("#knowledgeUrl").value = item.source_url || "";
        $("#knowledgeTags").value = Array.isArray(item.tags) ? item.tags.join(", ") : "";
        $("#saveKnowledge").textContent = "Perbarui sumber";
        $("#cancelKnowledgeEdit").hidden = false;
        $("#knowledgeTitle").focus();
      }
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "text-button danger-text";
    remove.textContent = "Hapus";
    remove.addEventListener("click", async () => {
      if (!window.confirm("Hapus item ini dari penyimpanan Nalar?")) return;
      try {
        await api("/api/" + (kind === "memory" ? "memories/" : "knowledge/") + encodeURIComponent(item.id), { method: "DELETE" });
        await loadAll();
        notice("Item dihapus.");
      } catch (error) { notice(error.message, true); }
    });
    actions.append(edit, remove);
    card.append(actions);
    container.append(card);
  }

  function renderList(container, items, kind) {
    container.replaceChildren();
    if (!items?.length) {
      const empty = document.createElement("p");
      empty.className = "intel-empty";
      empty.textContent = kind === "memory" ? "Belum ada memori tersimpan." : "Belum ada sumber pengetahuan.";
      container.append(empty);
      return;
    }
    items.forEach((item) => addRecord(container, item, kind));
  }

  async function loadAll() {
    try {
      const [memoryData, knowledgeData, intelligenceData] = await Promise.all([
        api("/api/memories"),
        api("/api/knowledge"),
        api("/api/intelligence/status"),
      ]);
      renderList(memoryList, memoryData.memories, "memory");
      renderList(knowledgeList, knowledgeData.knowledge, "knowledge");
      const webStatus = intelligenceData.webResearch?.configured
        ? "Riset web aktif (Tavily terkonfigurasi)."
        : "Riset web belum dikonfigurasi; memori dan basis pengetahuan lokal tetap tersedia.";
      notice(
        "Reasoning Core aktif · " +
        (intelligenceData.memory?.records || 0) + " memori · " +
        (intelligenceData.knowledge?.records || 0) + " sumber · " + webStatus
      );
    } catch (error) { notice(error.message, true); }
  }

  memoryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = $("#memoryId").value;
    const payload = {
      kind: $("#memoryKind").value,
      title: $("#memoryTitle").value,
      content: $("#memoryContent").value,
      tags: tagsFromInput($("#memoryTags").value),
      importance: Number($("#memoryImportance").value),
    };
    try {
      await api(id ? "/api/memories/" + encodeURIComponent(id) : "/api/memories", {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      memoryForm.reset();
      $("#memoryId").value = "";
      $("#saveMemory").textContent = "Simpan memori";
      $("#cancelMemoryEdit").hidden = true;
      await loadAll();
      notice(id ? "Memori diperbarui." : "Memori disimpan.");
    } catch (error) { notice(error.message, true); }
  });

  $("#cancelMemoryEdit").addEventListener("click", () => {
    memoryForm.reset();
    $("#memoryId").value = "";
    $("#saveMemory").textContent = "Simpan memori";
    $("#cancelMemoryEdit").hidden = true;
  });

  knowledgeForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = $("#knowledgeId").value;
    const payload = {
      title: $("#knowledgeTitle").value,
      content: $("#knowledgeContent").value,
      sourceUrl: $("#knowledgeUrl").value,
      tags: tagsFromInput($("#knowledgeTags").value),
    };
    try {
      await api(id ? "/api/knowledge/" + encodeURIComponent(id) : "/api/knowledge", {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      knowledgeForm.reset();
      $("#knowledgeId").value = "";
      $("#saveKnowledge").textContent = "Simpan sumber";
      $("#cancelKnowledgeEdit").hidden = true;
      await loadAll();
      notice(id ? "Sumber diperbarui." : "Sumber ditambahkan.");
    } catch (error) { notice(error.message, true); }
  });

  $("#cancelKnowledgeEdit").addEventListener("click", () => {
    knowledgeForm.reset();
    $("#knowledgeId").value = "";
    $("#saveKnowledge").textContent = "Simpan sumber";
    $("#cancelKnowledgeEdit").hidden = true;
  });

  researchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    researchResults.replaceChildren();
    try {
      const result = await api("/api/research/search", {
        method: "POST",
        body: JSON.stringify({ query: $("#researchQuery").value }),
      });
      if (!result.results?.length) {
        notice("Tidak ditemukan hasil yang dapat ditampilkan.");
        return;
      }
      for (const item of result.results) {
        const link = document.createElement("a");
        link.href = item.sourceUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = item.title;
        const snippet = document.createElement("p");
        snippet.textContent = item.content;
        const wrap = document.createElement("article");
        wrap.className = "intel-record";
        wrap.append(link, snippet);
        researchResults.append(wrap);
      }
      notice(result.results.length + " sumber ditemukan. Periksa sumbernya sebelum mengandalkannya.");
    } catch (error) { notice(error.message, true); }
  });

  $("#openIntelligence").addEventListener("click", async () => {
    dialog.showModal();
    await loadAll();
  });
  $("#closeIntelligence").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
