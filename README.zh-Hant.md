# YT AutoTrans Enhanced for Shadowrocket

<a name="zh-hant"></a>

## 繁體中文

[简体中文](#zh-hans) · **繁體中文** · [ENGLISH](#en-us)

在 iPhone 或 iPad 的 YouTube App 播放影片時，透過 Shadowrocket 翻譯現有的字幕軌。預設只顯示你在 YouTube 選擇的譯文，也可以讓上行顯示譯文、下行顯示原文。本模組改編自 CyberDoctor2023 的 Surge 專案 **YT AutoTrans Error**。[上游專案](https://github.com/CyberDoctor2023/yt-autotrans)

### 安裝與首次使用

[查看 iPhone 圖文教學（簡體中文，含按鈕標示）](./docs/ios-setup.zh-Hans.md)

1. 複製下方的繁體中文模組網址。模組語言決定 Shadowrocket 參數選單的文字；字幕的目標語言在 YouTube 選擇。
2. 開啟 **Shadowrocket → 設定檔（Config）→ 模組 → ＋**，貼上網址下載並啟用模組。如果已安裝舊版或其他語言版本，請只啟用其中一個。請求與回應腳本會自動下載。
3. 回到「設定檔 → 本機檔案」，點**藍色勾號右側的 ⓘ**，在「本機對應」下方找到「HTTPS 解密」。開啟最上方的同名開關，HTTP/2 選項可維持關閉。在網域清單確認有 `www.youtube.com`，缺少時用綠色「＋」加入。確認憑證已受系統信任，再點右上角 ✓ 儲存。[首次安裝憑證圖解（簡體中文）](./docs/ios-setup.zh-Hans.md#https-decryption)
   **憑證風險。** 只信任自己在這台 iPhone 產生的 CA。Shadowrocket 能解密符合網域設定的流量，待翻譯的字幕會傳送給 Google。
4. 連上 Shadowrocket，在 YouTube 播放有字幕的影片。點 **⚙ → 字幕 → 自動翻譯**，選擇目標語言（例如中文〔繁體〕）。影片須有可用的原始字幕軌。

```text
https://raw.githubusercontent.com/Etern17y-maker/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.zh-Hant.sgmodule
```

### 調整字幕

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

### 字幕未顯示時

先在同一部影片測試原文字幕。若原文正常、自動翻譯失敗，請檢查目前設定檔的 HTTPS 解密與憑證信任，並確認是否有其他模組同時改寫 `/api/timedtext`。可在 **設定檔 → 模組 → 更新模組** 取得新版。舊安裝網址若含有 `Layout`，請以上方網址重新匯入一次。

### 上游與本專案的分工

- **上游**由 CyberDoctor2023 開發，處理 iOS YouTube 自動翻譯字幕請求可能收到 HTTP 429 的問題。它記錄目標語言，重新導向以取得原始字幕，將字幕文字送往 Google 翻譯介面，再將譯文傳回播放器。請求重新導向、字幕解析、分批翻譯、快取、重試，以及原有的單語與雙語模式，都來自上游。[原專案說明](https://github.com/CyberDoctor2023/yt-autotrans)
- **本專案**直接引用上游的請求腳本，並以上游回應腳本為基礎修改。本版為 Shadowrocket 提供三種語言的參數選單、各自獨立的譯文與原文字級及每行字數，以及可關閉的翻譯等候通知。[上游請求腳本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) · [上游回應腳本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) · [本版回應腳本](./yt_autotrans_ios.js)

本專案的原創部分採用 MIT 授權條款，允許引用、修改及再散布。散布副本或實質部分時，請保留相應的著作權與授權聲明。[專案授權條款](./LICENSE) · [第三方聲明](./THIRD_PARTY_NOTICES.md)

---

<a name="zh-hans"></a>

## 简体中文

**简体中文** · [繁體中文](#zh-hant) · [ENGLISH](#en-us)

在 iPhone 或 iPad 的 YouTube App 里播放视频时，用 Shadowrocket 翻译已有的字幕轨。默认只显示你在 YouTube 选定的译文，也可以把译文放在上方、原文放在下方。本模块基于 CyberDoctor2023 的 Surge 项目 **YT AutoTrans Error**。[上游项目](https://github.com/CyberDoctor2023/yt-autotrans)

### 安装与首次使用

[查看 iPhone 图文教程（含按钮标注）](./docs/ios-setup.zh-Hans.md)

1. 复制下方的简体中文模块地址。模块语言决定小火箭里「编辑参数」的文字；字幕目标语言在 YouTube 里选。
2. 打开 **Shadowrocket → 配置 → 模块 → ＋**，粘贴地址并下载，勾选新模块。如果装过旧版或其他语言版，只启用其中一个。请求脚本和响应脚本会自动下载。
3. 回到「配置 → 本地文件」，点**蓝色勾右侧的 ⓘ**，在「本地映射」下面打开「HTTPS 解密」。打开最上方的同名开关，HTTP/2 开关可以保持关闭。在「域名」确认有 `www.youtube.com`，缺少时用绿色「＋」添加。证书显示「系统已信任」后，点右上角 ✓ 保存。[首次安装证书的图解](./docs/ios-setup.zh-Hans.md#https-decryption)
   **证书风险。** 只信任本人在这台 iPhone 上生成的 CA。小火箭能解密匹配域名的流量，待翻译字幕会发送给 Google。
4. 连接小火箭，打开 YouTube，播放一段有字幕的视频。点 **⚙ → 字幕 → 自动翻译**，选择目标语言（例如中文〔简体〕）。视频需要有可用的原始字幕轨。
   
```text
https://raw.githubusercontent.com/Etern17y-maker/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.zh-Hans.sgmodule
```

### 调整字幕

在 **配置 → 模块 → 点模块名称 → 编辑参数** 中修改并保存，重新打开视频，再选一次字幕语言。

| 参数 | 默认值 | 怎么调 |
| --- | --- | --- |
| 双语字幕 | 关 | 开启后上行译文、下行原文。 |
| 译文字号 | 100 | 填 75～200，100 为默认大小。 |
| 原文字号 | 100 | 范围同上；双语时生效。 |
| 译文每行字数 | 0 | 0 随屏幕折行；1～200 限制每行字符数，含空格和标点。 |
| 原文每行字数 | 0 | 给原文单独设置同样的行长规则。 |
| 翻译中系统通知 | 开 | 等待 0.5 秒仍未翻完时可发送小火箭通知；需要 iOS 允许通知。 |

例如，想让译文更醒目，可开启双语，译文字号填 **125**，原文字号填 **85**，两项行长都留 **0**。

### 字幕没有出现时

先用同一视频测试原文字幕。原文能显示而自动翻译失败时，检查当前配置的 HTTPS 解密、证书信任，以及是否有其他模块同时改写 `/api/timedtext`。更新可在 **配置 → 模块 → 更新模块** 中完成。若旧安装地址含 `Layout`，请用上方新地址重新导入一次。

### 上游与本项目的分工

- **上游**由 CyberDoctor2023 开发，针对 iOS YouTube 自动翻译字幕请求可能返回 HTTP 429 的问题。它记录所选目标语言，重定向以取得原始字幕，将字幕文本发往 Google 翻译接口，再把译文交回播放器。请求重定向、字幕解析、分批翻译、缓存、重试，以及原有的单语和双语模式，都来自上游。[原项目说明](https://github.com/CyberDoctor2023/yt-autotrans#中文)
- **本项目**直接引用上游请求脚本；仓库中的响应脚本由上游响应脚本修改而来。Shadowrocket 版提供三种语言的参数菜单、译文与原文独立字号和行长，以及可关闭的翻译等待通知。[上游请求脚本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) · [上游响应脚本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) · [本版响应脚本](./yt_autotrans_ios.js)

本项目的原创部分采用 MIT 许可证，允许引用、修改和再分发。分发副本或实质性部分时，请保留相应的版权和许可声明。[项目许可证](./LICENSE) · [第三方声明](./THIRD_PARTY_NOTICES.md)

---

<a name="en-us"></a>

## ENGLISH

[简体中文](#zh-hans) · [繁體中文](#zh-hant) · **ENGLISH**

Translate an existing caption track in the YouTube app on iPhone or iPad using Shadowrocket. By default, you see only the translation in the language you chose in YouTube. Bilingual mode puts the translation above the original. This module adapts **YT AutoTrans Error**, a Surge project by CyberDoctor2023. [Upstream project](https://github.com/CyberDoctor2023/yt-autotrans)

### Install and play a video

[Illustrated iPhone setup guide (Simplified Chinese)](./docs/ios-setup.zh-Hans.md)

1. Copy the English module URL below. The module language controls Shadowrocket’s parameter labels. Choose the caption translation language separately in YouTube.
2. Open **Shadowrocket → Config → Modules → ＋**, paste the URL, download the module, and enable it. If you have an older copy or another language edition, enable only one. Shadowrocket downloads the request and response scripts automatically.
3. Under **Config → Local Files**, tap **ⓘ** beside the profile with the blue checkmark. Open **HTTPS Decryption** and turn on the first switch. The separate HTTP/2 switch can stay off. Check the hostname list for `www.youtube.com` and use the green **+** to add it if missing. Once the certificate shows as trusted by iOS, tap **✓** in the upper right to save. [First-time certificate setup with screenshots (Simplified Chinese)](./docs/ios-setup.zh-Hans.md#https-decryption)
   **Certificate risk.** Trust only a CA you generated on this iPhone. Shadowrocket can decrypt traffic for matching hosts, and caption text is sent to Google for translation.
4. Connect Shadowrocket and play a video with captions in YouTube. Tap **⚙ → Captions → Auto-translate** and select your target language. The video needs an available source caption track.

```text
https://raw.githubusercontent.com/Etern17y-maker/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.en-us.sgmodule
```

### Adjust the captions

Open **Config → Modules**, tap the module name, and choose **Edit Parameters**. Save your changes, reopen the video, and select the caption language again.

| Parameter | Default | What it does |
| --- | --- | --- |
| Bilingual captions | Off | Shows the translation on top and the original below. |
| Translation size | 100 | Accepts 75–200. Use 100 for the default size. |
| Original text size | 100 | Uses the same range and applies in bilingual mode. |
| Translation characters per line | 0 | Use 0 to wrap to the screen or 1–200 to cap line length. Spaces and punctuation count. |
| Original characters per line | 0 | Sets a separate line length for the original using the same rules. |
| Translation loading notification | On | Allows a Shadowrocket notification when translation is still pending after 0.5 seconds. Requires iOS notification permission. |

For a more prominent translation, turn on bilingual captions, set **Translation size** to **125** and **Original text size** to **85**, and leave both line lengths at **0**.

### If captions do not appear

Try the original captions on the same video first. If those work but auto-translation fails, check HTTPS decryption and certificate trust for the active configuration. Also check whether another module rewrites `/api/timedtext`. Use **Config → Modules → Update Modules** to get updates. If your old install URL contains `Layout`, import the URL above once to switch to the current update path.

### Upstream credits

- **CyberDoctor2023’s upstream project** addresses HTTP 429 errors on YouTube’s iOS auto-translation requests. It records the selected language, redirects the request to obtain the original captions, sends caption text to Google Translate, and returns the translation to the player. The redirect, caption parser, batched translation, caching, retries, and original single-language and bilingual modes come from upstream. [Upstream documentation](https://github.com/CyberDoctor2023/yt-autotrans#english)
- **This Shadowrocket adaptation** loads the upstream request script directly and ships a modified copy of the upstream response script. It adds three parameter-menu languages, separate size and line-length settings for each language, and an optional translation-loading notification. [Upstream request script](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) · [Upstream response script](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) · [Adapted response script](./yt_autotrans_ios.js)

Original contributions to this adaptation are MIT-licensed. You may reuse, modify, and redistribute them. Include the applicable copyright and permission notices with copies or substantial portions. [Project license](./LICENSE) · [Third-party notices](./THIRD_PARTY_NOTICES.md)
