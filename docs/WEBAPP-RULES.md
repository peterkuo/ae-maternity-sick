# WebApp Rules — `ae-maternity-sick`

- Offline-first static HTML/CSS/JS; zero third-party CDN requests; strict CSP (zero inline scripts or styles).
- Privacy `optIn` storage (`0` writes before opt-in, including language toggle); clean default Share URL stripping `?search` and `#hash`.
- Strict retraction (`—`) on any invalid input, draft, hash, cross-field contradiction, or corrupt storage.
- Bilingual `en-AE` (default LTR) & `ar-AE` (RTL `dir="rtl"`) UI with exact `BigInt` integer AED fils arithmetic.

## 適用範圍與裝置優先順序

- 本試算工具屬於一般全裝置（`general`）法規試算 Web App，涵蓋桌機（1280×800 雙欄一屏、鍵鼠操作與 A4 列印）、手機直向（390×844 分頁與首屏關鍵數字）及手機橫向（844×390 無溢位、44px 觸控熱區），並支援英阿雙語（`en-AE`／`ar-AE` RTL）切換。
- 支援單檔離線 `offline.html` 與無網路計算，不依賴外部 CDN 或雲端服務。
