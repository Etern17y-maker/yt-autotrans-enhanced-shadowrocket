# YT AutoTrans Enhanced for Shadowrocket

[简体中文](./README.md) · **繁體中文** · [English (US)](./README.en-us.md)

在 iPhone 或 iPad 的 YouTube App 播放影片時，透過 Shadowrocket 翻譯現有的字幕軌。預設只顯示你在 YouTube 選擇的譯文，也可以讓上行顯示譯文、下行顯示原文。本模組改編自 CyberDoctor2023 的 Surge 專案 **YT AutoTrans Error**。[上游專案](https://github.com/CyberDoctor2023/yt-autotrans)

## 安裝與首次使用

1. 複製下方的繁體中文模組網址。模組語言決定 Shadowrocket 參數選單的文字；字幕的目標語言在 YouTube 選擇。
2. 開啟 **Shadowrocket → 設定檔（Config）→ 模組 → ＋**，貼上網址下載並啟用模組。如果已安裝舊版或其他語言版本，請只啟用其中一個。請求與回應腳本會自動下載。
3. 在**目前使用的設定檔**開啟 **HTTPS 解密**，確認 Shadowrocket 的憑證已受系統信任。模組會將 `www.youtube.com` 加入解密範圍。如果尚未安裝憑證，請在「HTTPS 解密 → 憑證」產生並安裝自己的憑證，再到 **iOS 設定 → 一般 → 關於本機 → 憑證信任設定** 啟用完整信任。
4. 連上 Shadowrocket，在 YouTube 播放有字幕的影片。點 **⚙ → 字幕 → 自動翻譯**，選擇目標語言（例如中文〔繁體〕）。影片須有可用的原始字幕軌。

```text
https://raw.githubusercontent.com/Etern17y-maker/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.zh-Hant.sgmodule
```

## 調整字幕

前往 **設定檔 → 模組 → 點選模組名稱 → 編輯參數**。儲存後重新開啟影片，再選一次字幕語言。

| 參數 | 預設值 | 用法 |
| --- | --- | --- |
| 雙語字幕 | 關 | 開啟後上行顯示譯文，下行顯示原文。 |
| 譯文字級 | 100 | 輸入 75～200，100 為預設大小。 |
| 原文字級 | 100 | 範圍相同，顯示雙語時生效。 |
| 譯文每行字數 | 0 | 0 依螢幕寬度換行；1～200 限制每行字元數，包含空格與標點。 |
| 原文每行字數 | 0 | 可單獨設定原文的每行字數，規則相同。 |
| 翻譯中系統通知 | 開 | 等候達 0.5 秒仍在翻譯時，可由 Shadowrocket 發送通知；須允許 iOS 通知。 |

例如，若要讓譯文更醒目，可開啟雙語，將譯文字級設為 **125**、原文字級設為 **85**，兩項每行字數都保留 **0**。

## 字幕未顯示時

先在同一部影片測試原文字幕。若原文正常、自動翻譯失敗，請檢查目前設定檔的 HTTPS 解密與憑證信任，並確認是否有其他模組同時改寫 `/api/timedtext`。可在 **設定檔 → 模組 → 更新模組** 取得新版。舊安裝網址若含有 `Layout`，請以上方網址重新匯入一次。

## 上游與本專案的分工

- **上游**由 CyberDoctor2023 開發，處理 iOS YouTube 自動翻譯字幕請求可能收到 HTTP 429 的問題。它記錄目標語言，重新導向以取得原始字幕，將字幕文字送往 Google 翻譯介面，再將譯文傳回播放器。請求重新導向、字幕解析、分批翻譯、快取、重試，以及原有的單語與雙語模式，都來自上游。[原專案說明](https://github.com/CyberDoctor2023/yt-autotrans)
- **本專案**直接引用上游的請求腳本，並以上游回應腳本為基礎修改。本版為 Shadowrocket 提供三種語言的參數選單、各自獨立的譯文與原文字級及每行字數，以及可關閉的翻譯等候通知。[上游請求腳本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) · [上游回應腳本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) · [本版回應腳本](./yt_autotrans_ios.js)
