/* Food catalogue for the sample diet plan.
   Every food is stored per 100 g (k = kcal, p = protein g, c = carbs g, f = fat g), plus one typical portion in grams.
   Same idea as the coaching sheet: quantity in grams, macros follow from the per-100 g values.
   Values are approximate. Foods marked "raw weight" or "dry weight" are measured before cooking.
   d = diet: v vegetarian (incl. dairy), e egg, n meat or fish.
   s = meals it suits: b breakfast, m mid-morning or pre-workout, l lunch, s evening snack, d dinner, t before bed.
   step = smallest change in portions, max = most portions in one meal.
   The plan itself is built on the server, after payment. This file only lets people tick what they eat. */
var PLAN_SLOTS = {
  4: [["b", "Breakfast"], ["l", "Lunch"], ["s", "Evening snack"], ["d", "Dinner"]],
  5: [["b", "Breakfast"], ["m", "Mid-morning or pre-workout"], ["l", "Lunch"], ["s", "Evening or post-workout"], ["d", "Dinner"]],
  6: [["b", "Breakfast"], ["m", "Mid-morning or pre-workout"], ["l", "Lunch"], ["s", "Evening or post-workout"], ["d", "Dinner"], ["t", "Before bed"]]
};
var PLAN_WEIGHTS = {
  4: { b: 0.24, l: 0.275, s: 0.21, d: 0.275 },
  5: { b: 0.20, m: 0.12, l: 0.26, s: 0.14, d: 0.28 },
  6: { b: 0.18, m: 0.10, l: 0.24, s: 0.13, d: 0.25, t: 0.10 }
};
var PLAN_FOODS = [];
(function () {
  function F(id, n, d, s, k, p, c, f, g, u, up, step, max) {
    var x = g / 100, r = function (v) { return Math.round(v * 100) / 100; };
    PLAN_FOODS.push({ id: id, n: n, d: d, s: s, per: [k, p, c, f], g: g, u: u, up: up || u,
      k: r(k * x), p: r(p * x), c: r(c * x), f: r(f * x), step: step, max: max });
  }
  /*   id        name                                  diet slots    kcal   P     C     F    g   unit        plural       step max */
  /* eggs, meat, fish */
  F("egg",     "Whole egg",                            "e", "bmsld",  144, 12.6,  0.8,  9.6,  50, "egg",      "eggs",       1,   6);
  F("eggw",    "Egg white",                            "e", "bmsdt",  51.5, 10.9, 0.6,  0.3,  33, "white",    "whites",     1,   10);
  F("chicken", "Chicken breast (raw weight)",          "n", "ld",     120, 23,    0,    2.6,  50, "g",        "g",          1,   6);
  F("fish",    "Fish, rohu or similar (raw weight)",   "n", "ld",     97,  17,    0,    1.4,  50, "g",        "g",          1,   6);
  F("mutton",  "Mutton, lean (raw weight)",            "n", "ld",     150, 20,    0,    7.5,  50, "g",        "g",          1,   4);
  /* dairy and vegetarian protein */
  F("paneer",  "Paneer (full fat)",                    "v", "bmlsdt", 265, 18,    6,    20,   50, "g",        "g",          1,   5);
  F("tofu",    "Tofu",                                 "v", "ld",     135, 15.5,  1.9,  4.8,  50, "g",        "g",          1,   6);
  F("soya",    "Soya chunks (dry weight)",             "v", "lsd",    345, 52,    33,   0.5,  25, "g",        "g",          1,   4);
  F("curd",    "Curd (dahi)",                          "v", "blsdt",  61,  3.5,   4.7,  3.3,  100,"small katori","small katori", 0.5, 3);
  F("greek",   "Hung curd or Greek yoghurt",           "v", "bmlst",  59,  10,    3.6,  0.4,  100,"small katori","small katori", 0.5, 3);
  F("milk",    "Milk (toned)",                         "v", "bmst",   58,  3.2,   4.7,  3,    200,"glass",    "glasses",    0.5, 2);
  F("whey",    "Whey protein",                         "v", "bmst",   400, 80,    6.7,  6.7,  30, "scoop",    "scoops",     0.5, 2);
  F("chaas",   "Buttermilk (chaas)",                   "v", "lmsd",   40,  2.2,   3.8,  1.5,  200,"glass",    "glasses",    1,   2);
  F("sprouts", "Moong sprouts (raw)",                  "v", "bmsl",   30,  3,     6,    0.2,  100,"bowl",     "bowls",      0.5, 3);
  F("rchana",  "Roasted chana",                        "v", "ms",     372, 22,    58,   5.6,  30, "g",        "g",          1,   3);
  /* dal and beans */
  F("dal",     "Dal (cooked, thick)",                  "v", "ld",     116, 9,     20,   0.4,  150,"katori",   "katori",     0.5, 2);
  F("rajma",   "Rajma (cooked)",                       "v", "ld",     127, 8.7,   22.8, 0.5,  150,"katori",   "katori",     0.5, 2);
  F("chole",   "Chole or chana (cooked)",              "v", "lds",    164, 8.9,   27.4, 2.6,  150,"katori",   "katori",     0.5, 2);
  /* nuts and spreads */
  F("peanuts", "Roasted peanuts",                      "v", "bmst",   567, 26,    16,   49,   20, "g",        "g",          1,   3);
  F("almonds", "Almonds",                              "v", "bmst",   586, 21.4,  21.4, 50,   12, "10 almonds","10 almonds", 1,   4);
  F("walnuts", "Walnuts",                              "v", "bmst",   654, 15,    14,   65,   15, "g",        "g",          1,   3);
  F("cashew",  "Cashews",                              "v", "bmst",   553, 18,    30,   44,   15, "g",        "g",          1,   3);
  F("pb",      "Peanut butter",                        "v", "bms",    588, 25,    18.8, 50,   16, "tbsp",     "tbsp",       0.5, 4);
  /* rotis, rice, breakfast staples */
  F("roti",    "Roti or chapati (wheat)",              "v", "bld",    260, 7.5,   45,   6.25, 40, "roti",     "rotis",      1,   6);
  F("millet",  "Jowar or bajra roti",                  "v", "ld",     270, 7.5,   55,   2.5,  40, "roti",     "rotis",      1,   5);
  F("rice",    "White rice (cooked)",                  "v", "ld",     130, 2.7,   28,   0.3,  150,"katori",   "katori",     0.5, 2.5);
  F("brice",   "Brown rice (cooked)",                  "v", "ld",     112, 2.6,   24,   0.9,  150,"katori",   "katori",     0.5, 2.5);
  F("oats",    "Oats (dry weight)",                    "v", "bms",    375, 12.5,  67.5, 7.5,  40, "g",        "g",          0.5, 3);
  F("bread",   "Brown bread",                          "v", "bms",    250, 10,    45,   3.5,  30, "slice",    "slices",     1,   6);
  F("poha",    "Poha (cooked, light oil)",             "v", "b",      130, 2.8,   24,   2.9,  150,"katori",   "katori",     0.5, 3);
  F("upma",    "Upma (cooked)",                        "v", "b",      174, 4.5,   26,   6,    150,"katori",   "katori",     0.5, 3);
  F("dalia",   "Dalia or broken wheat (cooked)",       "v", "bl",     90,  3.2,   18,   0.6,  150,"katori",   "katori",     0.5, 3);
  F("idli",    "Idli",                                 "v", "bd",     154, 5.1,   30.8, 0.5,  39, "idli",     "idlis",      1,   8);
  F("dosa",    "Plain dosa",                           "v", "bd",     133, 3.9,   21.6, 3.5,  95, "dosa",     "dosas",      1,   4);
  F("paratha", "Plain paratha",                        "v", "bld",    300, 7,     42,   11,   60, "paratha",  "parathas",   1,   3);
  F("aloop",   "Aloo paratha",                         "v", "bld",    290, 7,     43,   10,   100,"paratha",  "parathas",   1,   3);
  F("besan",   "Besan chilla",                         "v", "bsd",    200, 9,     24,   7,    60, "chilla",   "chillas",    1,   4);
  F("sweetp",  "Sweet potato (boiled)",                "v", "bmsld",  86,  1.6,   20,   0.1,  100,"g",        "g",          1,   4);
  F("potato",  "Potato (boiled)",                      "v", "lds",    87,  1.9,   20,   0.1,  100,"g",        "g",          1,   4);
  F("makhana", "Makhana (fox nuts)",                   "v", "ms",     347, 9.7,   77,   0.1,  30, "g",        "g",          1,   3);
  F("dates",   "Dates (khajoor)",                      "v", "mst",    282, 2.5,   75,   0.4,  20, "2 dates",  "2 dates",    1,   3);
  /* cooked vegetable dishes */
  F("sabzi",   "Mixed vegetable sabzi (light oil)",    "v", "ld",     70,  2.5,   8,    3.2,  150,"katori",   "katori",     0.5, 2);
  F("sambar",  "Sambar",                               "v", "bd",     67,  3.5,   9.5,  1.8,  150,"katori",   "katori",     0.5, 2);
  /* vegetables */
  F("cucumber","Cucumber",                             "v", "lsd",    15,  0.7,   3.6,  0.1,  100,"g",        "g",          0.5, 2);
  F("tomato",  "Tomato",                               "v", "lsd",    18,  0.9,   3.9,  0.2,  100,"g",        "g",          0.5, 2);
  F("carrot",  "Carrot",                               "v", "lsd",    41,  0.9,   10,   0.2,  100,"g",        "g",          0.5, 2);
  F("spinach", "Spinach (palak)",                      "v", "ld",     23,  2.9,   3.6,  0.4,  100,"g",        "g",          0.5, 2);
  F("cauli",   "Cauliflower",                          "v", "ld",     25,  1.9,   5,    0.3,  100,"g",        "g",          0.5, 2);
  F("cabbage", "Cabbage",                              "v", "ld",     25,  1.3,   5.8,  0.1,  100,"g",        "g",          0.5, 2);
  F("bhindi",  "Okra (bhindi)",                        "v", "ld",     33,  1.9,   7.5,  0.2,  100,"g",        "g",          0.5, 2);
  F("lauki",   "Bottle gourd (lauki)",                 "v", "ld",     14,  0.6,   3.4,  0.1,  100,"g",        "g",          0.5, 2);
  F("broccoli","Broccoli",                             "v", "ld",     34,  2.8,   6.6,  0.4,  100,"g",        "g",          0.5, 2);
  /* fruit */
  F("banana",  "Banana",                               "v", "bmst",   89,  1.1,   23,   0.3,  118,"banana",   "bananas",    1,   3);
  F("apple",   "Apple",                                "v", "bms",    52,  0.3,   14,   0.2,  150,"apple",    "apples",     1,   3);
  F("orange",  "Orange",                               "v", "bms",    47,  0.9,   12,   0.1,  130,"orange",   "oranges",    1,   3);
  F("papaya",  "Papaya",                               "v", "bms",    43,  0.5,   11,   0.3,  150,"katori",   "katori",     0.5, 3);
  F("guava",   "Guava",                                "v", "bms",    68,  2.6,   14,   0.9,  100,"guava",    "guavas",     1,   3);
  F("mango",   "Mango",                                "v", "bms",    60,  0.8,   15,   0.4,  165,"cup",      "cups",       0.5, 2);
  F("melon",   "Watermelon",                           "v", "bms",    30,  0.6,   7.6,  0.2,  200,"bowl",     "bowls",      0.5, 3);
  F("grapes",  "Grapes",                               "v", "bms",    69,  0.7,   18,   0.2,  100,"small bowl","small bowls", 0.5, 3);
  F("pomegr",  "Pomegranate",                          "v", "bms",    83,  1.7,   19,   1.2,  100,"small bowl","small bowls", 0.5, 3);
  /* fats */
  F("ghee",    "Ghee",                                 "v", "ld",     900, 0,     0,    100,  5,  "tsp",      "tsp",        1,   4);
  F("oil",     "Cooking oil",                          "v", "ld",     884, 0,     0,    100,  5,  "tsp",      "tsp",        1,   4);
  F("butter",  "Butter",                               "v", "bl",     717, 0.9,   0.1,  81,   5,  "tsp",      "tsp",        1,   3);
})();
var PLAN_BYID = {};
PLAN_FOODS.forEach(function (f) { PLAN_BYID[f.id] = f; });
