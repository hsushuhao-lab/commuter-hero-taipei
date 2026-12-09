# 《08點上班大作戰：通勤英雄篇》
## 逆風花信（v9.10.2）

07:57，花瓣逆著風飄到象山。選一位英雄沿著花瓣找出源頭，與另外兩人在松德會合。直接用瀏覽器開啟根目錄的 `index.html` 即可試玩。

- 虎林公園接松德坡道時，玄晶葉衛分開登場。金色三角標出晶刺的位置，可以往標記之間閃避。鍵盤短按衝刺與大招會保留到下一幀，按住方向或普攻也能接續進入首領戰。
- 施放蛋雨時，英雄腳下的平台邊緣、地刺預警和敵彈都會顯示在蛋雨前方。無敵期間角色會以明暗變化提示狀態。

- Chill 的 30 幣共振強化英雄。Hard-Core 的既有怪獸會追擊，至松德路坡道才提高同時攻擊數。兩種模式都保留五站路線與雙階段 Boss。
- Boss 兩條血為 2800／2400。變身後有 1.2 秒的準備時間，接著隨剩餘體力加快攻勢。藤鞭沿預告的高度和方向掃出。
- 虎林公園使用新繪的雨晨場景。每位英雄沿途有自己的對白，月台黃線標出跳坑起點。禹志晨的傘針每發 28 傷，掉坑一次扣 1 秒。
- 可用 `node --test scripts/commute_pacing_test.js` 重跑共振、重試、墜落與 Boss 預警測試。`node scripts/test_all_3_heroes.js chill` 和 `node scripts/test_all_3_heroes.js hardcore` 會各跑三位英雄的完整路線。

> **🌐 正式公開站**：https://hsushuhao-lab.github.io/commuter-hero-taipei/
>
> **📦 GitHub**：https://github.com/hsushuhao-lab/commuter-hero-taipei
> 
> **v9.9.6**：首頁 Menu 最終整理為 lower-center 兩列 compact layout；Row 1 為 Chill Mood / Hard-Core，Row 2 為劇情序幕 / 遊戲說明 / 設定集，視覺矩形與 click hitboxes 共用同一座標來源。v9.9.5 gameplay / Boss arena / HUD / Victory / balance 全數鎖定不變。

> **v9.9.7 Reference Menu Match**：依 PI 核准主畫面參考圖重繪首頁 runtime UI；兩列按鈕改為參考圖比例、霓虹玻璃漸層、圖示圓章與右側箭頭。背景 keyart 與 v9.9.6 gameplay / Boss / HUD / Victory 全部維持不變。

> **✅ PROJECT CLOSEOUT — 2026-09-16**：PI 已完成實機驗收並正式接受 v9.9.7。狀態：`PI_ACCEPTED_FROZEN`。本版為最終穩定基線；除非另開新版本，首頁、美術、gameplay、Boss、HUD、balance 與 Victory 均不再變更。

> **v9.9.8 Yu Balance + Config Cleanup**：以已凍結的 v9.9.7 為基線另開新版；Yu 移動速度 `370 → 358`、雨傘機關槍 CD `0.10s → 0.25s`。Yu 小招的 cooldown / damage / range / bullet speed / deflect radius 改由 `Characters.js` 單一設定來源驅動；Shakira、Sandra、Boss、Menu、HUD 與 Victory 不變。

> **✅ v9.9.8 FREEZE — 2026-09-16**：PI 已完成實機驗收並正式接受 v9.9.8。狀態：`PI_ACCEPTED_FROZEN`。本版成為目前正式穩定基線；後續功能或平衡調整請另開新版本，不直接改寫此 freeze。

一款以台北晨間通勤為舞台的 Q 版 2D 橫向動作遊戲。從象山出發，在 08:00 前突破通勤怪獸與雙階段「夢影巨花王」，選擇速度、火力與技能定位各異的三位英雄，最後衝進松德院區完成三人打卡。

> **v9.9.3 開發中：Boss Arena + Neon Hard-Core**
> 延續 v9.9.1 的 HP、Shakira 全波浪蛋捲與 Chill 怪物第一階段設定。本版新增 Boss Arena 後退邊界：正式進入 Boss 戰後只能在戰區內小幅後退，無法退出戰區遠距離磨 Boss。Hard-Core 的 Boss 對英雄傷害統一小幅提高 10%，Chill 不變；Boss 投射物與招式預警追加螢光光暈、殘影與粒子。

> **v9.9.4 Final Battle + Hero Result + Menu Art**
> 主畫面正式換入新生成的清晰 key art，移除程式層重複標題/按鈕文字；最終結算卡只顯示本局 selected hero。首次進入 Boss 區改為 3.8 秒固定鏡頭 FINAL BATTLE 過場，玩家不可操作、倒數暫停、無 camera shake，結束後才恢復 Boss AI。三人 Victory Run / 打卡演出仍保留。

> **v9.9.5 UI Repair + Fixed Boss Arena**
> 修復 v9.9.4 主畫面 keyart 封裝損毀：回復已驗證 production keyart，重新以玻璃式 UI 排版模式選擇按鈕；HUD 左上角改為四欄式不重疊資訊。Final Battle Intro 後整場 Boss 戰使用固定鏡頭、不跟隨英雄、不震動，並在英雄側新增四階跳躍樓梯；Boss 擊破後才恢復跟隨鏡頭進入三人 Victory Run。

> **v9.9.6 Final Menu Polish**
> 主畫面只保留兩列 runtime Canvas 按鈕並整體下移，減少對三位英雄臉部與上半身遮蔽；難度、劇情、說明與設定的 pointer hitboxes 直接讀取與繪圖相同的 `getMenuButtonRects()`，避免視覺與點擊區錯位。背景繼續使用 v9.9.5 已驗證 `menu_keyart.jpg`。



---

## v9.8.5 修補範圍

v9.8.5 僅修正 v9.8.4 正式版的兩個 gameplay / victory-flow 問題，**不重新平衡角色與 Boss**：

- **Shakira 大招可在一般路段完整施放**：Boss 尚未進入 encounter 時，不再把未啟動 Boss 當作大招目標；沒有近距離怪物時，蛋雨會落在角色面向前方的局部戰區。
- **Shakira / 三人 Victory flow 保留完整**：Boss 擊倒後維持 selected hero + 2 companions，共 3 位不同英雄；進入最終 Victory 畫面後仍保留三人打卡／歡呼呈現。
- **舊版檔案已隔離**：歷史 QA、recovery、prompt、audit 與 v9.8.4 release artifacts 移入 `archive/`，不再混在 production root。
- **single authoritative build 不變**：`source/` + `assets/` → `scripts/build_single_file.py` → `index.html` / `dist/index.html`。

目前 runtime status：

```text
V9_8_5_PRODUCTION_VERIFIED
```

PI 已於 2026-09-15 完成 browser 實機驗收：Shakira 大招與三人 Victory flow 兩項 bug 均確認消失，v9.8.5 正式接受並 freeze。

---

## v9.8.4 已接受之角色平衡（v9.8.5 不變）

- **速度定位**：Yu `370` > Sandra `345` > Shakira `320`。
- **小招火力**：Shakira `2×40 = 80` > Sandra `60` > Yu `18`。
- **小招 CD**：Yu `0.10s`；Sandra `0.40s`；Shakira `0.40s`。
- **大招強度**：Sandra `560` > Yu `516` > Shakira `483`。
- **大招 CD**：Sandra `7.5s`；Yu `6.0s`；Shakira `6.0s`。
- **Yu 大招**：3 waves × 4 umbrella-wave fronts，連續風浪式推進。
- **Shakira 大招**：3 waves × 7 eggs，共 21 顆由地面湧出並向前推進的全波浪蛋捲。
- **Boss**：P1 HP `3600`、P2 HP `3050`；P1 interval `0.82s` / cap `28`；P2 interval `0.36s` / cap `56`。

---

## 三位英雄

### Yu｜風之通勤者・準時守護者

- 速度：`358`
- 小招：雨傘機關槍，`28` damage，CD `0.25s`
- 大招：三波雨傘風浪，nominal `516`，CD `6.0s`
- 定位：仍為最快移動；降低射速後偏向穩定持續壓制

### Shakira｜元氣甜心・美乃滋召喚師

- 速度：`320`
- 小招：蛋能雙彈，`2×40 = 80`，CD `0.40s`
- 大招：三波 21 顆蛋雨，nominal `483`，CD `6.0s`
- 定位：最高小招 burst、遠程 AoE、heal / shield utility

### Sandra｜熱血主廚・平底鍋戰神

- 速度：`345`
- 小招：平底鍋／鍋氣，`60` damage，CD `0.40s`
- 大招：14 枚高速飛鍋，nominal `560`，CD `7.5s`
- 定位：中速重擊、最高單次大招爆發

---

## Boss：夢影巨花王

- Phase 1 HP：`2800`
- Phase 2 HP：`2400`
- 攻擊：Petal Barrage、Dream Bubble、Vine Whip、Crossfire、Bloom Burst
- 第二階段的一般出招間隔從 0.82 秒漸縮，Chill 最快 0.64 秒，Hard-Core 最快 0.48 秒。

---

## QA / Debug

使用：

```text
?qa=1&v=9.8.5
```

並可在 browser console 執行：

```js
debugRuntime()
```

目前 v9.8.5 靜態／build QA：

```text
QA_V9_8_5/STATIC_RELEASE_QA.json
```

PI 實機驗收項目（2026-09-15：全部 PASS）：

1. 選 Shakira，在 Boss encounter 前累積 15 金幣並施放大招，確認 3 waves × 7 eggs 可完整出現。
2. 擊倒 Boss 後確認 Shakira 不消失。
3. Victory Run / 打卡 / 最終歡呼確認 `Yu + Shakira + Sandra` 各出現一次。
4. 確認角色傷害、速度、CD 與 Boss HP / density 未被改動。

---

## Archive policy

- `archive/releases/v9.8.4/`：上一個 PI 已接受正式版的 QA / recovery artifacts。
- `archive/legacy/`：更舊的 QA、audit、prompt、WIP 與歷史資料。
- production root 僅保留現行 source、assets、build、docs 與 `QA_V9_8_5/`。

## Release policy

本專案以 PI 實機驗收優先。Automated/static gate 用於找 regression，但版本正式接受仍以可重現的 browser runtime evidence 與 PI manual QA 為準。
