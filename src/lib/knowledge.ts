import type { AssistantSnippet } from "@/lib/types";

export const knowledgeBase: AssistantSnippet[] = [
  {
    id: "brand",
    title: "Позиционирование бренда",
    tags: ["бренд", "позиционирование", "идея", "миссия"],
    content:
      "Бренд делает кастомные чехлы для ракеток на пересечении спорта, моды и персонализации. Главное обещание продукта — собрать чехол под свой стиль, а не покупать безликий аксессуар.",
  },
  {
    id: "materials",
    title: "Материалы и посадка",
    tags: ["материалы", "качество", "защита", "износ"],
    content:
      "MVP использует описание износостойкой внешней ткани, мягкой внутренней подкладки и усиленного ремня. Коммуникация строится вокруг аккуратной защиты, lifestyle-эстетики и удобства на корте и в городе.",
  },
  {
    id: "customization",
    title: "Сценарий кастомизации",
    tags: ["кастомизация", "конфигуратор", "цвет", "персонализация"],
    content:
      "Пользователь выбирает вид спорта, модель, стиль, базовый цвет, акцентный цвет, персонализацию и дополнительные элементы. После выбора он видит preview-макет и ориентировочную цену.",
  },
  {
    id: "orders",
    title: "Предзаказ и заявка",
    tags: ["заказ", "предзаказ", "заявка", "менеджер", "контакты"],
    content:
      "После сборки пользователь оставляет имя и контакт. Заявка уходит менеджеру в Telegram, сохраняется в локальную базу и может пробрасываться в Google Sheets через webhook.",
  },
  {
    id: "pricing",
    title: "Логика цены",
    tags: ["цена", "стоимость", "расчет", "бюджет"],
    content:
      "Цена в MVP считается по формуле: базовая стоимость плюс надбавка за спорт, модель, стиль, персонализацию и дополнительные элементы. Это ориентир для предзаказа, а не финальный коммерческий оффер.",
  },
];

function tokenize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

export function retrieveKnowledge(query: string) {
  const queryTokens = tokenize(query);

  return knowledgeBase
    .map((snippet) => {
      const haystack = tokenize(
        `${snippet.title} ${snippet.tags.join(" ")} ${snippet.content}`,
      );

      const score = queryTokens.reduce((sum, token) => {
        return sum + (haystack.includes(token) ? 2 : 0);
      }, 0);

      return { snippet, score };
    })
    .sort((a, b) => b.score - a.score)
    .filter((entry) => entry.score > 0)
    .slice(0, 3)
    .map((entry) => entry.snippet);
}

export function buildFallbackAnswer(question: string) {
  const snippets = retrieveKnowledge(question);

  if (snippets.length === 0) {
    return {
      answer:
        "Пока знаю только базовую информацию о бренде, кастомизации, цене и предзаказе. Спроси про материалы, этапы сборки, сроки или логику расчета.",
      snippets: knowledgeBase.slice(0, 2),
    };
  }

  const answer = snippets
    .map((snippet) => `${snippet.title}: ${snippet.content}`)
    .join("\n\n");

  return {
    answer,
    snippets,
  };
}
