/**
 * TripCraft AI — Curated Chinese Destinations & Travel Styles
 * Self-contained editorial SVG artwork (no external image hosts required under strict CSP).
 */

export const TRAVEL_STYLES = [
  { id: "solo", icon: "🧭" },
  { id: "couple", icon: "💑" },
  { id: "friends", icon: "🎒" },
  { id: "family", icon: "👨‍👩‍👧‍👦" },
  { id: "food", icon: "🍜" },
  { id: "nature", icon: "⛰️" },
  { id: "culture", icon: "🏛️" },
  { id: "adventure", icon: "🥾" },
  { id: "shopping", icon: "🛍️" },
  { id: "photography", icon: "📷" },
];

export const DESTINATIONS = [
  {
    id: "chengdu",
    nameZh: "成都",
    nameEn: "Chengdu",
    regionZh: "四川 · 天府之国",
    regionEn: "Sichuan · Land of Abundance",
    taglineZh: "大熊猫、茶馆慢生活与热辣川味",
    taglineEn: "Giant pandas, teahouse calm & bold Sichuan cuisine",
    suggestedDays: 4,
    estPerPerson: 1800,
    climateHint: "mild_humid",
    defaultStyles: ["food", "culture", "couple"],
    gradient: ["#0EA5E9", "#10B981"],
    svgMotif: "panda",
  },
  {
    id: "shanghai",
    nameZh: "上海",
    nameEn: "Shanghai",
    regionZh: "华东 · 摩登都市",
    regionEn: "East China · Modern Metropolis",
    taglineZh: "外滩万国建筑、梧桐区咖啡与海派美食",
    taglineEn: "The Bund skyline, plane-tree lanes & cosmopolitan dining",
    suggestedDays: 3,
    estPerPerson: 2400,
    climateHint: "temperate_coastal",
    defaultStyles: ["shopping", "photography", "food"],
    gradient: ["#0284C7", "#06B6D4"],
    svgMotif: "skyline",
  },
  {
    id: "beijing",
    nameZh: "北京",
    nameEn: "Beijing",
    regionZh: "华北 · 千年古都",
    regionEn: "North China · Imperial Capital",
    taglineZh: "故宫红墙、长城雄关与胡同烟火气",
    taglineEn: "Forbidden City, Great Wall & historic hutong alleys",
    suggestedDays: 5,
    estPerPerson: 2500,
    climateHint: "dry_four_seasons",
    defaultStyles: ["culture", "family", "photography"],
    gradient: ["#0369A1", "#14B8A6"],
    svgMotif: "palace",
  },
  {
    id: "hangzhou",
    nameZh: "杭州",
    nameEn: "Hangzhou",
    regionZh: "浙江 · 诗画江南",
    regionEn: "Zhejiang · Jiangnan Poetry",
    taglineZh: "西湖十景、龙井茶山与宋韵人文",
    taglineEn: "West Lake serenity, Longjing tea hills & Song heritage",
    suggestedDays: 3,
    estPerPerson: 1700,
    climateHint: "mild_humid",
    defaultStyles: ["nature", "couple", "culture"],
    gradient: ["#0EA5E9", "#2DD4BF"],
    svgMotif: "lake",
  },
  {
    id: "chongqing",
    nameZh: "重庆",
    nameEn: "Chongqing",
    regionZh: "西南 · 8D 魔幻山城",
    regionEn: "Southwest · 8D Mountain City",
    taglineZh: "洪崖洞江景、穿楼轻轨与九宫格火锅",
    taglineEn: "Hongyadong riverfront, elevated rail & fiery hotpot",
    suggestedDays: 4,
    estPerPerson: 1600,
    climateHint: "mild_humid",
    defaultStyles: ["food", "photography", "friends"],
    gradient: ["#0284C7", "#0D9488"],
    svgMotif: "bridge",
  },
  {
    id: "xian",
    nameZh: "西安",
    nameEn: "Xi'an",
    regionZh: "陕西 · 十三朝古都",
    regionEn: "Shaanxi · Ancient Silk Road",
    taglineZh: "兵马俑、大唐不夜城与碳水美食天堂",
    taglineEn: "Terracotta Warriors, city walls & Silk Road flavors",
    suggestedDays: 4,
    estPerPerson: 1700,
    climateHint: "dry_four_seasons",
    defaultStyles: ["culture", "food", "family"],
    gradient: ["#0EA5E9", "#0891B2"],
    svgMotif: "pagoda",
  },
  {
    id: "guangzhou",
    nameZh: "广州",
    nameEn: "Guangzhou",
    regionZh: "广东 · 岭南花城",
    regionEn: "Guangdong · Culinary Capital",
    taglineZh: "早茶点心、珠江夜游与岭南骑楼街区",
    taglineEn: "Morning dim sum, Pearl River cruise & Lingnan arcades",
    suggestedDays: 3,
    estPerPerson: 1800,
    climateHint: "subtropical",
    defaultStyles: ["food", "friends", "shopping"],
    gradient: ["#06B6D4", "#10B981"],
    svgMotif: "tower",
  },
  {
    id: "yunnan",
    nameZh: "云南",
    nameEn: "Yunnan",
    regionZh: "西南 · 彩云之南",
    regionEn: "Southwest · Land South of Clouds",
    taglineZh: "大理洱海、丽江古城与雪山高原秘境",
    taglineEn: "Erhai Lake, Lijiang Old Town & snow-capped peaks",
    suggestedDays: 6,
    estPerPerson: 3200,
    climateHint: "highland_uv",
    defaultStyles: ["nature", "adventure", "photography"],
    gradient: ["#0EA5E9", "#14B8A6"],
    svgMotif: "mountain",
  },
];

export const INSPIRATION_CARDS = [
  {
    id: "insp-food",
    destId: "chengdu",
    titleZh: "4 天川渝烟火美食线",
    titleEn: "4-Day Sichuan Food Trail",
    descZh: "早茶馆、苍蝇馆子与夜市小吃串联，人均约 ¥1,800",
    descEn: "Teahouses, hidden alleys & night markets (~¥1,800/person)",
    styles: ["food", "friends"],
    days: 4,
    budget: 1800,
  },
  {
    id: "insp-jiangnan",
    destId: "hangzhou",
    titleZh: "3 天西湖茶山慢游",
    titleEn: "3-Day West Lake & Tea Escape",
    descZh: "清晨环湖骑行、午后龙井品茗，适合情侣与独自放空",
    descEn: "Morning lakeside cycling & Longjing tea hills for slow travelers",
    styles: ["nature", "couple"],
    days: 3,
    budget: 1700,
  },
  {
    id: "insp-yunnan",
    destId: "yunnan",
    titleZh: "6 天滇西北雪山湖泊",
    titleEn: "6-Day Yunnan Peaks & Lakes",
    descZh: "昆明—大理—丽江经典动线，兼顾摄影机位与高原适应",
    descEn: "Kunming–Dali–Lijiang scenic route with photography spots",
    styles: ["nature", "photography", "adventure"],
    days: 6,
    budget: 3200,
  },
];

/**
 * Generates an inline editorial SVG illustration for a destination card.
 */
export function renderDestinationSvg(dest) {
  const [c1, c2] = dest.gradient;
  const motif = dest.svgMotif;
  let shape = "";

  if (motif === "skyline" || motif === "tower") {
    shape = `
      <rect x="34" y="54" width="16" height="56" rx="3" fill="#fff" fill-opacity="0.22"/>
      <rect x="56" y="34" width="18" height="76" rx="3" fill="#fff" fill-opacity="0.34"/>
      <path d="M92 22 L96 52 L96 110 L88 110 L88 52 Z" fill="#fff" fill-opacity="0.45"/>
      <circle cx="92" cy="48" r="8" fill="#fff" fill-opacity="0.55"/>
    `;
  } else if (motif === "palace" || motif === "pagoda") {
    shape = `
      <path d="M32 66 Q64 46 96 66 L88 72 L40 72 Z" fill="#fff" fill-opacity="0.45"/>
      <rect x="44" y="72" width="40" height="34" rx="2" fill="#fff" fill-opacity="0.28"/>
      <path d="M40 50 Q64 34 88 50 L82 56 L46 56 Z" fill="#fff" fill-opacity="0.55"/>
    `;
  } else if (motif === "lake" || motif === "bridge") {
    shape = `
      <path d="M16 86 Q48 76 80 86 T144 86 L144 116 L16 116 Z" fill="#fff" fill-opacity="0.24"/>
      <path d="M26 78 Q64 50 102 78" stroke="#fff" stroke-width="5" stroke-opacity="0.6" fill="none" stroke-linecap="round"/>
      <circle cx="104" cy="36" r="12" fill="#FDE047" fill-opacity="0.78"/>
    `;
  } else if (motif === "panda") {
    shape = `
      <circle cx="44" cy="44" r="10" fill="#fff" fill-opacity="0.4"/>
      <circle cx="84" cy="44" r="10" fill="#fff" fill-opacity="0.4"/>
      <circle cx="64" cy="64" r="24" fill="#fff" fill-opacity="0.48"/>
      <path d="M18 106 Q42 82 64 96 T116 90" stroke="#fff" stroke-width="4" stroke-opacity="0.35" fill="none"/>
    `;
  } else {
    // mountain
    shape = `
      <path d="M16 108 L52 44 L88 108 Z" fill="#fff" fill-opacity="0.36"/>
      <path d="M56 108 L92 34 L128 108 Z" fill="#fff" fill-opacity="0.48"/>
      <path d="M82 52 L92 34 L102 52 L92 47 Z" fill="#fff" fill-opacity="0.8"/>
    `;
  }

  return `<svg viewBox="0 0 140 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="g-${dest.id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="140" height="112" rx="14" fill="url(#g-${dest.id})"/>
    ${shape}
  </svg>`;
}
