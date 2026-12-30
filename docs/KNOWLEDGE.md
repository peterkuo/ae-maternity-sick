# KNOWLEDGE — `ae-maternity-sick`

## 🎯 願景、憲法與真人原話
- Truth-First Constitution (`R274 r3`): 先完成官方法源 R0 雙核（`docs/LAW-SPEC.md` `R0-VERIFIED`），再依單一真源 `descriptor.json`＋`calc-descriptor.js` 以純 `BigInt` 整數 fils 實作，零靜默 clamp、零未 opt-in 寫入 `localStorage`。

## 💡 給人看的技術真相與決策依據
- **全薪 ÷ 30（`Art. 1`、`Art. 67`）**：阿聯酋私部門產假、育嬰假與病假皆以**全薪（基本薪＋固定津貼）÷ 30** 計算，而非僅計基本薪（基本薪僅適用資遣費／加班費）亦非 ÷ 22。
- **單步整數 fils HALF_UP**：避免逐日四捨五入累積誤差（例如 `AED 10,000 × 45 / 30 = AED 15,000.00` 精確整數，而非 `333.33 × 45 = 14,999.85`）。
- **條文精確對位**：`Art. 30(3)` 為 6 個月死產／流產門檻，`Art. 30(4)` 為病弱／身心障礙新生兒 +30 天全薪＋30 天無薪延伸；`Art. 32(1)(b)` 5 個工作日育嬰假標示為「不扣月薪之 5 日有薪假等值」而非額外現金獎金。
- **0% 所得稅與排除範圍**：阿聯酋無個人所得稅，但明確標示「未扣合約／其他法定扣款」，並排除 DIFC、ADGM、公部門、家務移工、軍警與阿聯酋／GCC 國民 GPSSA 退休金。

## ⭐ 核心決策與踩坑解法
- **雙層跨欄位防矛盾（`descriptor.json`＋`calc.js`）**：未滿 6 個月懷孕不得請領產假或新生兒延伸；未滿 60 天產假不得請領 `Art. 30(2)` 或 `Art. 30(4)` 延伸；未用滿 30 天有薪新生兒延伸不得請領無薪延伸；病假累計上限嚴格驗證 `prior + requested <= 90`。
- **4 階段原子 Opt-In 回滾與雙分頁世代圍欄**：依序寫入 `OPTIN_GEN_KEY` → `OPTIN_KEY` → `STORAGE_V2_KEY` → `LANG_KEY`，任何 `QuotaExceededError` 皆於 `liveGen === nextGen || liveGen === null` 保護下全數回滾且保留 `.state.v2.lock`。

## 📥 近期收件區
- `2026-12-30`: 完成 R0 雙核（Codex `01a2c782-d40a-7a12-8c17-83d99f38063e`）與 `calculator-kit v1.1.0` 完整建置。
