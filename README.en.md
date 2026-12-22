# For sake of Goblin!

**[Play in English](https://uno5and.github.io/for_sake_of_goblin/?lang=en)** · [中文说明](./readme.md) · [中文版游戏](https://uno5and.github.io/for_sake_of_goblin/?lang=zh)

You touched an ancient book and a tribe of goblins mistook you for their shaman. You have **33 days to raise a goblin god**. If the altar is still empty on the last night, the tribe will put you on it.

![Opening the Shaman’s Book](./intro.en.jpg)

## Play online or offline

Download [index.html](./index.html) and open it in Chrome or Edge with WebGL 2 support. The whole game fits in that one file. You can play and share it without a server, an internet connection or an installer. A landscape display works best.

The game starts in Chinese on a first visit without a language link. Choose **English** on the opening screen or **EN** in the top bar. Select **中文** to switch back. Your browser remembers your choice. The links above open the specified language directly.

Both languages share one campaign and its rebirth progress. Online and local copies have separate saves. Changing browsers or moving the HTML file may make a local save inaccessible. Keep browser storage intact. The current campaign uses `for-sake-of-goblin.v2`. The older `goblin.tycoon.v1` save is left untouched.

## Your first day

![The village, its buildings and the English controls](./preview.en.jpg)

1. Select the **Mine** and assign a miner. Gold pays for upgrades and research. Watch fatigue and let exhausted workers rest.
2. Open the **Hatchery** and set a population target. Each adult costs one spore. The population counter shows **alive / capacity**.
3. Send an elder to the **Altar** for spores and Faith. Keep one elder free when you’re ready for the final ritual.
4. Fill **Portal** orders for gold and Trade. The goblins you send leave permanently. Check how many will remain before committing.
5. Open **Research** to unlock building levels, new tactics and emergency skills. The Shaman’s Book tracks your next objective.

Each game day lasts 60 simulated seconds, so a campaign can run for up to 33 simulated minutes. Select 1×, 2× or 4× speed. The book and decisions pause the clock. Building panels leave it running. Hard mode increases positive Fervor gains by 20%.

### Controls

| Input | Action |
| --- | --- |
| Click a building or its label | Manage it |
| Click a goblin | Inspect traits, assign work, rest or protect |
| Drag, scroll, ⌂ | Pan, zoom, reset camera |
| Space, Esc | Pause or resume, close a panel |
| B | Open the Shaman’s Book |
| E | Ring the gong |
| Q | Make a Promise after researching Sweet Talk |
| R | Use a bottle of Coolant after researching Frost Breath |
| M | Mute or restore all audio |

Music begins after a click or keypress. The speaker button opens separate music and effects sliders. The browser remembers the levels.

**Log** shows the last 50 entries. **60s** shows net gold, spores and population over the last minute, including spending and losses. Click it for the ledger and peak population. Click the population counter for births and losses. Earlier saves start tracking new statistics when first loaded.

The book’s **Oracle** links to objectives. **Guide** explains rules and offers a campaign restart. **Stats**, **Log** and **Roster** cover your economy, events and individual goblins.

## Growth and research

The Hatchery holds 20, 32, 50, 75 and 100 goblins at levels 1–5. Capacity stays at 100. Each level speeds up hatching and raises the batch limit by one. Buy five spores for 40 gold. A target set to capacity rises with upgrades. Lower custom targets and existing save targets are preserved. Select **Max target** to fill all available space.

At or below 25% capacity, hatching doubles in speed and Fervor falls. Automatic raid recruitment, volunteers and automatic deliveries pause. If everyone dies, the Hatchery supplies a free adult after eight seconds. Elders live for another 35 seconds after aging.

There are 11 **Bloodlines** and 10 **Skills**. Each discovery opens a short story with two choices. A pending choice survives a reload. The cost abbreviations are L for Labor, C for Combat, T for Trade, F for Faith and G for gold. Research unlocks each tier. You still pay gold for each level.

| Building | Levels 2–4 | Levels 5–7 | Levels 8–10 | At level 10 |
| --- | --- | --- | --- | --- |
| Hatchery | Mycelium | Fertility | Regrowth | 100 capacity, 10 per batch |
| Mine | Gold Sense | Perpetuity | Numbness | 5 slots, +105% building yield |
| Barracks | Iron Bones | Martyrdom | Berserk | One raid per second |
| Portal | Warp Sight | Commerce | Herd Mind | +135% base pay on daily orders |
| Altar | Spirit Ear | Martyrdom | Chaos | Elder offerings give 9 extra spores and 1 extra Faith. First ritual has a 92% chance. |

Mine accidents give Labor. Deaths in battle give Combat. The Barracks starts with **Village raid**. Research **Formation**, **Dragonslayer** and **Hero Hunter** in order to unlock **Charge**, **Dragon hunt** and **Ambush**. The gong is the only starting skill. Existing campaigns retain their previous tactics, skills, building upgrades and rebirth progress. Legacy rituals already underway retain their guarantee.

## Fervor, frenzy and boredom

| Fervor | What changes |
| --- | --- |
| Below 20% | Mine yield drops 20%. Rest works faster. |
| 40% | Yield rises 30%. Fatigue builds faster. |
| 65% | Yield rises 60%. Volunteers may jump the raid queue. |
| 80% | Yield doubles. Accident risk and gene rewards increase. |
| 90% | A warning begins and speed returns to 1×. |
| 100% | Frenzy starts once the warning has lasted five seconds. |

During a frenzy, up to three adults at a time rush to the altar. At most one dies every two seconds. These offerings give no Faith. The queue retreats at 70% Fervor, followed by ten seconds of calm. Normal mode spares three adults from frenzy offerings. Hard mode removes this safeguard. Use **Promise** to cool the tribe and prevent volunteers for 12 seconds. **Gong** interrupts a frenzy and stuns runners for five seconds.

Unassigned goblins grow bored. Travel and stun time do not count. At 40 seconds you get a warning. At 60 seconds a check gives a 20% chance of suicide and a 30% chance of a riot if another goblin is present. Otherwise the timer resets. Checks are at least 15 seconds apart across the tribe. Giving a goblin work clears their boredom. The gong clears it for everyone.

A riot forces 1× speed. Look for the red ring under the rioter. The first attack comes after five seconds, then another every three seconds, up to three victims. Even protected goblins can be killed. Assign the rioter or ring the gong to stop the attacks. Suicide and riot deaths give no spirits.

## Automation

Open **Research → Management**. Each policy activates on purchase and can be toggled for free.

| Policy | Requirements | Effect |
| --- | --- | --- |
| Foreman | Hatchery level 1, 90 gold | At 35% fatigue, rotate in a queued miner or rested idle adult if available. |
| Aide | Sweet Talk, Hatchery level 2, 140 gold | At 80% Fervor, spend 15 gold on a Promise if at least 40 gold will remain. |
| Auto gong | Hatchery level 3, 240 gold | Ring the gong during a frenzy. |

Automatic skills share their manual cooldowns. The Mine, Barracks and Portal each have a separate switch. All three start off and are saved with the campaign. Automatic assignments take rested idle adults and skip traveling, stunned or protected goblins. They pause during a frenzy.

The Mine fills empty slots first. The Barracks then recruits to its target while keeping the idle reserve. **Recall all** disables recruitment for that building. The Barracks controls volunteers separately.

The Portal checks the daily orders in order after staffing. It automatically fills eligible orders across day changes, keeping two idle adults by default and at least three tribe members during a ritual. Turning off the idle source pauses automatic deliveries. Other sources are manual only.

## Portal, spirits and doctrines

The Portal offers three new orders each day. By default you can send adults rushing to the altar and idle adults. You may also enable Barracks and Mine recruits.

The first **special order** opens at 45 seconds. A new one opens every 90 seconds and lasts 45 seconds. Orders cycle through three, four and five goblins. Use the selected sources, deliver the whole group manually and leave at least three goblins behind. A special order grants one bottle of Coolant in place of normal pay and leaves daily orders untouched. Bottles last for the campaign. Coolant has an eight-second cooldown, removes 38 Fervor, stops a frenzy and resets the gong.

Open **Spirit Hall** from the doctrine button at the upper left. Mine accidents, battle deaths and frenzy offerings give one spirit each. Natural old age gives two and elder offerings give three. Portal deliveries give none. Trade ten spirits for 50 gold or six spores.

Choose a doctrine once a day. It lasts until you replace it or the campaign ends.

| Doctrine | Effect |
| --- | --- |
| Deep Mines | +35% yield, +15% fatigue |
| Warband | +1 Combat and +1 spore per battle death |
| Trade Guild | +30% base daily order pay and +1 Trade per order |
| Whitebeard | +1 Faith and +2 spirits per elder offering |
| Chaos Clan | +3 spirits per frenzy offering and +2 spores for stopping a frenzy with the gong or coolant |

## Ascension and rebirth

Research **Immortality** and **Chaos**, then unlock the **Forbidden Gene**. At the Altar, spend 200 gold and offer an idle elder. Keep at least three goblins alive and avoid warnings and frenzy for 30 seconds. A Chosen One elder shortens the ritual to 15 seconds. If the conditions lapse, ritual progress pauses while the campaign clock keeps running.

The success chance locks in at the start. It begins at 65%, gains three percentage points per altar upgrade and ten points per previous failure, and caps at 95%. Failure consumes the gold and elder. Keep your research and try again before day 33 ends.

After either ending, choose **Claim & be reborn**. You receive three base Ancestry Points, plus one per three discoveries, one per 25 peak population and one per two special orders (up to four points from specials). Victory adds five and Hard mode adds two. Restarting early gives no reward.

Before the next campaign, buy permanent blessings. Each rank adds 40 starting gold, four starting spores or 8% hatch speed. Each blessing has five ranks. The cost equals the new rank. Rebirth and early restarts keep blessings and unspent points while resetting campaign progress.

## Build and test

The game uses HTML, CSS, JavaScript modules and Three.js r170. Code generates the village, characters and effects. The build embeds the story illustrations from `story.png`, created with imagegen. See [AGENTS.md](./AGENTS.md) for the project guide in Chinese.

Run these commands from the project root with Node.js 24. Only development requires dependencies.

| Command | Purpose |
| --- | --- |
| `npm ci --prefix .devtools` | Install development dependencies. |
| `node --test sim.test.mjs language.test.mjs` | Check simulation rules, endings, campaign progression and English coverage. |
| `node build.cjs` | Generate the standalone HTML file and check the 1,000-line limit per text file. |
| `node .devtools/lines.cjs` | Run the line check separately. |
| `node .devtools/check.cjs test` | Exercise gameplay, audio, saves and endings in Edge. |
| `node .devtools/english.cjs` | Check language switching, English layouts and campaign continuity. |

The browser tests use the default Windows installation of Edge and write screenshots to `.devtools/`.
