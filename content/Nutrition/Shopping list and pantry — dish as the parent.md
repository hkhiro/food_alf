---
tags: [personal, health, food, pantry, shopping, cooktrace, workflow]
date: 2026-11-26
status: active
owner: alf-health
public: true
public_url: "https://food.mohinika.com/Nutrition/Shopping-list-and-pantry-%E2%80%94-dish-as-the-parent"
---

# Shopping list and pantry — aisle is an aisle

> **Changed 26 Nov 2026.** This page used to say "the aisle *is* the parent — name it after the dish". That was wrong, and the shopping screen proves it: it has three views, **By Aisle · By Recipe · Flat**, so filling `aisle` with dish names makes *By Aisle* show recipes while *By Recipe* stays flat. Aisle now means a supermarket aisle, numbered so the shop walks in order.
> **The limit that caused it:** the API can write only `name`, `quantity`, `unit` and `aisle` on a shopping item. There is no recipe field and no notes field, so nothing added over MCP can ever appear under By Recipe — only items added *in the app* from a recipe screen carry that link.

## Aisles, as built

| Aisle | What lives there |
|---|---|
| **1 Produce** | courgette, orange, lemons, berries |
| **2 Meat & Fish** | chicken breast, turkey thigh mince |
| **3 Chilled** | parmesan, mozzarella, skyr/yoghurt |
| **4 Bakery** | *(unused so far)* |
| **5 Tins & Jars** | chopped tomatoes, sun-dried tomatoes and paste, miso |
| **6 Dry Goods** | oats, flaxseed, panko, cashew butter, whey, seeds |
| **7 Frozen** | frozen soffritto, frozen berries |
| **8 Household** | none yet — brushes, foil, that sort of thing |

The numbers are load-bearing: the sort is alphabetical, so a bare "Produce" drifts behind "Frozen".

## Where the dish goes now

- **In the app:** open the recipe → *Add to shopping list*. Those items appear under **By Recipe**, which is the view that answers "what do I still need for this dish".
- **From MCP:** the dish cannot be stored on a shopping item, so it goes in the name only where it disambiguates ("chicken breast 650 g" is enough; "orange" needs nothing). Anything that must keep its dish association is added from the recipe screen, by hand.
- **The pantry is the other way round:** `category` is the shopping kind (dairy, canned, grain, Vegetables, baking, other) and the dish goes in `notes` — "for energy balls", "for turkey traybake". Pantry `category` is **write-once** over MCP, so it has to be right on the insert; the dish in the note is what lets the next shop be checked against the shelf.

## When something is bought

1. **Tick it in the app** — that is the "completed" state and it drops off the unchecked list.
2. **Clear Checked** once the shop is unpacked; the old dish-labelled rows go with it.
3. **Tell me, or let me sweep the checked items** — I add each one to the pantry myself (`update_pantry_stock` with `in_stock: true` where the row already exists).
4. **Do not re-add a name that already exists** — `add_pantry_item` refuses duplicates, and that refusal is the proof the earlier row is there.

## Category map for the pantry

- **dairy** — skyr/Greek yoghurt, parmesan, lighter mozzarella
- **canned** — chopped tomatoes, sun-dried tomatoes, sun-dried tomato paste, dried apricots
- **grain** — rolled oats, milled flaxseed, panko
- **Vegetables** — courgette, frozen soffritto, orange, lemon
- **baking** — flaked almonds, sesame seeds
- **other** — whey ×2, cashew butter, pumpkin seeds, miso, chicken breast, turkey thigh mince

## My assessment (Alf)

The dish-as-parent idea was right in intent and wrong in mechanism: it used the one field the app displays as a heading, so the two views collapsed into each other and the aisle view stopped being an aisle view. Aisle should describe the shop, the recipe should describe the cook — the app already has a view for each, and the price is that MCP-added items are aisle-only until someone adds them from the recipe screen. If the pantry moves to Google Tasks this page needs rewriting again: a task has one parent and one note, so it cannot carry both fields either, and the dish association is the one that will be lost.
