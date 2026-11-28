/**
 * TripCraft AI — Core Pure Logic
 * Form validation, LLM prompt construction, JSON parsing, Budget calculation,
 * Smart Packing List generation, and Share formatting.
 */

export const BUDGET_CATEGORIES = [
  "transportation",
  "accommodation",
  "food",
  "attractions",
  "shopping",
  "other",
];

/**
 * Compute inclusive trip days between startDate and endDate (YYYY-MM-DD).
 */
export function computeTripDays(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const s = new Date(startDate + "T00:00:00");
  const e = new Date(endDate + "T00:00:00");
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return diff;
}

/**
 * Validate trip planner form inputs.
 * Returns { valid: boolean, errors: Record<string, string>, days: number }
 */
export function validateTripForm(input) {
  const errors = {};
  const destination = String(input.destination || "").trim();
  if (!destination) {
    errors.destination = "errDestinationRequired";
  }

  if (!input.startDate) {
    errors.startDate = "errStartDateRequired";
  }
  if (!input.endDate) {
    errors.endDate = "errEndDateRequired";
  }

  let days = 0;
  if (input.startDate && input.endDate) {
    days = computeTripDays(input.startDate, input.endDate);
    if (days <= 0) {
      errors.endDate = "errDateOrder";
    } else if (days > 21) {
      errors.endDate = "errDateRangeMax";
    }
  }

  const travelers = Number(input.travelers);
  if (!Number.isInteger(travelers) || travelers < 1 || travelers > 30) {
    errors.travelers = "errTravelersInvalid";
  }

  const budget = Number(input.budget);
  if (!Number.isFinite(budget) || budget < 100) {
    errors.budget = "errBudgetInvalid";
  }

  const styles = Array.isArray(input.styles) ? input.styles : [];
  if (styles.length === 0) {
    errors.styles = "errStyleRequired";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    days: Math.max(0, days),
  };
}

/**
 * Build system & user prompts for generating a structured JSON itinerary.
 */
export function buildItineraryPrompts(form, lang = "zh-CN") {
  const days = computeTripDays(form.startDate, form.endDate) || 3;
  const targetTotalBudget =
    form.budgetType === "per_person"
      ? Number(form.budget) * Number(form.travelers)
      : Number(form.budget);

  const isZh = lang === "zh-CN";
  const systemPrompt = isZh
    ? `你是「游玩计划AI (TripCraft AI)」的专业中文旅行规划师。请严格输出合法的 JSON（不要输出 markdown 代码块外的多余文字），字段名必须使用英文 schema，内容使用简体中文。
规划原则：
1. 地理动线合理：同一天的景点尽量位于同一片区或沿地铁/交通线串联，避免跨城折返或不可能完成的时间表。
2. 预算真实克制：结合用户总预算 ¥${targetTotalBudget}（${form.travelers}人，共${days}天）给出分项预估，并明确标示均为预估费用。
3. 必须包含每天的：dayNumber, title, morning, afternoon, evening, attractions[], food[], estimatedExpense, transport, approxTime, tips, alternative。
4. 必须包含 budgetBreakdown：{ transportation, accommodation, food, attractions, shopping, other }（单位：人民币数字，代表全部同行人的总预估花费）。`
    : `You are TripCraft AI, an expert travel planner. Output ONLY valid JSON matching the exact schema below, with all descriptive values written in English.
Rules:
1. Keep daily geography sensible—cluster nearby attractions along logical transit routes and avoid impossible schedules.
2. Respect the target total budget of ¥${targetTotalBudget} RMB for ${form.travelers} traveler(s) over ${days} days.
3. Every day must include: dayNumber, title, morning, afternoon, evening, attractions[], food[], estimatedExpense, transport, approxTime, tips, alternative.
4. Include budgetBreakdown: { transportation, accommodation, food, attractions, shopping, other } as numeric RMB totals for all travelers.`;

  const userPrompt = JSON.stringify(
    {
      task: "generate_itinerary",
      output_language: isZh ? "Simplified Chinese (zh-CN)" : "English",
      trip_request: {
        destination: form.destination,
        origin: form.origin || null,
        startDate: form.startDate,
        endDate: form.endDate,
        days,
        travelers: Number(form.travelers),
        targetTotalBudgetRmb: targetTotalBudget,
        budgetType: form.budgetType,
        styles: form.styles,
        interests: form.interests || "",
        pace: form.pace,
        transportPreference: form.transport,
        accommodationPreference: form.accommodation || "",
      },
      required_json_schema: {
        summary: "string (2-sentence trip overview)",
        days: [
          {
            dayNumber: 1,
            title: "string",
            morning: "string",
            afternoon: "string",
            evening: "string",
            attractions: ["string"],
            food: ["string"],
            estimatedExpense: 450,
            transport: "string",
            approxTime: "string (e.g. 09:00 - 20:30)",
            tips: "string",
            alternative: "string (rainy-day or low-energy backup)",
          },
        ],
        budgetBreakdown: {
          transportation: 0,
          accommodation: 0,
          food: 0,
          attractions: 0,
          shopping: 0,
          other: 0,
        },
      },
    },
    null,
    2
  );

  return { systemPrompt, userPrompt };
}

/**
 * Build prompts for modifying an existing itinerary via natural language chat.
 */
export function buildModifyPrompts(trip, instruction, lang = "zh-CN") {
  const isZh = lang === "zh-CN";
  const systemPrompt = isZh
    ? `你是「游玩计划AI (TripCraft AI)」的行程修改助手。用户会提出自然语言修改要求，请只修改需要调整的部分，尽量完整保留其余天数的行程结构与内容。必须输出与原行程完全一致的合法 JSON schema（summary, days[], budgetBreakdown），并附带一个简短的 assistantNote 字段说明本次修改了什么。`
    : `You are TripCraft AI's itinerary editor. Apply the user's requested change while preserving all unmodified days and details. Output valid JSON with the exact same schema (summary, days[], budgetBreakdown) plus a short "assistantNote" string summarizing what changed.`;

  const userPrompt = JSON.stringify(
    {
      instruction,
      output_language: isZh ? "Simplified Chinese (zh-CN)" : "English",
      current_trip: {
        destination: trip.meta.destination,
        travelers: trip.meta.travelers,
        targetTotalBudgetRmb: trip.meta.targetTotalBudget,
        summary: trip.summary,
        days: trip.days,
        budgetBreakdown: trip.budgetBreakdown,
      },
    },
    null,
    2
  );

  return { systemPrompt, userPrompt };
}

/**
 * Extract and parse JSON from an LLM response (handles ```json fences).
 */
export function parseLlmJson(rawText) {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty LLM response");
  }
  let cleaned = rawText.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  } else {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }
  }
  const parsed = JSON.parse(cleaned);
  if (!parsed || !Array.isArray(parsed.days) || parsed.days.length === 0) {
    throw new Error("Invalid itinerary JSON: missing days array");
  }
  return normalizeItineraryPayload(parsed);
}

/**
 * Normalize parsed itinerary payload so every field has safe types.
 */
export function normalizeItineraryPayload(raw) {
  const days = raw.days.map((d, idx) => ({
    dayNumber: Number(d.dayNumber) || idx + 1,
    title: String(d.title || `Day ${idx + 1}`),
    morning: String(d.morning || ""),
    afternoon: String(d.afternoon || ""),
    evening: String(d.evening || ""),
    attractions: Array.isArray(d.attractions) ? d.attractions.map(String) : [],
    food: Array.isArray(d.food) ? d.food.map(String) : [],
    estimatedExpense: Math.max(0, Number(d.estimatedExpense) || 0),
    transport: String(d.transport || ""),
    approxTime: String(d.approxTime || ""),
    tips: String(d.tips || ""),
    alternative: String(d.alternative || ""),
  }));

  const bb = raw.budgetBreakdown || {};
  const budgetBreakdown = {};
  for (const cat of BUDGET_CATEGORIES) {
    budgetBreakdown[cat] = Math.max(0, Math.round(Number(bb[cat]) || 0));
  }

  return {
    summary: String(raw.summary || ""),
    assistantNote: raw.assistantNote ? String(raw.assistantNote) : "",
    days,
    budgetBreakdown,
  };
}

/**
 * Compute budget summary metrics from a trip's budgetBreakdown and meta.
 */
export function calculateBudgetSummary(budgetBreakdown, targetTotalBudget, travelers = 1) {
  const safeTravelers = Math.max(1, Number(travelers) || 1);
  const safeTarget = Math.max(0, Number(targetTotalBudget) || 0);

  let estimatedTotal = 0;
  const categories = {};
  for (const cat of BUDGET_CATEGORIES) {
    const val = Math.max(0, Number(budgetBreakdown?.[cat]) || 0);
    categories[cat] = val;
    estimatedTotal += val;
  }

  const perPerson = Math.round(estimatedTotal / safeTravelers);
  const remaining = safeTarget - estimatedTotal;
  const isOverBudget = remaining < 0;
  const overAmount = isOverBudget ? Math.abs(remaining) : 0;

  return {
    targetTotalBudget: safeTarget,
    estimatedTotal,
    perPerson,
    remaining,
    isOverBudget,
    overAmount,
    categories,
  };
}

/**
 * Generate a smart packing list based on destination, duration, travel styles,
 * and optional user-provided weather notes (never claiming live weather).
 */
export function generatePackingList({ destination = "", days = 3, styles = [], weatherNote = "" }, lang = "zh-CN") {
  const isZh = lang === "zh-CN";
  const noteLower = String(weatherNote || "").toLowerCase();
  const destLower = String(destination || "").toLowerCase();

  const hasRain = /雨|rain|wet|伞|潮/i.test(noteLower);
  const hasCold = /冷|雪|寒|cold|snow|freeze|0°|5°|羽绒/i.test(noteLower) || /北京|beijing/.test(destLower);
  const hasHighUv = /晒|热|uv|sun|hot|云南|yunnan|高原|大理|丽江/.test(noteLower + " " + destLower);

  const items = [];
  let seq = 1;
  const add = (category, zh, en) => {
    items.push({
      id: `pack-${seq++}`,
      category,
      label: isZh ? zh : en,
      checked: false,
    });
  };

  // Documents & Money
  add("docs", "身份证 / 护照原件", "National ID / Passport");
  add("docs", "手机支付（微信/支付宝）与少量现金", "Mobile Pay (WeChat/Alipay) & small cash");
  add("docs", "交通卡 / 高铁电子票信息", "Transit card / High-speed rail booking info");

  // Clothing
  const topsCount = Math.min(7, Math.max(2, days));
  add("clothes", `换洗衣物（建议 ${topsCount} 套）`, `Change of clothes (${topsCount} sets)`);
  add("clothes", "舒适防滑步行鞋", "Comfortable walking shoes");
  if (hasCold) {
    add("clothes", "保暖外套 / 防风羽绒服", "Warm windproof jacket / coat");
  } else {
    add("clothes", "轻薄外搭（应对室内冷气或早晚温差）", "Light layer for AC or evening breeze");
  }
  if (hasRain) {
    add("clothes", "折叠晴雨伞 / 轻便雨衣", "Compact umbrella / light raincoat");
  }

  // Electronics
  add("electronics", "充电宝（≤20000mAh，符合民航规定）", "Power bank (≤20,000mAh, flight-safe)");
  add("electronics", "充电线与快充插头", "Charging cables & fast wall adapter");
  if (styles.includes("photography")) {
    add("electronics", "相机 / 备用电池 / 存储卡 / 三脚架", "Camera, spare batteries, SD cards & tripod");
  }

  // Toiletries & Health
  add("toiletries", "个人洗漱护肤品（分装 ≤100ml）", "Travel-size toiletries (≤100ml)");
  add("toiletries", "常用肠胃药、创可贴与晕车药", "Basic first-aid, stomach & motion-sickness meds");
  if (hasHighUv) {
    add("toiletries", "高倍防晒霜、墨镜与润唇膏", "High-SPF sunscreen, sunglasses & lip balm");
  }

  // Gear by style
  if (styles.includes("family")) {
    add("gear", "儿童湿巾、便携水杯与小零食", "Kids wet wipes, water bottle & snacks");
  }
  if (styles.includes("adventure") || styles.includes("nature")) {
    add("gear", "轻量双肩包与保温水壶", "Lightweight daypack & insulated bottle");
  }
  if (styles.includes("food")) {
    add("gear", "便携纸巾与健胃消食片", "Pocket tissues & digestive tablets");
  }
  if (!hasRain) {
    add("gear", "晴雨两用折叠伞（出行备用）", "Compact travel umbrella (backup)");
  }

  return items;
}

/**
 * Format a clean plain-text / Markdown trip summary for clipboard sharing.
 */
export function formatShareSummary(trip, lang = "zh-CN") {
  const isZh = lang === "zh-CN";
  const budget = calculateBudgetSummary(
    trip.budgetBreakdown,
    trip.meta.targetTotalBudget,
    trip.meta.travelers
  );

  const lines = [];
  if (isZh) {
    lines.push(`✈️ 【Evoray AI · 游玩计划】${trip.name || trip.meta.destination}`);
    lines.push(`📍 目的地：${trip.meta.destination}`);
    lines.push(`📅 日期：${trip.meta.startDate} 至 ${trip.meta.endDate}（共 ${trip.days.length} 天，${trip.meta.travelers} 人）`);
    lines.push(`🎨 风格：${(trip.meta.styles || []).join(" / ")}`);
    lines.push(`💰 预算与预估：目标 ¥${budget.targetTotalBudget} ｜ 预估总计 ¥${budget.estimatedTotal}（人均约 ¥${budget.perPerson}，非实时核价）`);
    if (trip.summary) lines.push(`\n📝 概览：${trip.summary}`);
    lines.push("");
    for (const d of trip.days) {
      lines.push(`Day ${d.dayNumber} · ${d.title}（预估 ¥${d.estimatedExpense}）`);
      if (d.morning) lines.push(`  上午：${d.morning}`);
      if (d.afternoon) lines.push(`  下午：${d.afternoon}`);
      if (d.evening) lines.push(`  晚上：${d.evening}`);
    }
    lines.push("\n—— 由 Anna AI OS「Evoray AI · 游玩计划AI」生成 ——");
  } else {
    lines.push(`✈️ [Evoray AI] ${trip.name || trip.meta.destination}`);
    lines.push(`📍 Destination: ${trip.meta.destination}`);
    lines.push(`📅 Dates: ${trip.meta.startDate} to ${trip.meta.endDate} (${trip.days.length} days, ${trip.meta.travelers} traveler(s))`);
    lines.push(`🎨 Styles: ${(trip.meta.styles || []).join(", ")}`);
    lines.push(`💰 Budget (Est.): Target ¥${budget.targetTotalBudget} | Est. Total ¥${budget.estimatedTotal} (~¥${budget.perPerson}/person)`);
    if (trip.summary) lines.push(`\n📝 Overview: ${trip.summary}`);
    lines.push("");
    for (const d of trip.days) {
      lines.push(`Day ${d.dayNumber} · ${d.title} (Est. ¥${d.estimatedExpense})`);
      if (d.morning) lines.push(`  Morning: ${d.morning}`);
      if (d.afternoon) lines.push(`  Afternoon: ${d.afternoon}`);
      if (d.evening) lines.push(`  Evening: ${d.evening}`);
    }
    lines.push("\n—— Planned with Evoray AI on Anna AI OS ——");
  }

  return lines.join("\n");
}

/**
 * Generate a self-contained static HTML page for `anna.share.publish`.
 */
export function buildShareHtmlSnapshot(trip, lang = "zh-CN") {
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const budget = calculateBudgetSummary(
    trip.budgetBreakdown,
    trip.meta.targetTotalBudget,
    trip.meta.travelers
  );
  const isZh = lang === "zh-CN";
  const title = esc(trip.name || `${trip.meta.destination} ${trip.days.length}${isZh ? "日游" : "-Day Trip"}`);

  const daysHtml = trip.days
    .map(
      (d) => `
      <section class="day">
        <h3>Day ${d.dayNumber} · ${esc(d.title)} <span class="cost">~¥${d.estimatedExpense}</span></h3>
        <p><strong>${isZh ? "上午" : "Morning"}:</strong> ${esc(d.morning)}</p>
        <p><strong>${isZh ? "下午" : "Afternoon"}:</strong> ${esc(d.afternoon)}</p>
        <p><strong>${isZh ? "晚上" : "Evening"}:</strong> ${esc(d.evening)}</p>
        ${d.tips ? `<p class="tips">💡 ${esc(d.tips)}</p>` : ""}
      </section>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${isZh ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
  body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:#f8fafc;color:#0f172a;line-height:1.6}
  .wrap{max-width:760px;margin:0 auto;padding:32px 20px}
  .hero{background:linear-gradient(135deg,#0ea5e9,#14b8a6);color:#fff;padding:28px;border-radius:18px;margin-bottom:24px}
  .hero h1{margin:0 0 8px;font-size:26px}
  .meta{opacity:.95;font-size:14px}
  .day{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:18px 20px;margin-bottom:14px}
  .day h3{margin:0 0 10px;font-size:17px;display:flex;justify-content:space-between;align-items:center}
  .cost{font-size:13px;color:#0284c7;background:#e0f2fe;padding:2px 10px;border-radius:999px}
  .tips{color:#475569;font-size:13px;background:#f1f5f9;padding:8px 12px;border-radius:8px}
  .foot{text-align:center;color:#64748b;font-size:12px;margin-top:28px}
</style>
</head>
<body>
  <main class="wrap">
    <header class="hero">
      <h1>${title}</h1>
      <div class="meta">${esc(trip.meta.startDate)} ~ ${esc(trip.meta.endDate)} · ${trip.days.length} ${isZh ? "天" : "days"} · ${trip.meta.travelers} ${isZh ? "人" : "travelers"} · ${isZh ? "预估总花费" : "Est. Total"} ¥${budget.estimatedTotal}</div>
      ${trip.summary ? `<p style="margin:12px 0 0;font-size:14px">${esc(trip.summary)}</p>` : ""}
    </header>
    ${daysHtml}
    <footer class="foot">${isZh ? "费用为 AI 预估（非实时核价）· 由 Evoray AI 游玩计划AI 生成" : "AI-estimated prices only · Generated by Evoray AI"}</footer>
  </main>
</body>
</html>`;
}
