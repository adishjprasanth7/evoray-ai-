/**
 * TripCraft AI (游玩计划AI) — Internationalization (zh-CN default, en secondary)
 */

export const TRANSLATIONS = {
  "zh-CN": {
    appTitle: "Evoray AI",
    appSubtitle: "游玩计划AI",
    langToggle: "EN",
    langToggleAria: "Switch to English",

    // Navigation
    navDiscover: "发现",
    navPlanner: "AI 规划",
    navItinerary: "行程",
    navSaved: "已保存",

    // Connection / Mode status
    statusAnnaConnected: "已连接 Anna AI OS",
    statusStandalone: "独立预览模式",
    statusLlmReady: "Anna AI 可用",
    statusLlmUnavailable: "AI 服务未连接（需在 Anna OS 或 --llm 模式下运行）",
    statusLlmBannerTitle: "当前处于本地/离线预览环境，Anna AI 引擎暂不可用",
    statusLlmBannerDesc:
      "TripCraft AI 使用 Anna Host API (anna.llm.complete) 生成真实个性化行程，不会使用虚假 AI 输出替代。请在 Anna OS 中打开此应用，或使用 `anna-app dev --llm` 运行以启用 AI 生成与对话修改功能。",

    // Disclaimers
    estimateDisclaimer:
      "说明：行程中的所有费用、开放时间与出行建议均为 AI 估算或参考信息，非实时核验价格与预订状态。",
    weatherDisclaimer:
      "未接入实时天气接口，行李清单将根据目的地季节特征与您填写的天气备注生成。",

    // Discover / Home
    heroBadge: "Anna AI OS 智能旅行助手",
    heroTitle: "把灵感变成可执行的中国旅行计划",
    heroSubtitle:
      "结合预算、天数、同行人与旅行偏好，由 Anna AI 为您定制地理合理、节奏舒适的每日行程与预算明细。",
    heroCtaPrimary: "开始 AI 规划行程",
    heroCtaSecondary: "查看已保存行程",
    popularDestinationsTitle: "热门中国目的地",
    popularDestinationsSubtitle: "点击任意目的地，一键带入 AI 行程生成器",
    inspirationTitle: "旅行灵感与推荐风格",
    recentTripsTitle: "最近规划的行程",
    recentTripsEmpty: "暂无最近行程，点击上方按钮开启您的第一次 AI 规划。",
    quickCreateBtn: "快速创建行程",
    daysUnit: "天",
    estBudgetUnit: "元起/人（预估）",
    planThisDest: "规划此目的地",

    // Travel Styles (10)
    style_solo: "独自漫游",
    style_couple: "情侣浪漫",
    style_friends: "好友结伴",
    style_family: "亲子家庭",
    style_food: "美食寻味",
    style_nature: "自然风光",
    style_culture: "人文历史",
    style_adventure: "户外探险",
    style_shopping: "都市购物",
    style_photography: "摄影打卡",

    // Planner Form
    plannerTitle: "AI 行程生成器",
    plannerSubtitle: "填写您的出行偏好，Anna AI 将为您生成完整每日安排与预算拆解",
    labelDestination: "目的地 *",
    placeholderDestination: "例如：成都、杭州、西安、云南丽江…",
    labelOrigin: "出发城市（选填）",
    placeholderOrigin: "例如：上海、北京、深圳",
    labelStartDate: "出发日期 *",
    labelEndDate: "返程日期 *",
    labelTravelers: "同行人数 *",
    labelBudget: "预算金额（人民币 RMB）*",
    labelBudgetType: "预算类型",
    budgetTypeTotal: "总预算",
    budgetTypePerPerson: "人均预算",
    labelStyles: "旅行风格（可多选）*",
    labelInterests: "特别兴趣 / 必去心愿（选填）",
    placeholderInterests: "例如：大熊猫基地、川菜老字号、博物馆、夜景摄影…",
    labelPace: "行程节奏",
    paceRelaxed: "悠闲慢游",
    paceBalanced: "张弛有度",
    pacePacked: "充实暴走",
    labelTransport: "交通偏好",
    transportTransit: "地铁 / 公交为主",
    transportTaxi: "打车 / 网约车为主",
    transportMixed: "高铁 + 公共交通 + 打车",
    transportSelfDrive: "自驾 / 包车",
    labelAccommodation: "住宿偏好（选填）",
    placeholderAccommodation: "例如：地铁口舒适型酒店、设计感民宿、亲子度假酒店",
    labelWeatherNote: "已知天气信息（选填，用于行李清单）",
    placeholderWeatherNote: "例如：预报有小雨、早晚温差大 10-22°C",
    generateBtn: "生成 AI 旅行计划",
    generatingTitle: "Anna AI 正在为您编排专属行程…",
    generatingSubtitle: "正在规划地理动线、估算分项预算并匹配雨天备选方案",

    // Validation Errors
    errDestinationRequired: "请输入或选择目的地",
    errStartDateRequired: "请选择出发日期",
    errEndDateRequired: "请选择返程日期",
    errDateOrder: "返程日期不能早于出发日期",
    errDateRangeMax: "单次行程建议不超过 21 天，请缩短日期范围",
    errTravelersInvalid: "同行人数需为 1 到 30 之间的整数",
    errBudgetInvalid: "请输入有效的正数预算金额（至少 100 元）",
    errStyleRequired: "请至少选择一种旅行风格",

    // Itinerary & Budget
    itineraryEmptyTitle: "还没有当前行程",
    itineraryEmptyDesc: "前往“AI 规划”生成新行程，或在“已保存”中打开已有计划。",
    goToPlanner: "去规划行程",
    tripOverview: "行程概览",
    saveTripBtn: "保存行程",
    savedBadge: "已保存",
    shareTripBtn: "分享行程",
    editModeBtn: "编辑行程",
    doneEditBtn: "完成编辑",
    regenerateBtn: "重新规划",
    dayPrefix: "第",
    daySuffix: "天",
    morningLabel: "上午",
    afternoonLabel: "下午",
    eveningLabel: "晚上",
    attractionsLabel: "推荐景点",
    foodLabel: "美食推荐",
    transportLabel: "交通衔接",
    durationLabel: "建议耗时",
    tipsLabel: "实用贴士",
    alternativeLabel: "备选 / 雨天方案",
    estCostLabel: "当日预估费用",
    editDayTitle: "编辑当日主题",
    addActivityBtn: "+ 添加活动",
    removeBtn: "删除",

    // Budget Breakdown
    budgetTitle: "预算明细（AI 预估）",
    budgetBadgeEstimate: "预估费用 · 非实时核价",
    budgetTotalTarget: "设定总预算",
    budgetTotalEst: "预估总花费",
    budgetPerPersonEst: "预估人均花费",
    budgetRemaining: "预算结余",
    budgetOverWarning: "当前预估总花费已超出设定预算约 ¥{amount}，建议通过下方 AI 对话优化或调整住宿/餐饮档次。",
    budgetWithinOk: "当前预估花费在预算范围内，留有约 ¥{amount} 弹性空间。",
    catTransport: "大交通与市内交通",
    catAccommodation: "住宿费用",
    catFood: "餐饮美食",
    catAttractions: "景点门票",
    catShopping: "购物特产",
    catOther: "其他备用",

    // AI Trip Chat
    chatTitle: "AI 行程微调助手",
    chatSubtitle: "用自然语言告诉 AI 你想怎么改，其余天数将自动保留",
    chatPlaceholder: "例如：把第2天改得更省钱，增加一家本地小吃…",
    chatSendBtn: "发送修改",
    chatSending: "AI 修改中…",
    chatChip1: "让第2天更省钱",
    chatChip2: "增加美食体验",
    chatChip3: "替换这个景点",
    chatChip4: "节奏更轻松",
    chatChip5: "降低总预算",
    chatChip6: "增加雨天备选",
    chatChip7: "改为适合亲子家庭",

    // Smart Packing List
    packingTitle: "智能行李清单",
    packingSubtitle: "根据目的地、天数、旅行风格与您填写的天气信息生成",
    packingProgress: "已准备 {done} / {total} 项",
    packingRegenBtn: "刷新清单",
    packingAddPlaceholder: "添加自定义物品…",
    packingAddBtn: "添加",
    packingCatDocs: "证件与金融",
    packingCatClothes: "衣物鞋履",
    packingCatElectronics: "数码电子",
    packingCatToiletries: "洗漱与健康",
    packingCatGear: "出行装备",

    // Saved Trips
    savedTitle: "已保存的行程",
    savedSubtitle: "数据安全保存在您的 Anna 应用存储中",
    savedEmptyTitle: "暂无已保存行程",
    savedEmptyDesc: "生成满意的旅行计划后，点击“保存行程”即可随时查看、重命名或继续编辑。",
    savedSearchPlaceholder: "搜索目的地或行程名称…",
    openTripBtn: "打开",
    renameTripBtn: "重命名",
    deleteTripBtn: "删除",
    renamePrompt: "请输入新的行程名称：",
    confirmDeleteTrip: "确定要删除「{name}」吗？此操作不可撤销。",
    toastSaved: "行程已保存",
    toastRenamed: "行程已重命名",
    toastDeleted: "行程已删除",
    toastCopied: "已复制到剪贴板",
    toastSharePublished: "已生成 Anna 公开分享链接",

    // Share Modal
    shareModalTitle: "分享行程摘要",
    shareCopyBtn: "复制纯文本摘要",
    sharePublishBtn: "生成 Anna 公开网页链接",
    sharePublishing: "正在发布公开链接…",
    shareOpenLink: "打开分享链接",
    closeBtn: "关闭",
    errorGeneric: "操作失败，请稍后重试：",
  },

  en: {
    appTitle: "Evoray AI",
    appSubtitle: "AI Travel Planner",
    langToggle: "中文",
    langToggleAria: "切换为简体中文",

    // Navigation
    navDiscover: "Discover",
    navPlanner: "AI Planner",
    navItinerary: "Itinerary",
    navSaved: "Saved",

    // Connection / Mode status
    statusAnnaConnected: "Connected to Anna AI OS",
    statusStandalone: "Standalone Preview",
    statusLlmReady: "Anna AI Ready",
    statusLlmUnavailable: "AI Engine Unavailable (Requires Anna OS or --llm)",
    statusLlmBannerTitle: "Running in offline / local preview without Anna LLM",
    statusLlmBannerDesc:
      "TripCraft AI uses the Anna Host API (anna.llm.complete) for real AI itinerary generation and never substitutes fake AI responses. Open this app inside Anna OS or run `anna-app dev --llm` to enable AI generation and chat edits.",

    // Disclaimers
    estimateDisclaimer:
      "Note: All costs, opening hours, and travel suggestions are AI estimates for reference only, not verified live prices or bookings.",
    weatherDisclaimer:
      "No live weather integration is active; packing suggestions use destination seasonal traits and any weather notes you provide.",

    // Discover / Home
    heroBadge: "Anna AI OS Travel Companion",
    heroTitle: "Turn travel ideas into actionable China itineraries",
    heroSubtitle:
      "Tailored to your RMB budget, dates, group size, and travel style—with geographically sensible routes and clear cost estimates.",
    heroCtaPrimary: "Start AI Trip Planner",
    heroCtaSecondary: "View Saved Trips",
    popularDestinationsTitle: "Popular Destinations in China",
    popularDestinationsSubtitle: "Pick a city to pre-fill the AI Trip Generator",
    inspirationTitle: "Travel Inspiration & Styles",
    recentTripsTitle: "Recent Trips",
    recentTripsEmpty: "No recent trips yet. Start your first AI itinerary above.",
    quickCreateBtn: "Quick Plan",
    daysUnit: "days",
    estBudgetUnit: "RMB+ / person (est.)",
    planThisDest: "Plan this trip",

    // Travel Styles (10)
    style_solo: "Solo",
    style_couple: "Couple",
    style_friends: "Friends",
    style_family: "Family",
    style_food: "Food Exploration",
    style_nature: "Nature",
    style_culture: "Culture",
    style_adventure: "Adventure",
    style_shopping: "Shopping",
    style_photography: "Photography",

    // Planner Form
    plannerTitle: "AI Trip Generator",
    plannerSubtitle: "Share your preferences and Anna AI will craft a day-by-day plan with budget breakdown",
    labelDestination: "Destination *",
    placeholderDestination: "e.g. Chengdu, Hangzhou, Xi'an, Yunnan…",
    labelOrigin: "Starting City (Optional)",
    placeholderOrigin: "e.g. Shanghai, Beijing, Shenzhen",
    labelStartDate: "Start Date *",
    labelEndDate: "End Date *",
    labelTravelers: "Travelers *",
    labelBudget: "Budget (RMB) *",
    labelBudgetType: "Budget Type",
    budgetTypeTotal: "Total Budget",
    budgetTypePerPerson: "Per Person",
    labelStyles: "Travel Styles (Multi-select) *",
    labelInterests: "Interests & Must-sees (Optional)",
    placeholderInterests: "e.g. Panda Base, local street food, museums, night photography…",
    labelPace: "Pace",
    paceRelaxed: "Relaxed",
    paceBalanced: "Balanced",
    pacePacked: "Packed",
    labelTransport: "Transport Preference",
    transportTransit: "Metro / Bus",
    transportTaxi: "Taxi / Ride-hailing",
    transportMixed: "High-speed Rail + Transit + Taxi",
    transportSelfDrive: "Self-drive / Private Car",
    labelAccommodation: "Accommodation Preference (Optional)",
    placeholderAccommodation: "e.g. Near metro station, boutique guesthouse, family resort",
    labelWeatherNote: "Weather Info (Optional, for packing list)",
    placeholderWeatherNote: "e.g. Light rain expected, 10–22°C",
    generateBtn: "Generate AI Itinerary",
    generatingTitle: "Anna AI is crafting your itinerary…",
    generatingSubtitle: "Optimizing geographic flow, estimating budget, and adding rainy-day backups",

    // Validation Errors
    errDestinationRequired: "Please enter or select a destination",
    errStartDateRequired: "Please select a start date",
    errEndDateRequired: "Please select an end date",
    errDateOrder: "End date cannot be earlier than start date",
    errDateRangeMax: "Please keep trips to 21 days or fewer",
    errTravelersInvalid: "Travelers must be an integer between 1 and 30",
    errBudgetInvalid: "Please enter a valid budget of at least ¥100",
    errStyleRequired: "Please select at least one travel style",

    // Itinerary & Budget
    itineraryEmptyTitle: "No active itinerary",
    itineraryEmptyDesc: "Create a new plan in AI Planner or open one from Saved Trips.",
    goToPlanner: "Go to Planner",
    tripOverview: "Trip Overview",
    saveTripBtn: "Save Trip",
    savedBadge: "Saved",
    shareTripBtn: "Share",
    editModeBtn: "Edit Itinerary",
    doneEditBtn: "Done Editing",
    regenerateBtn: "New Plan",
    dayPrefix: "Day ",
    daySuffix: "",
    morningLabel: "Morning",
    afternoonLabel: "Afternoon",
    eveningLabel: "Evening",
    attractionsLabel: "Suggested Attractions",
    foodLabel: "Food Options",
    transportLabel: "Transport",
    durationLabel: "Approx. Time",
    tipsLabel: "Practical Tips",
    alternativeLabel: "Alternative / Rainy-day Plan",
    estCostLabel: "Est. Day Expense",
    editDayTitle: "Edit day title",
    addActivityBtn: "+ Add Activity",
    removeBtn: "Remove",

    // Budget Breakdown
    budgetTitle: "Budget Breakdown (AI Estimate)",
    budgetBadgeEstimate: "Estimated · Not Live Prices",
    budgetTotalTarget: "Target Budget",
    budgetTotalEst: "Estimated Total",
    budgetPerPersonEst: "Per Person Est.",
    budgetRemaining: "Remaining",
    budgetOverWarning:
      "Estimated total exceeds your budget by ~¥{amount}. Try the AI chat below to lower costs or adjust categories.",
    budgetWithinOk: "Estimated total is within your budget with ~¥{amount} buffer.",
    catTransport: "Transportation",
    catAccommodation: "Accommodation",
    catFood: "Food & Dining",
    catAttractions: "Attractions",
    catShopping: "Shopping",
    catOther: "Other",

    // AI Trip Chat
    chatTitle: "AI Trip Chat",
    chatSubtitle: "Modify your trip in natural language—the rest of your itinerary stays intact",
    chatPlaceholder: "e.g. Make Day 2 cheaper and add more street food…",
    chatSendBtn: "Update Trip",
    chatSending: "Updating…",
    chatChip1: "Make Day 2 cheaper",
    chatChip2: "Add more food experiences",
    chatChip3: "Replace this attraction",
    chatChip4: "Make the trip more relaxed",
    chatChip5: "Reduce the budget",
    chatChip6: "Add a rainy-day alternative",
    chatChip7: "Plan for a family with children",

    // Smart Packing List
    packingTitle: "Smart Packing List",
    packingSubtitle: "Tailored to destination, duration, travel style, and your weather notes",
    packingProgress: "{done} / {total} packed",
    packingRegenBtn: "Refresh List",
    packingAddPlaceholder: "Add custom item…",
    packingAddBtn: "Add",
    packingCatDocs: "Documents & Money",
    packingCatClothes: "Clothing & Shoes",
    packingCatElectronics: "Electronics",
    packingCatToiletries: "Toiletries & Health",
    packingCatGear: "Travel Gear",

    // Saved Trips
    savedTitle: "Saved Trips",
    savedSubtitle: "Persisted in your Anna App storage",
    savedEmptyTitle: "No saved trips yet",
    savedEmptyDesc: "Generate a trip and click Save Trip to open, rename, or edit it anytime.",
    savedSearchPlaceholder: "Search destination or trip name…",
    openTripBtn: "Open",
    renameTripBtn: "Rename",
    deleteTripBtn: "Delete",
    renamePrompt: "Enter a new trip name:",
    confirmDeleteTrip: "Delete \"{name}\"? This cannot be undone.",
    toastSaved: "Trip saved",
    toastRenamed: "Trip renamed",
    toastDeleted: "Trip deleted",
    toastCopied: "Copied to clipboard",
    toastSharePublished: "Public Anna share link created",

    // Share Modal
    shareModalTitle: "Share Trip Summary",
    shareCopyBtn: "Copy Text Summary",
    sharePublishBtn: "Publish Anna Public Link",
    sharePublishing: "Publishing link…",
    shareOpenLink: "Open Share Link",
    closeBtn: "Close",
    errorGeneric: "Action failed: ",
  },
};

export function createTranslator(getLang) {
  return function t(key, params = {}) {
    const lang = getLang();
    const dict = TRANSLATIONS[lang] || TRANSLATIONS["zh-CN"];
    let text = dict[key] ?? TRANSLATIONS["zh-CN"][key] ?? key;
    for (const [k, v] of Object.entries(params)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
    return text;
  };
}
