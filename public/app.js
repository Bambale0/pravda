(() => {
  "use strict";
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  const html = (s) => String(s ?? "").replace(/[&<>"']/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x]);
  const get = (key) => {
    try {
      return JSON.parse(localStorage.getItem("pravda-demo-" + key) || "[]");
    } catch {
      return [];
    }
  };
  function put(key, val) {
    try {
      localStorage.setItem("pravda-demo-" + key, JSON.stringify(val));
      return true;
    } catch {
      return false;
    }
  }
  ;
  const id = () => crypto.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2);
  const date = () => (new Date()).toLocaleString("ru-RU");
  const form = (f) => Object.fromEntries(new FormData(f).entries());
  function feedback(el, msg, ok = true) {
    if (el) el.innerHTML = `<div class="notice ${ok ? "success" : ""}">${html(msg)}</div>`;
  }
  function empty(t) {
    return `<div class="empty">${t}</div>`;
  }
  function render() {
    const passes = get("passes"), meters = get("meters"), issues = get("issues");
    const list = $("#pass-list");
    const adminPass = $("#admin-pass-list");
    const passMarkup = passes.length ? passes.map((p) => `<div class="pass-item"><span class="tag ${p.status === "Отозван" ? "urgent" : ""}">${html(p.status)}</span><h3>${html(p.plate)}</h3><p>${html(p.type)} · участок № ${html(p.plot)}</p><p>${html(p.date)}${p.comment ? " · " + html(p.comment) : ""}</p>${p.status === "Выдан" ? `<button class="mini-btn danger" type="button" data-cancel="${html(p.id)}">Отозвать</button>` : ""}</div>`).join("") : empty("Пока нет пропусков.");
    if (list) list.innerHTML = passMarkup;
    if (adminPass) adminPass.innerHTML = passMarkup;
    const mi = $("#meter-list");
    if (mi) mi.innerHTML = meters.length ? meters.map((m) => `<div class="list-item"><b>${html(m.value)} · ${html(m.type)}</b><p class="note">Участок № ${html(m.plot)} · ${html(m.created)}</p></div>`).join("") : empty("История пока пуста.");
    const issueMarkup = issues.length ? issues.map((i) => `<div class="pass-item">
      <small>${html(i.created)} · ${html(i.status)}</small>
      <h3>${html(i.type)}</h3>
      <small>${html(i.recipient || 'Правление')} · ${html(i.place)}</small>
      <p>${html(i.message)}</p>
    </div>`).join("") : empty("Здесь появятся сохранённые письма.");
    for (const selector of ["#issue-list", "#admin-issue-list"]) if ($(selector)) $(selector).innerHTML = issueMarkup;
    for (const [k, v] of [["#count-passes", passes.filter((p) => p.status === "Выдан").length], ["#admin-passes", passes.length], ["#admin-meters", meters.length], ["#admin-issues", issues.length]]) if ($(k)) $(k).textContent = v;
  }
  let enlarged = false;
  try {
    enlarged = localStorage.getItem("pravda-font") === "large";
  } catch {
  }
  const font = $("#font-toggle");
  function setFont() {
    document.documentElement.classList.toggle("a11y-on", enlarged);
    font?.setAttribute("aria-pressed", String(enlarged));
  }
  setFont();
  font?.addEventListener("click", () => {
    enlarged = !enlarged;
    try {
      localStorage.setItem("pravda-font", enlarged ? "large" : "normal");
    } catch {
    }
    setFont();
  });
  $("#menu-toggle")?.addEventListener("click", () => {
    const nav = $("#mobile-nav"), open = nav.classList.toggle("open");
    $("#menu-toggle").setAttribute("aria-expanded", String(open));
  });
  const pf = $("#pass-form");
  if (pf) {
    const dateInput = pf.elements.date;
    const n = new Date(), today = n.toLocaleDateString("sv-SE", { timeZone: "Europe/Moscow" });
    dateInput.min = today;
    dateInput.value = today;
    pf.addEventListener("submit", (e) => {
      e.preventDefault();
      const p = form(pf);
      p.plate = p.plate.trim().toUpperCase().replace(/\s+/g, " ");
      if (p.plate.length < 5) {
        feedback($("#pass-status"), "Проверьте госномер автомобиля.", false);
        return;
      }
      const data = get("passes");
      if (!put("passes", [{ ...p, id: id(), status: "Выдан" }, ...data])) {
        feedback($("#pass-status"), "Не удалось сохранить данные в браузере.", false);
        return;
      }
      pf.elements.plate.value = "";
      pf.elements.comment.value = "";
      feedback($("#pass-status"), "Демонстрационный пропуск оформлен.");
      render();
    });
  }
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cancel]");
    if (btn) {
      put("passes", get("passes").map((p) => p.id === btn.dataset.cancel ? { ...p, status: "Отозван" } : p));
      render();
    }
  });
  const mf = $("#meter-form");
  mf?.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = form(mf);
    if (!put("meters", [{ ...p, id: id(), created: date() }, ...get("meters")])) return feedback($("#meter-status"), "Не удалось сохранить данные.", false);
    mf.elements.value.value = "";
    feedback($("#meter-status"), "Показания сохранены в демо-кабинете.");
    render();
  });
  const issue = $("#issue-form");
  if (issue) {
    const {recipient,type} = issue.elements;
    const to = new URLSearchParams(location.search).get("to");
    const options = Array.from(recipient.options);
    recipient.value = options.find(o => o.value === to)?.value || "board";
    const chooseTopic = () => { type.value = recipient.selectedOptions[0].dataset.topic; };
    chooseTopic();
    recipient.addEventListener("change", chooseTopic);
  }
  issue?.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = form(issue);
    p.recipient = issue.elements.recipient.selectedOptions[0].textContent;
    if (!p.place.trim() || p.message.trim().length < 5) return feedback($("#issue-status"), "Укажите место и опишите вопрос.", false);
    if (!put("issues", [{ ...p, id: id(), status: "Сохранено", created: date() }, ...get("issues")])) return feedback($("#issue-status"), "Не удалось сохранить данные.", false);
    issue.elements.message.value = "";
    feedback($("#issue-status"), "Письмо сохранено в этом браузере.");
    render();
  });
  const pay = $("#pay-form");
  pay?.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = form(pay);
    const sum = Number(p.amount);
    if (!Number.isFinite(sum) || sum <= 0) return;
    const s = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" }).format(sum);
    $("#pay-result").className = "";
    $("#pay-result").innerHTML = `<span class="tag urgent">Не для оплаты</span><h2 style="margin:16px 0 8px">${html(s)}</h2><p>${html(p.purpose)} · участок № ${html(p.plot)}</p><div class="hr"></div><p class="note">Образец квитанции. Реальные реквизиты не подключены.</p>`;
  });
  $("#open-gate")?.addEventListener("click", () => {
    const b = $("#open-gate");
    b.disabled = true;
    feedback($("#gate-status"), "Симуляция: команда открытия принята. Физический шлагбаум не управляется.");
    setTimeout(() => {
      b.disabled = false;
      feedback($("#gate-status"), "Симуляция завершена. Шлагбаум не подключён.");
    }, 1600);
  });
  function selectPlot(n) {
    const p = $$("[data-plot]").find((x) => x.dataset.plot === String(n));
    $$("[data-plot]").forEach((x) => x.classList.toggle("selected", x === p));
    feedback($("#map-status"), p ? `Участок № ${n} выбран на условной схеме.` : "Такого участка нет на демонстрационной схеме.", !!p);
  }
  $$("[data-plot]").forEach((p) => p.addEventListener("click", () => selectPlot(p.dataset.plot)));
  $("#plot-find")?.addEventListener("click", () => selectPlot($("#plot-search").value));
  window.addEventListener("pageshow", render);
  window.addEventListener("storage", render);
  render();
})();
