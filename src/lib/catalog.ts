import type { CatalogOption, ColorOption, CoverDraft } from "@/lib/types";

export const sports: CatalogOption[] = [
  {
    id: "tennis",
    label: "Большой теннис",
    description: "Классический premium-чехол для одной или двух ракеток.",
    price: 900,
    emoji: "🎾",
  },
  {
    id: "padel",
    label: "Падел",
    description: "Более компактный формат с акцентом на lifestyle-подачу.",
    price: 700,
    emoji: "🔥",
  },
  {
    id: "badminton",
    label: "Бадминтон",
    description: "Легкий чехол с воздушной посадкой и мягким внутренним слоем.",
    price: 500,
    emoji: "🏸",
  },
  {
    id: "squash",
    label: "Сквош",
    description: "Минималистичный силуэт и усиленная ручка для частых тренировок.",
    price: 650,
    emoji: "⚡",
  },
];

export const models: CatalogOption[] = [
  {
    id: "solo-sleeve",
    label: "Solo Sleeve",
    description: "Тонкий чехол на одну ракетку для города и клуба.",
    price: 1600,
  },
  {
    id: "duo-case",
    label: "Duo Case",
    description: "Две ракетки, отделение под мяч и скрытый карман под аксессуары.",
    price: 2400,
  },
  {
    id: "travel-roll",
    label: "Travel Roll",
    description: "Легкий формат для поездок, туров и съемок.",
    price: 2100,
  },
];

export const styles: CatalogOption[] = [
  {
    id: "arena-minimal",
    label: "Arena Minimal",
    description: "Чистые линии, графика и фокус на цвете.",
    price: 800,
  },
  {
    id: "retro-club",
    label: "Retro Club",
    description: "Винтажные полосы, контрастные канты и old money-ритм.",
    price: 1050,
  },
  {
    id: "street-performance",
    label: "Street Performance",
    description: "Спортивный стритвир с заметной графикой и техничными деталями.",
    price: 1200,
  },
];

export const baseColors: ColorOption[] = [
  {
    id: "clay",
    label: "Clay Red",
    description: "Глубокий глиняный красный.",
    price: 0,
    hex: "#be5436",
    contrastHex: "#fff7ed",
  },
  {
    id: "court-green",
    label: "Court Green",
    description: "Насыщенный клубный зеленый.",
    price: 0,
    hex: "#215a4a",
    contrastHex: "#f6f5ef",
  },
  {
    id: "cream",
    label: "Ivory Cream",
    description: "Теплый светлый нейтрал.",
    price: 0,
    hex: "#f4ecdc",
    contrastHex: "#1e1b18",
  },
  {
    id: "midnight",
    label: "Midnight Navy",
    description: "Темный графичный синий.",
    price: 200,
    hex: "#162744",
    contrastHex: "#f9f3e8",
  },
];

export const accentColors: ColorOption[] = [
  {
    id: "sand",
    label: "Sand",
    description: "Теплый песочный акцент.",
    price: 0,
    hex: "#d4b98b",
    contrastHex: "#1e1b18",
  },
  {
    id: "mint",
    label: "Mint Flash",
    description: "Свежий спортивный контраст.",
    price: 120,
    hex: "#9dd7ba",
    contrastHex: "#0f1f18",
  },
  {
    id: "ink",
    label: "Black Ink",
    description: "Контрастная окантовка и молнии.",
    price: 0,
    hex: "#171717",
    contrastHex: "#f7f2ea",
  },
  {
    id: "sunburst",
    label: "Sunburst",
    description: "Яркий энергичный акцент.",
    price: 150,
    hex: "#ffb347",
    contrastHex: "#321a00",
  },
];

export const personalizationOptions: CatalogOption[] = [
  {
    id: "none",
    label: "Без персонализации",
    description: "Чистая версия без дополнительных надписей.",
    price: 0,
  },
  {
    id: "name",
    label: "Имя",
    description: "Крупная подпись на лицевой панели.",
    price: 550,
  },
  {
    id: "initials",
    label: "Инициалы",
    description: "Маленькая монограмма на ремне или у молнии.",
    price: 450,
  },
  {
    id: "number",
    label: "Игровой номер",
    description: "Спортивный номер в стиле формы.",
    price: 650,
  },
];

export const extraOptions: CatalogOption[] = [
  {
    id: "strap",
    label: "Широкий ремень",
    description: "Более комфортная посадка на плече.",
    price: 350,
  },
  {
    id: "carabiner",
    label: "Карабин",
    description: "Крепление для полотенца, брелока или метки.",
    price: 250,
  },
  {
    id: "ball-pocket",
    label: "Карман для мячей",
    description: "Функциональный внешний карман под 2-3 мяча.",
    price: 400,
  },
  {
    id: "patch",
    label: "Нашивка",
    description: "Декоративный патч с эмблемой коллекции.",
    price: 320,
  },
];

export const defaultDraft: CoverDraft = {
  source: "web",
  sportId: sports[0].id,
  modelId: models[0].id,
  styleId: styles[0].id,
  baseColorId: baseColors[0].id,
  accentColorId: accentColors[0].id,
  personalizationId: personalizationOptions[0].id,
  personalizationValue: "",
  extras: [],
  customerName: "",
  contact: "",
  note: "",
};

export function findCatalogOption<T extends CatalogOption>(
  collection: T[],
  id: string,
): T {
  return collection.find((item) => item.id === id) ?? collection[0];
}

export function buildPreviewTitle(draft: CoverDraft) {
  const sport = findCatalogOption(sports, draft.sportId).label;
  const model = findCatalogOption(models, draft.modelId).label;
  const style = findCatalogOption(styles, draft.styleId).label;

  return `${sport} • ${model} • ${style}`;
}
