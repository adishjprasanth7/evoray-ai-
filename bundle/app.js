/**
 * TripCraft AI (游玩计划AI) — Main Application Controller
 */

import { AnnaBridge } from "./anna-bridge.js";
import { createTranslator } from "./i18n.js";
import {
  DESTINATIONS,
  INSPIRATION_CARDS,
  TRAVEL_STYLES,
  renderDestinationSvg,
} from "./destinations.js";
import {
  BUDGET_CATEGORIES,
  buildItineraryPrompts,
  buildModifyPrompts,
  buildShareHtmlSnapshot,
  calculateBudgetSummary,
  computeTripDays,
  formatShareSummary,
  generatePackingList,
  parseLlmJson,
  validateTripForm,
} from "./trip-logic.js";

const STORAGE_TRIPS_KEY = "tripcraft:saved_trips_v1";
const STORAGE_LANG_KEY = "tripcraft:lang_v1";

const bridge = new AnnaBridge();

const state = {
  lang: "zh-CN",
  activeView: "discover",
  selectedStyles: ["food", "culture"],
  currentTrip: null,
  savedTrips: [],
  editMode: false,
  isGenerating: false,
  isChatting: false,
  chatHistory: [],
};

const t = createTranslator(() => state.lang);
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));

// ---------------------------------------------------------------------------
// Initialization
// ---------------------------------------------------------------------------

async function init() {
  initDefaultDates();
  bindEvents();

  await bridge.connect();

  // Respect host locale if provided and no saved preference exists
  const savedLang = await bridge.storageGet(STORAGE_LANG_KEY);
  if (savedLang === "en" || savedLang === "zh-CN") {
    state.lang = savedLang;
  } else if (bridge.getLocale()?.startsWith("en")) {
    state.lang = "en";
  }

  const saved = await bridge.storageGet(STORAGE_TRIPS_KEY);
  if (Array.isArray(saved)) {
    state.savedTrips = saved;
  }

  bridge.onLocaleChange(({ lang }) => {
    if (lang) {
      setLanguage(lang.startsWith("en") ? "en" : "zh-CN", false);
    }
  });

  bridge.onEntryPayload((payload) => {
    applyEntryPayload(payload);
  });

  if (bridge.getEntryPayload()) {
    applyEntryPayload(bridge.getEntryPayload());
  }

  updateConnectionUi();
  applyTranslations();
  renderAll();
}

function initDefaultDates() {
  const today = new Date();
  const start = new Date(today.getTime() + 7 * 86400000);
  const end = new Date(start.getTime() + 3 * 86400000);
  const fmt = (d) => d.toISOString().slice(0, 10);
  const fStart = $("#f-start");
  const fEnd = $("#f-end");
  if (fStart && !fStart.value) fStart.value = fmt(start);
  if (fEnd && !fEnd.value) fEnd.value = fmt(end);
}

function applyEntryPayload(payload) {
  if (!payload || typeof payload !== "object") return;
  if (payload.destination) $("#f-dest").value = String(payload.destination);
  if (payload.budget) $("#f-budget").value = String(payload.budget);
  if (payload.style && TRAVEL_STYLES.some((s) => s.id === payload.style)) {
    state.selectedStyles = [payload.style];
  }
  if (payload.destination) {
    switchView("planner");
  }
}

// ---------------------------------------------------------------------------
// Navigation & Language
// ---------------------------------------------------------------------------

function switchView(viewName) {
  state.activeView = viewName;
  $$(".view").forEach((el) => el.classList.toggle("is-active", el.id === `view-${viewName}`));
  $$("[data-nav]").forEach((btn) =>
    btn.classList.toggle("is-active", btn.dataset.nav === viewName)
  );
  if (viewName === "itinerary") renderItineraryView();
  if (viewName === "saved") renderSavedTrips();
  if (viewName === "discover") renderRecentTrips();
}

async function setLanguage(lang, persist = true) {
  state.lang = lang;
  document.documentElement.lang = lang;
  if (persist) {
    try {
      await bridge.storageSet(STORAGE_LANG_KEY, lang);
    } catch {
      /* non-fatal */
    }
  }
  applyTranslations();
  renderAll();
}

function applyTranslations() {
  $$("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });

  $("#lang-toggle").textContent = t("langToggle");
  $("#lang-toggle").setAttribute("aria-label", t("langToggleAria"));

  $("#f-dest").placeholder = t("placeholderDestination");
  $("#f-origin").placeholder = t("placeholderOrigin");
  $("#f-accommodation").placeholder = t("placeholderAccommodation");
  $("#f-weather").placeholder = t("placeholderWeatherNote");
  $("#f-interests").placeholder = t("placeholderInterests");
  $("#chat-input").placeholder = t("chatPlaceholder");
  $("#packing-add-input").placeholder = t("packingAddPlaceholder");
  $("#saved-search").placeholder = t("savedSearchPlaceholder");

  updateConnectionUi();
}

function updateConnectionUi() {
  const connected = bridge.isAnnaConnected();
  const dot = $("#conn-dot");
  const text = $("#conn-text");
  dot.classList.toggle("is-online", connected);
  text.textContent = connected ? t("statusAnnaConnected") : t("statusStandalone");

  const showBanner = !connected || !bridge.llmAvailable;
  const banner = $("#llm-banner");
  banner.hidden = !showBanner;
  if (showBanner) {
    $("#llm-banner-title").textContent = t("statusLlmBannerTitle");
    $("#llm-banner-desc").textContent = t("statusLlmBannerDesc");
  }
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function renderAll() {
  renderDestinations();
  renderInspiration();
  renderRecentTrips();
  renderStyleChips();
  renderItineraryView();
  renderSavedTrips();
}

function renderDestinations() {
  const isZh = state.lang === "zh-CN";
  const grid = $("#dest-grid");
  const datalist = $("#dest-datalist");

  datalist.innerHTML = DESTINATIONS.map(
    (d) => `<option value="${esc(isZh ? d.nameZh : d.nameEn)}"></option>`
  ).join("");

  grid.innerHTML = DESTINATIONS.map((d) => {
    const name = isZh ? d.nameZh : d.nameEn;
    const region = isZh ? d.regionZh : d.regionEn;
    const tagline = isZh ? d.taglineZh : d.taglineEn;
    return `
      <article class="dest-card">
        <div class="dest-card__art">${renderDestinationSvg(d)}</div>
        <div class="dest-card__title">
          <h3>${esc(name)}</h3>
          <span class="dest-card__region">${esc(region)}</span>
        </div>
        <p class="dest-card__desc">${esc(tagline)}</p>
        <div class="dest-card__foot">
          <span class="dest-card__meta">${d.suggestedDays}${t("daysUnit")} · ¥${d.estPerPerson} ${t("estBudgetUnit")}</span>
          <button class="btn btn--secondary btn--sm" data-pick-dest="${d.id}" type="button">${t("planThisDest")}</button>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-pick-dest]").forEach((btn) => {
    btn.addEventListener("click", () => prefillDestination(btn.dataset.pickDest));
  });
}

function renderInspiration() {
  const isZh = state.lang === "zh-CN";
  const grid = $("#insp-grid");
  grid.innerHTML = INSPIRATION_CARDS.map((c) => {
    const title = isZh ? c.titleZh : c.titleEn;
    const desc = isZh ? c.descZh : c.descEn;
    return `
      <article class="insp-card">
        <h3>${esc(title)}</h3>
        <p>${esc(desc)}</p>
        <button class="btn btn--ghost btn--sm" data-pick-insp="${c.id}" type="button">${t("planThisDest")}</button>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-pick-insp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = INSPIRATION_CARDS.find((x) => x.id === btn.dataset.pickInsp);
      if (card) {
        prefillDestination(card.destId, card.styles, card.days, card.budget);
      }
    });
  });
}

function prefillDestination(destId, customStyles = null, customDays = null, customBudget = null) {
  const dest = DESTINATIONS.find((d) => d.id === destId);
  if (!dest) return;
  const isZh = state.lang === "zh-CN";
  $("#f-dest").value = isZh ? dest.nameZh : dest.nameEn;

  const days = customDays || dest.suggestedDays;
  const start = new Date($("#f-start").value + "T00:00:00");
  if (!Number.isNaN(start.getTime())) {
    const end = new Date(start.getTime() + (days - 1) * 86400000);
    $("#f-end").value = end.toISOString().slice(0, 10);
  }

  const travelers = Math.max(1, Number($("#f-travelers").value) || 2);
  $("#f-budget").value = String((customBudget || dest.estPerPerson) * travelers);
  $("#f-budget-type").value = "total";
  state.selectedStyles = customStyles ? [...customStyles] : [...dest.defaultStyles];
  renderStyleChips();
  switchView("planner");
}

function renderStyleChips() {
  const container = $("#style-chips");
  container.innerHTML = TRAVEL_STYLES.map((s) => {
    const selected = state.selectedStyles.includes(s.id);
    return `
      <button
        type="button"
        class="style-chip ${selected ? "is-selected" : ""}"
        data-style-id="${s.id}"
        aria-pressed="${selected}"
      >
        <span>${s.icon}</span>
        <span>${esc(t("style_" + s.id))}</span>
      </button>
    `;
  }).join("");

  container.querySelectorAll("[data-style-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.styleId;
      if (state.selectedStyles.includes(id)) {
        state.selectedStyles = state.selectedStyles.filter((x) => x !== id);
      } else {
        state.selectedStyles.push(id);
      }
      renderStyleChips();
    });
  });
}

function renderRecentTrips() {
  const container = $("#recent-list");
  if (!state.savedTrips.length) {
    container.innerHTML = `<p class="muted">${esc(t("recentTripsEmpty"))}</p>`;
    return;
  }
  const recent = state.savedTrips.slice(0, 3);
  container.innerHTML = recent
    .map(
      (trip) => `
      <div class="saved-item">
        <div>
          <div class="saved-item__title">${esc(trip.name || trip.meta.destination)}</div>
          <div class="muted small">${esc(trip.meta.startDate)} ~ ${esc(trip.meta.endDate)} · ${trip.days.length} ${t("daysUnit")}</div>
        </div>
        <button class="btn btn--secondary btn--sm" data-open-recent="${esc(trip.id)}" type="button">${t("openTripBtn")}</button>
      </div>
    `
    )
    .join("");

  container.querySelectorAll("[data-open-recent]").forEach((btn) => {
    btn.addEventListener("click", () => openSavedTrip(btn.dataset.openRecent));
  });
}

// ---------------------------------------------------------------------------
// Planner Form & AI Generation
// ---------------------------------------------------------------------------

function readFormValues() {
  return {
    destination: $("#f-dest").value.trim(),
    origin: $("#f-origin").value.trim(),
    startDate: $("#f-start").value,
    endDate: $("#f-end").value,
    travelers: Number($("#f-travelers").value),
    budget: Number($("#f-budget").value),
    budgetType: $("#f-budget-type").value,
    styles: [...state.selectedStyles],
    pace: $("#f-pace").value,
    transport: $("#f-transport").value,
    accommodation: $("#f-accommodation").value.trim(),
    weatherNote: $("#f-weather").value.trim(),
    interests: $("#f-interests").value.trim(),
  };
}

function clearFormErrors() {
  $$(".field-error").forEach((el) => {
    el.textContent = "";
  });
  $("#planner-api-error").hidden = true;
}

async function handlePlannerSubmit(e) {
  e.preventDefault();
  if (state.isGenerating) return;
  clearFormErrors();

  const form = readFormValues();
  const validation = validateTripForm(form);
  if (!validation.valid) {
    for (const [field, errKey] of Object.entries(validation.errors)) {
      const errEl = $(`#err-${field}`);
      if (errEl) errEl.textContent = t(errKey);
    }
    return;
  }

  state.isGenerating = true;
  $("#generate-btn").disabled = true;
  $("#planner-skeleton").hidden = false;

  try {
    const { systemPrompt, userPrompt } = buildItineraryPrompts(form, state.lang);
    const res = await bridge.llmComplete({ systemPrompt, userPrompt, maxTokens: 6000 });

    if (!res.ok) {
      const errBox = $("#planner-api-error");
      errBox.textContent =
        res.code === "not_implemented" || res.code === "standalone_no_llm"
          ? t("statusLlmUnavailable")
          : `${t("errorGeneric")} ${res.message}`;
      errBox.hidden = false;
      updateConnectionUi();
      return;
    }

    const parsed = parseLlmJson(res.text);
    const targetTotalBudget =
      form.budgetType === "per_person" ? form.budget * form.travelers : form.budget;

    const trip = {
      id: "trip-" + Date.now().toString(36),
      name: `${form.destination} ${validation.days}${state.lang === "zh-CN" ? "日游" : "-Day Trip"}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      meta: {
        ...form,
        days: validation.days,
        targetTotalBudget,
      },
      summary: parsed.summary,
      days: parsed.days,
      budgetBreakdown: parsed.budgetBreakdown,
      packingList: generatePackingList(
        {
          destination: form.destination,
          days: validation.days,
          styles: form.styles,
          weatherNote: form.weatherNote,
        },
        state.lang
      ),
    };

    state.currentTrip = trip;
    state.chatHistory = [];
    state.editMode = false;
    await bridge.setWindowTitle(`${t("appTitle")} - ${trip.name}`);
    switchView("itinerary");
  } catch (err) {
    const errBox = $("#planner-api-error");
    errBox.textContent = `${t("errorGeneric")} ${err?.message || err}`;
    errBox.hidden = false;
  } finally {
    state.isGenerating = false;
    $("#generate-btn").disabled = false;
    $("#planner-skeleton").hidden = true;
  }
}

// ---------------------------------------------------------------------------
// Itinerary, Budget, AI Chat & Packing List
// ---------------------------------------------------------------------------

function renderItineraryView() {
  const trip = state.currentTrip;
  $("#itinerary-empty").hidden = Boolean(trip);
  $("#itinerary-workspace").hidden = !trip;
  if (!trip) return;

  $("#trip-title-display").textContent = trip.name || trip.meta.destination;
  $("#trip-meta-display").textContent = `${trip.meta.startDate} ~ ${trip.meta.endDate} · ${trip.days.length} ${t("daysUnit")} · ${trip.meta.travelers} ${state.lang === "zh-CN" ? "人" : "travelers"}`;
  $("#trip-summary-display").textContent = trip.summary || "";
  $("#edit-toggle-btn").textContent = state.editMode ? t("doneEditBtn") : t("editModeBtn");

  renderDays();
  renderBudget();
  renderChat();
  renderPackingList();
}

function renderDays() {
  const trip = state.currentTrip;
  const container = $("#days-container");
  container.innerHTML = trip.days
    .map((d, idx) => {
      if (state.editMode) {
        return `
          <article class="day-card">
            <div class="day-card__head">
              <span class="day-badge">${t("dayPrefix")}${d.dayNumber}${t("daySuffix")}</span>
              <input class="day-edit-input" data-edit-day="${idx}" data-field="title" value="${esc(d.title)}" aria-label="${t("editDayTitle")}" />
            </div>
            <div class="day-slot">
              <div class="day-slot__label">${t("morningLabel")}</div>
              <textarea class="day-edit-textarea" rows="2" data-edit-day="${idx}" data-field="morning">${esc(d.morning)}</textarea>
            </div>
            <div class="day-slot">
              <div class="day-slot__label">${t("afternoonLabel")}</div>
              <textarea class="day-edit-textarea" rows="2" data-edit-day="${idx}" data-field="afternoon">${esc(d.afternoon)}</textarea>
            </div>
            <div class="day-slot">
              <div class="day-slot__label">${t("eveningLabel")}</div>
              <textarea class="day-edit-textarea" rows="2" data-edit-day="${idx}" data-field="evening">${esc(d.evening)}</textarea>
            </div>
            <div class="day-slot">
              <div class="day-slot__label">${t("tipsLabel")}</div>
              <input class="day-edit-input" data-edit-day="${idx}" data-field="tips" value="${esc(d.tips)}" />
            </div>
          </article>
        `;
      }

      return `
        <article class="day-card">
          <div class="day-card__head">
            <div>
              <span class="day-badge">${t("dayPrefix")}${d.dayNumber}${t("daySuffix")}</span>
              <strong style="margin-left:8px">${esc(d.title)}</strong>
            </div>
            <span class="day-cost-pill">${t("estCostLabel")}: ~¥${d.estimatedExpense}</span>
          </div>
          <div class="day-slot">
            <div class="day-slot__label">${t("morningLabel")}</div>
            <div>${esc(d.morning)}</div>
          </div>
          <div class="day-slot">
            <div class="day-slot__label">${t("afternoonLabel")}</div>
            <div>${esc(d.afternoon)}</div>
          </div>
          <div class="day-slot">
            <div class="day-slot__label">${t("eveningLabel")}</div>
            <div>${esc(d.evening)}</div>
          </div>
          ${
            d.attractions?.length
              ? `<div class="day-tags"><span class="muted small">${t("attractionsLabel")}:</span>${d.attractions
                  .map((a) => `<span class="tag-pill">📍 ${esc(a)}</span>`)
                  .join("")}</div>`
              : ""
          }
          ${
            d.food?.length
              ? `<div class="day-tags"><span class="muted small">${t("foodLabel")}:</span>${d.food
                  .map((f) => `<span class="tag-pill">🍽️ ${esc(f)}</span>`)
                  .join("")}</div>`
              : ""
          }
          <div class="day-meta-box">
            ${d.transport ? `<div><strong>${t("transportLabel")}:</strong> ${esc(d.transport)}</div>` : ""}
            ${d.approxTime ? `<div><strong>${t("durationLabel")}:</strong> ${esc(d.approxTime)}</div>` : ""}
            ${d.tips ? `<div><strong>${t("tipsLabel")}:</strong> ${esc(d.tips)}</div>` : ""}
            ${d.alternative ? `<div><strong>${t("alternativeLabel")}:</strong> ${esc(d.alternative)}</div>` : ""}
          </div>
        </article>
      `;
    })
    .join("");

  if (state.editMode) {
    container.querySelectorAll("[data-edit-day]").forEach((el) => {
      el.addEventListener("input", () => {
        const idx = Number(el.dataset.editDay);
        const field = el.dataset.field;
        if (state.currentTrip?.days[idx]) {
          state.currentTrip.days[idx][field] = el.value;
          state.currentTrip.updatedAt = new Date().toISOString();
        }
      });
    });
  }
}

function renderBudget() {
  const trip = state.currentTrip;
  const summary = calculateBudgetSummary(
    trip.budgetBreakdown,
    trip.meta.targetTotalBudget,
    trip.meta.travelers
  );

  $("#budget-kpis").innerHTML = `
    <div class="kpi-box">
      <div class="kpi-box__label">${t("budgetTotalTarget")}</div>
      <div class="kpi-box__val">¥${summary.targetTotalBudget.toLocaleString()}</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-box__label">${t("budgetTotalEst")}</div>
      <div class="kpi-box__val">¥${summary.estimatedTotal.toLocaleString()}</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-box__label">${t("budgetPerPersonEst")}</div>
      <div class="kpi-box__val">¥${summary.perPerson.toLocaleString()}</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-box__label">${t("budgetRemaining")}</div>
      <div class="kpi-box__val" style="color:${summary.isOverBudget ? "var(--danger)" : "var(--success)"}">
        ${summary.isOverBudget ? `-¥${summary.overAmount.toLocaleString()}` : `¥${summary.remaining.toLocaleString()}`}
      </div>
    </div>
  `;

  const alertEl = $("#budget-alert");
  alertEl.className = `budget-alert ${summary.isOverBudget ? "is-over" : "is-ok"}`;
  alertEl.textContent = summary.isOverBudget
    ? t("budgetOverWarning", { amount: summary.overAmount.toLocaleString() })
    : t("budgetWithinOk", { amount: summary.remaining.toLocaleString() });

  const catLabels = {
    transportation: t("catTransport"),
    accommodation: t("catAccommodation"),
    food: t("catFood"),
    attractions: t("catAttractions"),
    shopping: t("catShopping"),
    other: t("catOther"),
  };

  const maxCat = Math.max(1, ...Object.values(summary.categories));
  $("#budget-bars").innerHTML = BUDGET_CATEGORIES.map((cat) => {
    const val = summary.categories[cat] || 0;
    const pct = Math.round((val / maxCat) * 100);
    return `
      <div class="bar-row">
        <div class="bar-row__top">
          <span>${esc(catLabels[cat])}</span>
          <strong>¥${val.toLocaleString()}</strong>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      </div>
    `;
  }).join("");
}

function renderChat() {
  const chipKeys = ["chatChip1", "chatChip2", "chatChip3", "chatChip4", "chatChip5", "chatChip6", "chatChip7"];
  const chipsEl = $("#chat-chips");
  chipsEl.innerHTML = chipKeys
    .map((k) => `<button type="button" class="chat-chip" data-chat-chip="${esc(t(k))}">${esc(t(k))}</button>`)
    .join("");

  chipsEl.querySelectorAll("[data-chat-chip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("#chat-input").value = btn.dataset.chatChip;
      handleChatSend();
    });
  });

  const histEl = $("#chat-history");
  histEl.innerHTML = state.chatHistory
    .map(
      (m) => `<div class="chat-msg ${m.role === "user" ? "chat-msg--user" : "chat-msg--ai"}">${esc(m.text)}</div>`
    )
    .join("");
  histEl.scrollTop = histEl.scrollHeight;
}

async function handleChatSend() {
  const input = $("#chat-input");
  const instruction = input.value.trim();
  if (!instruction || state.isChatting || !state.currentTrip) return;

  $("#chat-error").hidden = true;
  state.isChatting = true;
  $("#chat-send-btn").disabled = true;
  $("#chat-send-btn").textContent = t("chatSending");

  state.chatHistory.push({ role: "user", text: instruction });
  input.value = "";
  renderChat();

  try {
    const { systemPrompt, userPrompt } = buildModifyPrompts(state.currentTrip, instruction, state.lang);
    const res = await bridge.llmComplete({ systemPrompt, userPrompt, maxTokens: 6000 });
    if (!res.ok) {
      const errBox = $("#chat-error");
      errBox.textContent =
        res.code === "not_implemented" || res.code === "standalone_no_llm"
          ? t("statusLlmUnavailable")
          : `${t("errorGeneric")} ${res.message}`;
      errBox.hidden = false;
      return;
    }
    const updated = parseLlmJson(res.text);
    state.currentTrip.summary = updated.summary || state.currentTrip.summary;
    state.currentTrip.days = updated.days;
    state.currentTrip.budgetBreakdown = updated.budgetBreakdown;
    state.currentTrip.updatedAt = new Date().toISOString();

    state.chatHistory.push({
      role: "assistant",
      text: updated.assistantNote || (state.lang === "zh-CN" ? "已按您的要求更新行程。" : "Itinerary updated."),
    });
    renderItineraryView();
  } catch (err) {
    const errBox = $("#chat-error");
    errBox.textContent = `${t("errorGeneric")} ${err?.message || err}`;
    errBox.hidden = false;
  } finally {
    state.isChatting = false;
    $("#chat-send-btn").disabled = false;
    $("#chat-send-btn").textContent = t("chatSendBtn");
  }
}

function renderPackingList() {
  const trip = state.currentTrip;
  const list = trip.packingList || [];
  const done = list.filter((i) => i.checked).length;
  $("#packing-progress-text").textContent = t("packingProgress", { done, total: list.length });

  const catLabels = {
    docs: t("packingCatDocs"),
    clothes: t("packingCatClothes"),
    electronics: t("packingCatElectronics"),
    toiletries: t("packingCatToiletries"),
    gear: t("packingCatGear"),
  };

  const groups = {};
  for (const item of list) {
    const c = item.category || "gear";
    if (!groups[c]) groups[c] = [];
    groups[c].push(item);
  }

  $("#packing-groups").innerHTML = Object.entries(groups)
    .map(
      ([cat, items]) => `
      <div class="packing-group">
        <div class="packing-group__title">${esc(catLabels[cat] || cat)}</div>
        ${items
          .map(
            (item) => `
            <label class="packing-item ${item.checked ? "is-checked" : ""}">
              <input type="checkbox" data-pack-id="${esc(item.id)}" ${item.checked ? "checked" : ""} />
              <span>${esc(item.label)}</span>
            </label>
          `
          )
          .join("")}
      </div>
    `
    )
    .join("");

  $("#packing-groups").querySelectorAll("[data-pack-id]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const target = state.currentTrip.packingList.find((x) => x.id === cb.dataset.packId);
      if (target) {
        target.checked = cb.checked;
        renderPackingList();
      }
    });
  });
}

// ---------------------------------------------------------------------------
// Saved Trips (Save, Rename, Open, Delete)
// ---------------------------------------------------------------------------

async function persistSavedTrips() {
  await bridge.storageSet(STORAGE_TRIPS_KEY, state.savedTrips);
}

async function handleSaveCurrentTrip() {
  if (!state.currentTrip) return;
  const idx = state.savedTrips.findIndex((x) => x.id === state.currentTrip.id);
  const copy = JSON.parse(JSON.stringify(state.currentTrip));
  copy.updatedAt = new Date().toISOString();
  if (idx >= 0) {
    state.savedTrips[idx] = copy;
  } else {
    state.savedTrips.unshift(copy);
  }
  await persistSavedTrips();
  showToast(t("toastSaved"));
}

function openSavedTrip(id) {
  const found = state.savedTrips.find((x) => x.id === id);
  if (!found) return;
  state.currentTrip = JSON.parse(JSON.stringify(found));
  state.editMode = false;
  state.chatHistory = [];
  switchView("itinerary");
}

async function renameSavedTrip(id) {
  const found = state.savedTrips.find((x) => x.id === id);
  if (!found) return;
  const nextName = window.prompt(t("renamePrompt"), found.name || found.meta.destination);
  if (!nextName || !nextName.trim()) return;
  found.name = nextName.trim();
  found.updatedAt = new Date().toISOString();
  if (state.currentTrip?.id === id) {
    state.currentTrip.name = found.name;
  }
  await persistSavedTrips();
  renderSavedTrips();
  showToast(t("toastRenamed"));
}

async function deleteSavedTrip(id) {
  const found = state.savedTrips.find((x) => x.id === id);
  if (!found) return;
  if (!window.confirm(t("confirmDeleteTrip", { name: found.name || found.meta.destination }))) return;
  state.savedTrips = state.savedTrips.filter((x) => x.id !== id);
  await persistSavedTrips();
  renderSavedTrips();
  renderRecentTrips();
  showToast(t("toastDeleted"));
}

function renderSavedTrips() {
  const container = $("#saved-list");
  const query = ($("#saved-search")?.value || "").trim().toLowerCase();
  const list = state.savedTrips.filter((trip) => {
    if (!query) return true;
    return (
      (trip.name || "").toLowerCase().includes(query) ||
      (trip.meta?.destination || "").toLowerCase().includes(query)
    );
  });

  if (!list.length) {
    container.innerHTML = `
      <div class="empty-card">
        <div class="empty-icon">📂</div>
        <h3>${esc(t("savedEmptyTitle"))}</h3>
        <p class="muted">${esc(t("savedEmptyDesc"))}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = list
    .map(
      (trip) => `
      <div class="saved-item">
        <div>
          <div class="saved-item__title">${esc(trip.name || trip.meta.destination)}</div>
          <div class="muted small">${esc(trip.meta.destination)} · ${esc(trip.meta.startDate)} ~ ${esc(trip.meta.endDate)} · ${trip.days.length} ${t("daysUnit")}</div>
        </div>
        <div class="saved-item__actions">
          <button class="btn btn--primary btn--sm" data-open-trip="${esc(trip.id)}" type="button">${t("openTripBtn")}</button>
          <button class="btn btn--ghost btn--sm" data-rename-trip="${esc(trip.id)}" type="button">${t("renameTripBtn")}</button>
          <button class="btn btn--danger btn--sm" data-delete-trip="${esc(trip.id)}" type="button">${t("deleteTripBtn")}</button>
        </div>
      </div>
    `
    )
    .join("");

  container.querySelectorAll("[data-open-trip]").forEach((b) =>
    b.addEventListener("click", () => openSavedTrip(b.dataset.openTrip))
  );
  container.querySelectorAll("[data-rename-trip]").forEach((b) =>
    b.addEventListener("click", () => renameSavedTrip(b.dataset.renameTrip))
  );
  container.querySelectorAll("[data-delete-trip]").forEach((b) =>
    b.addEventListener("click", () => deleteSavedTrip(b.dataset.deleteTrip))
  );
}

// ---------------------------------------------------------------------------
// Sharing
// ---------------------------------------------------------------------------

function openShareModal() {
  if (!state.currentTrip) return;
  $("#share-preview-text").value = formatShareSummary(state.currentTrip, state.lang);
  $("#share-link-result").hidden = true;
  $("#share-publish-btn").disabled = !bridge.isAnnaConnected();
  $("#share-modal").hidden = false;
}

async function handleShareCopy() {
  const text = $("#share-preview-text").value;
  try {
    await navigator.clipboard.writeText(text);
    showToast(t("toastCopied"));
  } catch {
    $("#share-preview-text").select();
    document.execCommand("copy");
    showToast(t("toastCopied"));
  }
}

async function handleSharePublish() {
  if (!state.currentTrip) return;
  const btn = $("#share-publish-btn");
  const resultBox = $("#share-link-result");
  btn.disabled = true;
  btn.textContent = t("sharePublishing");
  try {
    const html = buildShareHtmlSnapshot(state.currentTrip, state.lang);
    const pub = await bridge.publishPublicHtml({
      html,
      title: state.currentTrip.name || state.currentTrip.meta.destination,
      description: state.currentTrip.summary || "",
    });
    resultBox.innerHTML = `${esc(t("toastSharePublished"))}: <a href="${esc(pub.url)}" target="_blank" rel="noopener">${esc(pub.url)}</a>`;
    resultBox.hidden = false;
    showToast(t("toastSharePublished"));
  } catch (err) {
    resultBox.textContent = `${t("errorGeneric")} ${err?.message || err}`;
    resultBox.hidden = false;
  } finally {
    btn.disabled = !bridge.isAnnaConnected();
    btn.textContent = t("sharePublishBtn");
  }
}

// ---------------------------------------------------------------------------
// Events & Helpers
// ---------------------------------------------------------------------------

function bindEvents() {
  $("#brand-home").addEventListener("click", () => switchView("discover"));
  $("#hero-start-btn").addEventListener("click", () => switchView("planner"));
  $("#hero-saved-btn").addEventListener("click", () => switchView("saved"));
  $("#quick-create-btn").addEventListener("click", () => switchView("planner"));
  $("#empty-go-planner").addEventListener("click", () => switchView("planner"));
  $("#regen-trip-btn").addEventListener("click", () => switchView("planner"));

  $$("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.nav));
  });

  $("#lang-toggle").addEventListener("click", () => {
    setLanguage(state.lang === "zh-CN" ? "en" : "zh-CN");
  });

  $("#planner-form").addEventListener("submit", handlePlannerSubmit);

  $("#save-trip-btn").addEventListener("click", handleSaveCurrentTrip);
  $("#share-trip-btn").addEventListener("click", openShareModal);
  $("#edit-toggle-btn").addEventListener("click", () => {
    state.editMode = !state.editMode;
    renderItineraryView();
  });

  $("#chat-send-btn").addEventListener("click", handleChatSend);
  $("#chat-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleChatSend();
    }
  });

  $("#packing-regen-btn").addEventListener("click", () => {
    if (!state.currentTrip) return;
    state.currentTrip.packingList = generatePackingList(
      {
        destination: state.currentTrip.meta.destination,
        days: state.currentTrip.days.length,
        styles: state.currentTrip.meta.styles,
        weatherNote: state.currentTrip.meta.weatherNote,
      },
      state.lang
    );
    renderPackingList();
  });

  $("#packing-add-btn").addEventListener("click", () => {
    const inp = $("#packing-add-input");
    const label = inp.value.trim();
    if (!label || !state.currentTrip) return;
    state.currentTrip.packingList.push({
      id: "pack-custom-" + Date.now().toString(36),
      category: "gear",
      label,
      checked: false,
    });
    inp.value = "";
    renderPackingList();
  });

  $("#saved-search").addEventListener("input", renderSavedTrips);

  $("#share-close-btn").addEventListener("click", () => {
    $("#share-modal").hidden = true;
  });
  $("#share-copy-btn").addEventListener("click", handleShareCopy);
  $("#share-publish-btn").addEventListener("click", handleSharePublish);
}

let toastTimer = null;
function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2400);
}

// Boot only in browser DOM environment
if (typeof document !== "undefined") {
  init();
}
