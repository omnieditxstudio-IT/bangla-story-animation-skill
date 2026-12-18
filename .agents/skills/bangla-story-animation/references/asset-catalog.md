# Master Bangla Story Asset Catalog

Load these zero-dependency modules in `build/animation.html` (in order):
```html
<script src="../.agents/skills/bangla-story-animation/resources/engine.js"></script>
<script src="../.agents/skills/bangla-story-animation/resources/fx.js"></script>
<script src="../.agents/skills/bangla-story-animation/resources/environments.js"></script>
<script src="../.agents/skills/bangla-story-animation/resources/cast_props.js"></script>
<script src="../.agents/skills/bangla-story-animation/resources/assets.js"></script>
```

> **Selective Physics Rule:** Only natural, mechanical, or atmospheric elements move (wind-swaying trees/flags/sarees/garlands, buoyant boats/ducks/lilies, rain + splashes, lightning decay, flutter leaves/petals, fireflies, sunbeams, dust motes, drifting clouds, flapping birds/butterflies, fish jumps, spinning fan, lantern/clock pendulum, ECG wave, passing traffic/train). Buildings, furniture, beds, suitcases, and static household objects stay rock-solid.

## 1. Environments (`BanglaEnvs.*(cfg)` — 26 full-bleed environments, accept `{ w, h, t, mood }`)
- **Interiors (`BanglaEngine.drawRoom`):** Bangladeshi drawing room / bedroom / night dorm (`mood: 'day' | 'evening' | 'night'`, options: `bunting`, `sofa`, `calendar`, `painting`, `table`, `clock`, `window`).
- **Village (10):** `villageHome` (human-scale tin-shed), `pakaDalan` (two-story ancestral brick mansion + verandah + armchair), `villagePaddyField` (`harvest: true/false`), `villageRiverGhat`, `villageBazaar`, `villageTeaStall`, `villageMosque`, `villageSchool` (`প্রাথমিক বিদ্যালয়` + waving BD flag), `villagePondGhat` (`পুকুর ঘাট` + buoyant `শাপলা`), `moonlitPondBamboo` (full moon + animated parting clouds + silver moonbeam).
- **City & Expat (10):** `cityDhakaStreet`, `cityBalcony`, `cityHospital` (live ECG wave), `cityBusStation`, `citySupershop` (`shopName`), `cityOffice`, `cityKitchen` (`রান্নাঘর` + steaming pot), `cityRooftop` (`ছাদ` + swaying saree), `cityTrainStation` (`stationName` + gliding train), `expatDubaiSite`.
- **Events & Festivals (6):** `villageWeddingCourtyard` (full shamiyana + garlands + sofa + steaming polao), `weddingStage` (`বিয়ের আসর`), `eidMoonNight` (`ঈদ মোবারক`), `pohelaBoishakh` (`পহেলা বৈশাখ`), `quietDusk` (`শোক / নীরব সন্ধ্যা`), `graduationStage` (`স্বপ্ন পূরণের দিন` + spotlights & confetti).

## 2. Physics Weather & Atmospheric Effects (`BanglaFX.*(w, h, t, cfg)` — 12 effects)
- `rain`, `thunderstorm`, `fallingLeaves`, `fireflies`, `driftingClouds`, `flyingBirds`, `mistFog`, `fairyLights`, `sunRays`, `floatingDust`, `flowerPetals` (`confetti: true/false`), `waterRipples(w, yStart, yEnd, t, count)`.

## 3. Character Presets (`BanglaCast.spawn(preset, overrides)` — 28 archetypes + `BanglaEngine.drawPortraitCloseup`)
- **Village:** `villageFather`, `villageMother`, `motherInLaw` (`grey-bun`), `farmer` (`gamcha`), `villageElder` (`tupi` + `hennaBeard`), `villageBoy`, `villageGirl`, `teaStallOwner`, `rickshawPuller`, `imam`, `grandmother` (`grey-bun`), `schoolTeacher`, `schoolBoy`, `schoolGirl`.
- **City & Expat:** `officeWorker`, `bankOfficer`, `cityMother`, `housewife`, `hijabWoman`, `corporateBoss`, `collegeStudent`, `shopkeeper`, `doctor` (`stethoscope`), `policeOfficer`, `deliveryRider`, `expatWorker`.
- **Events:** `bride` (`লাল বেনারসি` + `bindi`), `groom` (`সোনালী শেরওয়ানি` + `embroidered`).
- **Engine v2 Features:** `turn` (3/4 profile head), 4-shape lip-sync visemes, `wistful` mood, `lightTint` (`moonlight | lamp | dawn | pale`), `rimLight`, `shadowDir`, swaying saree `wind`, and high-detail bust close-ups via `BanglaEngine.drawPortraitCloseup(cfg)`.

## 4. Background Crowds (`BanglaCast.crowd.*` — 5 groups)
- `familyRelatives`, `villageCrowd`, `weddingGuests`, `cityCommuters`, `mosqueRow`.

## 5. Bangladeshi Animals (`BanglaCast.animals.*` — 9 animals)
- `cow`, `goat`, `streetDog`, `cat`, `crow`, `duck`, `rooster`, `butterfly`, `fishJump`.

## 6. Story Objects & Mystery Figures (`BanglaCast.objects.*` — 23 items)
- **Static:** `almirah`, `woodenBed` (`moshari`), `rickshaw`, `cngAuto`, `medicineTable`, `studyDesk`, `diningTableFull`, `sewingMachine`, `suitcase`, `groceryBag`, `bunkBed`, `letterEnvelope`, `speechBubble`, `moneyStack`, `panBata` (`পানের বাটা`), `putli` (`কাপড়ে বাঁধা পুঁটলি`).
- **Physics-Animated:** `ceilingFan`, `hurricaneLantern`, `wallPendulumClock`, `wavingFlag`, `broom` (`শলার ঝাঁটা`), `shadowFigure`, `cloakedStranger` (`মুখ চাদরে ঢাকা মানুষ`).

## 7. External SVG & SFX Pack
See [extra-assets.md](./extra-assets.md) for the 27 external SVGs (`BanglaAssets.extraSvg(...)`) and 33 mixable SFX MP3s (including `door_creak.mp3`, `leaf_crunch.mp3`, `phone_ring.mp3`) in `.agents/Extra Asseets/`.
