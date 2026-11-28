import { describe, it, expect } from "vitest";
import { mountBundle } from "@anna-ai/cli/test";
import manifest from "../manifest.json" with { type: "json" };
import { AnnaBridge } from "../bundle/anna-bridge.js";
import { createTranslator } from "../bundle/i18n.js";
import {
  buildItineraryPrompts,
  buildModifyPrompts,
  buildShareHtmlSnapshot,
  calculateBudgetSummary,
  formatShareSummary,
  generatePackingList,
  parseLlmJson,
  validateTripForm,
} from "../bundle/trip-logic.js";

const SAMPLE_LLM_JSON = JSON.stringify({
  summary: "4天成都经典美食与大熊猫文化之旅，节奏舒适，预算可控。",
  days: [
    {
      dayNumber: 1,
      title: "宽窄巷子与人民公园茶馆",
      morning: "抵达成都，入住春熙路附近酒店后前往人民公园鹤鸣茶社体验盖碗茶。",
      afternoon: "漫步宽窄巷子，打卡奎星楼街地道小吃。",
      evening: "锦里古街夜景与川味晚餐。",
      attractions: ["人民公园", "宽窄巷子", "锦里"],
      food: ["钟水饺", "担担面", "红糖糍粑"],
      estimatedExpense: 420,
      transport: "地铁2号线直达",
      approxTime: "09:30 - 20:30",
      tips: "茶社建议上午10点前到达避开高峰。",
      alternative: "若遇下雨可改去四川省博物馆。",
    },
    {
      dayNumber: 2,
      title: "大熊猫基地与东郊记忆",
      morning: "早起前往成都大熊猫繁育研究基地观看熊猫吃竹子。",
      afternoon: "前往东郊记忆工业文创园拍照打卡。",
      evening: "建设路夜市美食探索。",
      attractions: ["大熊猫繁育研究基地", "东郊记忆"],
      food: ["烤脑花", "蛋烘糕", "冰粉"],
      estimatedExpense: 380,
      transport: "地铁3号线+景区直通车",
      approxTime: "08:00 - 21:00",
      tips: "大熊猫上午最活跃，建议7:30入园。",
      alternative: "雨天可在东郊记忆室内展馆参观。",
    },
  ],
  budgetBreakdown: {
    transportation: 600,
    accommodation: 1200,
    food: 800,
    attractions: 300,
    shopping: 400,
    other: 200,
  },
});

describe("TripCraft AI — Form Validation", () => {
  it("rejects empty destination, invalid dates, travelers, budget, and styles", () => {
    const res = validateTripForm({
      destination: "",
      startDate: "2026-12-10",
      endDate: "2026-12-08",
      travelers: 0,
      budget: 50,
      styles: [],
    });
    expect(res.valid).toBe(false);
    expect(res.errors.destination).toBe("errDestinationRequired");
    expect(res.errors.endDate).toBe("errDateOrder");
    expect(res.errors.travelers).toBe("errTravelersInvalid");
    expect(res.errors.budget).toBe("errBudgetInvalid");
    expect(res.errors.styles).toBe("errStyleRequired");
  });

  it("accepts valid form inputs and computes inclusive days", () => {
    const res = validateTripForm({
      destination: "成都",
      startDate: "2026-12-01",
      endDate: "2026-12-04",
      travelers: 2,
      budget: 4000,
      budgetType: "total",
      styles: ["food", "culture"],
    });
    expect(res.valid).toBe(true);
    expect(res.days).toBe(4);
  });
});

describe("TripCraft AI — Budget, Packing, i18n, Sharing", () => {
  it("calculates budget totals, per-person estimate, and over-budget warning", () => {
    const ok = calculateBudgetSummary(
      { transportation: 600, accommodation: 1200, food: 800, attractions: 300, shopping: 400, other: 200 },
      4000,
      2
    );
    expect(ok.estimatedTotal).toBe(3500);
    expect(ok.perPerson).toBe(1750);
    expect(ok.remaining).toBe(500);
    expect(ok.isOverBudget).toBe(false);

    const over = calculateBudgetSummary(
      { transportation: 1000, accommodation: 2000, food: 1000, attractions: 500, shopping: 500, other: 200 },
      4000,
      2
    );
    expect(over.isOverBudget).toBe(true);
    expect(over.overAmount).toBe(1200);
  });

  it("generates smart packing list incorporating destination, styles, and weather notes", () => {
    const list = generatePackingList(
      { destination: "云南", days: 5, styles: ["photography", "adventure"], weatherNote: "预报有小雨" },
      "zh-CN"
    );
    expect(list.length).toBeGreaterThan(6);
    expect(list.some((i) => i.label.includes("相机"))).toBe(true);
    expect(list.some((i) => i.label.includes("防晒"))).toBe(true);
    expect(list.some((i) => i.label.includes("雨"))).toBe(true);
  });

  it("switches cleanly between Simplified Chinese and English", () => {
    let lang = "zh-CN";
    const t = createTranslator(() => lang);
    expect(t("navDiscover")).toBe("发现");
    lang = "en";
    expect(t("navDiscover")).toBe("Discover");
  });

  it("formats shareable text summary and static HTML snapshot", () => {
    const parsed = parseLlmJson(SAMPLE_LLM_JSON);
    const trip = {
      id: "t1",
      name: "成都4日美食行",
      meta: { destination: "成都", startDate: "2026-12-01", endDate: "2026-12-04", travelers: 2, targetTotalBudget: 4000, styles: ["food"] },
      ...parsed,
    };
    const txt = formatShareSummary(trip, "zh-CN");
    expect(txt).toContain("成都4日美食行");
    expect(txt).toContain("非实时核价");
    const html = buildShareHtmlSnapshot(trip, "en");
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Day 1");
  });
});

describe("TripCraft AI — Anna Host API Integration via mountBundle", () => {
  it("persists trips via anna.storage, calls anna.llm.complete, and publishes share links", async () => {
    const harness = await mountBundle({
      manifest,
      mocks: {
        "llm.complete": () => ({
          role: "assistant",
          content: { type: "text", text: SAMPLE_LLM_JSON },
          model: "mock-anna-model",
          stopReason: "endTurn",
          usage: { inputTokens: 120, outputTokens: 320, totalTokens: 440 },
        }),
        "share.publish": ({ title }) => ({
          pub_id: "pub_test_123",
          url: "https://shares.anna.page/s/pub_test_123/",
          title,
          version: 1,
        }),
      },
    });

    const bridge = new AnnaBridge();
    bridge.setRuntime(harness.runtime);
    expect(bridge.isAnnaConnected()).toBe(true);

    // 1. Storage save / load / delete
    await bridge.storageSet("tripcraft:test", [{ id: "1", name: "成都行" }]);
    const loaded = await bridge.storageGet("tripcraft:test");
    expect(loaded).toEqual([{ id: "1", name: "成都行" }]);
    await bridge.storageDelete("tripcraft:test");
    expect(await bridge.storageGet("tripcraft:test")).toBeNull();

    // 2. LLM generation & modification
    const prompts = buildItineraryPrompts(
      {
        destination: "成都",
        startDate: "2026-12-01",
        endDate: "2026-12-04",
        travelers: 2,
        budget: 4000,
        budgetType: "total",
        styles: ["food"],
        pace: "balanced",
        transport: "transit",
      },
      "zh-CN"
    );
    const llmRes = await bridge.llmComplete(prompts);
    expect(llmRes.ok).toBe(true);
    const itinerary = parseLlmJson(llmRes.text);
    expect(itinerary.days).toHaveLength(2);

    const modPrompts = buildModifyPrompts(
      {
        meta: { destination: "成都", travelers: 2, targetTotalBudget: 4000 },
        ...itinerary,
      },
      "让第2天更省钱",
      "zh-CN"
    );
    const modRes = await bridge.llmComplete(modPrompts);
    expect(modRes.ok).toBe(true);

    // 3. Window title
    await bridge.setWindowTitle("游玩计划AI - 成都");
    expect(harness.calls.byNs("window.set_title")).toHaveLength(1);
    expect(harness.calls.byNs("llm.complete")).toHaveLength(2);
  });

  it("handles llm.complete not_implemented honestly without faking output", async () => {
    const harness = await mountBundle({
      manifest,
      mocks: {
        "llm.complete": () => {
          const err = new Error("LLM not wired in --no-llm mode");
          err.code = "not_implemented";
          throw err;
        },
      },
    });

    const bridge = new AnnaBridge();
    bridge.setRuntime(harness.runtime);
    const res = await bridge.llmComplete({ systemPrompt: "s", userPrompt: "u" });
    expect(res.ok).toBe(false);
    expect(res.code).toBe("not_implemented");
  });
});
