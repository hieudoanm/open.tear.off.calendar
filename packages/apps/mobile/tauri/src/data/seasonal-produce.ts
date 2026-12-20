export type SeasonalMonth = {
  month: number;
  produce: string[];
};

export const seasonalProduce: SeasonalMonth[] = [
  {
    month: 1,
    produce: [
      'Kale',
      'Cabbage',
      'Leeks',
      'Oranges',
      'Grapefruit',
      'Celeriac',
      'Brussels sprouts',
      'Parsnips',
    ],
  },
  {
    month: 2,
    produce: [
      'Leeks',
      'Purple sprouting broccoli',
      'Blood oranges',
      'Chicory',
      'Cabbage',
      'Rhubarb',
      'Turnips',
      'Jerusalem artichokes',
    ],
  },
  {
    month: 3,
    produce: [
      'Spring onions',
      'Spinach',
      'Radishes',
      'Rhubarb',
      'Leeks',
      'Kale',
      'Morel mushrooms',
      'Chives',
    ],
  },
  {
    month: 4,
    produce: [
      'Asparagus',
      'Artichokes',
      'Peas',
      'Lettuce',
      'Rhubarb',
      'Spring onions',
      'Watercress',
      'Radishes',
    ],
  },
  {
    month: 5,
    produce: [
      'Strawberries',
      'Asparagus',
      'New potatoes',
      'Peas',
      'Spinach',
      'Apricots',
      'Broad beans',
      'Elderflowers',
    ],
  },
  {
    month: 6,
    produce: [
      'Strawberries',
      'Cherries',
      'Zucchini',
      'Broad beans',
      'Raspberries',
      'Gooseberries',
      'New potatoes',
      'Basil',
    ],
  },
  {
    month: 7,
    produce: [
      'Blueberries',
      'Tomatoes',
      'Corn',
      'Peaches',
      'Green beans',
      'Blackberries',
      'Cucumbers',
      'Fennel',
    ],
  },
  {
    month: 8,
    produce: [
      'Tomatoes',
      'Peaches',
      'Corn',
      'Eggplant',
      'Bell peppers',
      'Plums',
      'Melons',
      'Figs',
    ],
  },
  {
    month: 9,
    produce: [
      'Apples',
      'Pears',
      'Grapes',
      'Plums',
      'Sweet corn',
      'Pumpkins',
      'Blackberries',
      'Mushrooms',
    ],
  },
  {
    month: 10,
    produce: [
      'Pumpkins',
      'Apples',
      'Pears',
      'Cranberries',
      'Quinces',
      'Beetroot',
      'Chestnuts',
      'Wild mushrooms',
    ],
  },
  {
    month: 11,
    produce: [
      'Brussels sprouts',
      'Pumpkins',
      'Cranberries',
      'Pears',
      'Parsnips',
      'Swede',
      'Chestnuts',
      'Celeriac',
    ],
  },
  {
    month: 12,
    produce: [
      'Clementines',
      'Brussels sprouts',
      'Kale',
      'Chestnuts',
      'Pomegranates',
      'Cranberries',
      'Red cabbage',
      'Walnuts',
    ],
  },
];

export const seasonalProduceFor = (date: Date): SeasonalMonth =>
  seasonalProduce[date.getMonth()];
