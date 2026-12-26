export const PROMPTS: { label: string; text: string }[] = [
  {
    label: "Cheapest chicken",
    text: "Where is chicken breast cheapest this week? Compare the other stores and say whether the discount is deep enough to make a trip.",
  },
  {
    label: "Four dinners under $60",
    text: "Plan four simple dinners for two adults using only this week's flyer deals. Keep the ingredient total under $60. Name the store and price for each item you pick.",
  },
  {
    label: "Breakfast for the week",
    text: "Build a one-week breakfast basket for two from the best prices. Use eggs or yogurt, fruit, and bread only if the prices are actually good.",
  },
  {
    label: "Skip the hype",
    text: "Which deals are worth rushing for, and which look exciting but are only average once every store is compared?",
  },
];

export const SPLIT_PROMPT =
  "Split my shopping list across stores so I spend the least without visiting more than three stores. Mention anything that is not worth a second stop. If the list is empty, say so.";
