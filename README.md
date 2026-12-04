# YT AutoTrans Enhanced for Shadowrocket

<a name="zh-hans"></a>

## 简体中文

**简体中文** · [繁體中文](#zh-hant) · [ENGLISH](#en-us)

**可修复 YouTube 字幕自动翻译失效的问题。** 如果 iPhone 或 iPad 上的 YouTube 能显示原文字幕，选择「自动翻译」后却提示「加载字幕时出错」，这个 Shadowrocket（小火箭）模块可以翻译已有的原文字幕，并在播放器中显示译文。默认仅显示你在 YouTube 中选择的目标译文，也可开启双语模式（上行译文、下行原文）。本模块改编自 CyberDoctor2023 的 Surge 项目 **YT AutoTrans Error**（[上游项目](https://github.com/CyberDoctor2023/yt-autotrans)）。

### 安装与首次使用

> [查看 iPhone 图文教程（含按钮标注）](./docs/ios-setup.md)

1. 复制下方的简体中文模块地址。模块语言仅决定 Shadowrocket 中「编辑参数」菜单的界面文字，字幕的目标语言在 YouTube 中单独选择。

   ```text
   https://raw.githubusercontent.com/Etern17y1337/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.zh-Hans.sgmodule
   ```

2. 打开 **Shadowrocket → 配置 → 模块 → ＋**，粘贴地址并下载，确认勾选启用该模块。若已安装旧版或其他语言版本，请仅启用其中一个。请求脚本与响应脚本会自动下载。
3. 返回「配置 → 本地文件」，点击**蓝色勾右侧的 ⓘ**，在「本地映射」下方进入「HTTPS 解密」。开启最上方的「HTTPS 解密」开关（HTTP/2 开关保持关闭即可），确认「域名」列表中包含 `www.youtube.com`（如缺少请点击绿色「＋」添加）。确认证书已显示「系统已信任」后，点击右上角 **✓** 保存。[首次安装证书图解](./docs/ios-setup.md#certificate-trust)

   > **证书风险提示**：请仅信任自己在本设备上生成的 CA 证书。开启 HTTPS 解密后，Shadowrocket 可解密匹配域名的流量，待翻译的字幕文本将发送至你选择的翻译服务（默认 Google）。

4. 开启 Shadowrocket 连接，在 YouTube 中播放一段带有原始字幕的视频，点击 **⚙ → 字幕 → 自动翻译**，选择目标语言（例如「中文（简体）」）。视频需具备可用的原始字幕轨。

### 调整字幕样式

前往 **配置 → 模块 → 点击模块名称 → 编辑参数**，修改并保存后，重新打开视频并再次选择字幕语言即可生效。

三个开关全关时使用 Google。使用其他服务时只开一家；同时开启多家时，字幕会提示你重新选择。 从旧版更新后，如原来使用微软、DeepL 或有道，请打开对应开关。

仅填写所选服务商的凭据。保存在自己设备上，分享配置前清除密钥。字幕文本发送至所选服务，按该账户的额度计费。

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| 启用微软翻译 | 关 | 填写微软密钥，按资源类型填写区域。 |
| 启用 DeepL | 关 | 填写 DeepL API 密钥。 |
| 启用有道翻译 | 关 | 填写有道应用 ID 和应用密钥。 |
| 微软密钥 | `-` | 微软翻译资源的密钥；区域资源需同时填写区域（如 eastasia）。 |
| 微软区域 | `-` | 使用全局单服务资源时保留 -。 |
| DeepL密钥 | `-` | DeepL API 密钥。以 :fx 结尾自动使用 Free 端点，其他密钥使用 Pro 端点。 |
| 有道应用ID | `-` | 有道智云批量翻译应用 ID。 |
| 有道应用密钥 | `-` | 上述有道应用对应的密钥。 |
| 双语字幕 | 关 | 开启后同时显示双语（上行译文、下行原文）。 |
| 译文字号 | 100 | 可填 75～200，100 为默认大小。 |
| 原文字号 | 100 | 范围同上，仅在双语模式下生效。 |
| 译文每行字数 | 0 | 0 表示随屏幕宽度自动折行；填 1～200 可限制单行字数（含空格与标点）。 |
| 原文每行字数 | 0 | 单独控制原文的每行字数，规则同译文。 |
| 翻译中系统通知 | 开 | 等待超过 0.5 秒仍未完成翻译时推送通知（需在 iOS 中允许 Shadowrocket 通知）。 |

**推荐示例**：若希望译文更醒目，可开启「双语字幕」，将「译文字号」设为 **125**、「原文字号」设为 **85**，两项每行字数保持 **0**。

### 排查与更新

- **字幕未显示**：先在同一视频中测试原文字幕是否正常。若原文正常而自动翻译失败，请检查当前配置的「HTTPS 解密」开关、证书信任状态，以及是否有其他模块同时改写 `/api/timedtext`。
- **更新模块**：前往 **配置 → 模块 → 更新模块** 即可获取最新版本。
- **旧版地址迁移**：若之前使用的安装地址中包含 `Layout`，请使用上方新地址重新导入一次。

### 上游与本项目分工

- **上游项目**由 CyberDoctor2023 开发，用于解决 iOS 端 YouTube 自动翻译字幕请求可能触发 HTTP 429 的问题。脚本会记录目标语言，重定向请求以获取原始字幕，将文本发送至 Google 翻译服务，再把译文返回播放器。请求重定向、字幕解析、分批翻译、缓存、重试及原有的单语/双语模式均源自上游。[原项目说明](https://github.com/CyberDoctor2023/yt-autotrans#中文)
- **本项目**直接引用上游请求脚本，并基于上游响应脚本适配修改。Shadowrocket 版新增了三语参数菜单、译文与原文独立的字号及行长控制，以及可关闭的翻译等待通知。[上游请求脚本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) · [上游响应脚本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) · [本版响应脚本](./yt_autotrans_ios.js)

本项目的原创部分采用 MIT 许可证，允许引用、修改与再分发；分发副本或实质性部分时请保留相应的版权和许可声明。[项目许可证](./LICENSE) · [第三方声明](./THIRD_PARTY_NOTICES.md)

---

<a name="zh-hant"></a>

## 繁體中文

[简体中文](#zh-hans) · **繁體中文** · [ENGLISH](#en-us)

**可修復 YouTube 字幕自動翻譯失效的問題。** 如果 iPhone 或 iPad 上的 YouTube 能顯示原文字幕，選擇「自動翻譯」後卻無法載入譯文，這個 Shadowrocket 模組可以翻譯現有的原文字幕，並在播放器中顯示譯文。預設僅顯示你在 YouTube 選擇的目標譯文，也可開啟雙語模式（上行譯文、下行原文）。本模組改編自 CyberDoctor2023 的 Surge 專案 **YT AutoTrans Error**（[上游專案](https://github.com/CyberDoctor2023/yt-autotrans)）。

### 安裝與首次使用

> [查看 iPhone 圖文教學（含按鈕標示）](./docs/ios-setup.md#zh-hant)

1. 複製下方的繁體中文模組網址。模組語言僅決定 Shadowrocket 參數選單的顯示文字，字幕的目標語言請在 YouTube 中另行選擇。

   ```text
   https://raw.githubusercontent.com/Etern17y1337/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.zh-Hant.sgmodule
   ```

2. 開啟 **Shadowrocket → 設定檔（Config）→ 模組 → ＋**，貼上網址下載並啟用該模組。若已安裝舊版或其他語言版本，請僅啟用其中一個。請求與回應腳本會自動下載。
3. 回到「設定檔 → 本機檔案」，點擊**藍色勾號右側的 ⓘ**，在「本機對應」下方進入「HTTPS 解密」。開啟最上方的「HTTPS 解密」開關（HTTP/2 選項維持關閉即可），確認網域清單包含 `www.youtube.com`（若缺少請點擊綠色「＋」新增）。確認憑證已受系統信任後，點擊右上角 **✓** 儲存。[HTTPS 解密設定圖解](./docs/ios-setup.md#zh-hant-https-decryption)

   > **憑證風險提醒**：請僅信任自己在本裝置上產生的 CA 憑證。開啟 HTTPS 解密後，Shadowrocket 可解密符合網域設定的流量，待翻譯的字幕文字會傳送至你選擇的翻譯服務（預設 Google）。

4. 連上 Shadowrocket，在 YouTube 播放含有原始字幕的影片，點擊 **⚙ → 字幕 → 自動翻譯**，選擇目標語言（例如「中文（繁體）」）。影片須具備可用的原始字幕軌。

### 調整字幕樣式

前往 **設定檔 → 模組 → 點選模組名稱 → 編輯參數**，儲存變更後重新開啟影片，並再次選擇字幕語言即可套用。

三個開關全關時使用 Google。使用其他服務時只開一家；同時開啟多家時，字幕會提示你重新選擇。 從舊版更新後，如原本使用微軟、DeepL 或有道，請打開對應開關。

只填寫所選服務的憑證。請保存在自己的裝置上，分享設定前清除金鑰。字幕文字會傳送至所選服務，按該帳戶的額度計費。

| 參數 | 預設值 | 說明 |
| --- | --- | --- |
| 啟用微軟翻譯 | 關 | 填寫微軟金鑰，並依資源類型填寫區域。 |
| 啟用 DeepL | 關 | 填寫 DeepL API 金鑰。 |
| 啟用有道翻譯 | 關 | 填寫有道應用 ID 和應用密鑰。 |
| 微軟金鑰 | `-` | 微軟翻譯資源的金鑰；區域資源也需填寫區域（如 eastasia）。 |
| 微軟區域 | `-` | 使用全域單一服務資源時保留 -。 |
| DeepL金鑰 | `-` | DeepL API 金鑰。以 :fx 結尾時使用 Free 端點，其餘使用 Pro 端點。 |
| 有道應用ID | `-` | 有道智雲批次翻譯的應用 ID。 |
| 有道應用密鑰 | `-` | 上述有道應用對應的密鑰。 |
| 雙語字幕 | 關 | 開啟後同時顯示雙語（上行譯文、下行原文）。 |
| 譯文字級 | 100 | 可輸入 75～200，100 為預設大小。 |
| 原文字級 | 100 | 範圍相同，僅在雙語模式下生效。 |
| 譯文每行字數 | 0 | 0 表示依螢幕寬度自動換行；輸入 1～200 可限制每行字元數（含空格與標點）。 |
| 原文每行字數 | 0 | 單獨設定原文的每行字數，規則同譯文。 |
| 翻譯中系統通知 | 開 | 等候達 0.5 秒仍未完成翻譯時，由 Shadowrocket 推播通知（須允許 iOS 通知）。 |

**推薦範例**：若希望譯文更醒目，可開啟「雙語字幕」，將「譯文字級」設為 **125**、「原文字級」設為 **85**，兩項每行字數均保留 **0**。

### 疑難排解與更新

- **字幕未顯示**：請先在同一部影片測試原文字幕。若原文正常而自動翻譯失敗，請檢查目前設定檔的「HTTPS 解密」開關、憑證信任狀態，以及是否有其他模組同時改寫 `/api/timedtext`。
- **更新模組**：前往 **設定檔 → 模組 → 更新模組** 即可取得最新版本。
- **舊版網址遷移**：若先前匯入的網址含有 `Layout`，請以上方新網址重新匯入一次。

### 上游與本專案分工

- **上游專案**由 CyberDoctor2023 開發，旨在解決 iOS 端 YouTube 自動翻譯字幕請求可能收到 HTTP 429 的問題。腳本會記錄目標語言，重新導向請求以取得原始字幕，將字幕文字送往 Google 翻譯服務，再將譯文傳回播放器。請求重新導向、字幕解析、分批翻譯、快取、重試，以及原有的單語與雙語模式均來自上游。[原專案說明](https://github.com/CyberDoctor2023/yt-autotrans)
- **本專案**直接引用上游請求腳本，並以上游回應腳本為基礎調整改編。本版為 Shadowrocket 提供三種語言的參數選單、各自獨立的譯文與原文字級及每行字數，以及可關閉的翻譯等候通知。[上游請求腳本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) · [上游回應腳本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) · [本版回應腳本](./yt_autotrans_ios.js)

本專案的原創部分採用 MIT 授權條款，允許引用、修改及再散布；散布副本或實質部分時，請保留相應的著作權與授權聲明。[專案授權條款](./LICENSE) · [第三方聲明](./THIRD_PARTY_NOTICES.md)

---

<a name="en-us"></a>

## ENGLISH

[简体中文](#zh-hans) · [繁體中文](#zh-hant) · **ENGLISH**

**This Shadowrocket module can fix YouTube caption auto-translation on iPhone and iPad.** If the original captions work but selecting Auto-translate gives you a loading error, the module translates the original captions and displays them in the player. By default, only your selected translation is displayed; bilingual mode shows the translation above the original text. Adapted from **YT AutoTrans Error**, a Surge project by CyberDoctor2023 ([upstream project](https://github.com/CyberDoctor2023/yt-autotrans)).

### Installation & Quick Start

> [Illustrated iPhone setup guide](./docs/ios-setup.md#en-us)

1. Copy the English module URL below. The module edition only controls Shadowrocket’s parameter labels—you choose the caption translation language separately in YouTube.

   ```text
   https://raw.githubusercontent.com/Etern17y1337/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.en-us.sgmodule
   ```

2. Open **Shadowrocket → Config → Modules → ＋**, paste the URL, download the module, and enable it. If you have an older version or another language edition installed, keep only one enabled. Shadowrocket downloads the request and response scripts automatically.
3. Under **Config → Local Files**, tap **ⓘ** next to the active profile (marked with a blue checkmark), then open **HTTPS Decryption** and enable the top switch (the separate HTTP/2 switch can remain off). Verify that `www.youtube.com` appears in the hostname list—if not, tap the green **＋** to add it. Once the certificate shows as trusted by iOS, tap **✓** in the upper right to save. [HTTPS decryption setup with screenshots](./docs/ios-setup.md#en-us-https-decryption)

   > **Certificate risk**: Trust only a CA certificate you generated yourself on this device. When HTTPS decryption is enabled, Shadowrocket can decrypt traffic for matching hosts, and caption text is sent to your selected provider (Google by default).

4. Connect Shadowrocket and play a video with captions in YouTube. Tap **⚙ → Captions → Auto-translate** and choose your target language. The video must have an available source caption track.

### Customize Captions

Go to **Config → Modules**, tap the module name, and select **Edit Parameters**. After saving your changes, reopen the video and reselect the caption language for the new settings to take effect.

Leave all three switches off for Google. To use another provider, enable just one. If several are on, the player displays a message asking you to select one. After updating from an older edition, turn on the switch for Microsoft, DeepL or Youdao if you previously used it.

Fill in credentials for your selected provider only. Keep them on your device and remove them before sharing a configuration. Caption text goes to that provider and uses your account quota.

| Parameter | Default | Description |
| --- | --- | --- |
| Enable Microsoft Translator | Off | Enter the Microsoft key and the region if required. |
| Enable DeepL | Off | Enter your DeepL API key. |
| Enable Youdao | Off | Enter your Youdao application ID and secret. |
| Microsoft key | `-` | Key for your Microsoft Translator resource. Regional resources also require the region (e.g. eastasia). |
| Microsoft region | `-` | Leave as - for a global single-service resource. |
| DeepL key | `-` | DeepL API key. Keys ending in :fx use the Free endpoint; other keys use the Pro endpoint. |
| Youdao app ID | `-` | Application ID for Youdao batch translation. |
| Youdao app secret | `-` | Secret for the same Youdao application. |
| Bilingual captions | Off | Displays the translation on top and the original text below. |
| Translation size | 100 | Accepts 75–200 (100 is the default size). |
| Original text size | 100 | Uses the same 75–200 range; applies in bilingual mode only. |
| Translation characters per line | 0 | Use 0 to wrap automatically to screen width, or 1–200 to cap line length (spaces and punctuation included). |
| Original characters per line | 0 | Sets an independent line-length limit for original captions using the same rules. |
| Translation loading notification | On | Sends a Shadowrocket notification if translation is still pending after 0.5 seconds (requires iOS notification permission). |

**Example**: For a more prominent translation, enable **Bilingual captions**, set **Translation size** to **125** and **Original text size** to **85**, and leave both line lengths at **0**.

### Troubleshooting & Updates

- **Captions do not appear**: Test the original captions on the same video first. If original captions work but auto-translation fails, verify HTTPS decryption and certificate trust for your active configuration, and check whether another module also rewrites `/api/timedtext`.
- **Updating the module**: Go to **Config → Modules → Update Modules** to fetch the latest version.
- **Migrating legacy URLs**: If your existing module URL contains `Layout`, re-import the URL above once to switch to the current update path.

### Upstream & Credits

- **Upstream project (CyberDoctor2023)**: Addresses HTTP 429 errors on YouTube’s iOS auto-translation requests by recording the target language, redirecting to fetch the original captions, translating them via Google Translate, and returning the result to the player. The request redirection, caption parser, batched translation, caching, retry logic, and base single-language/bilingual modes all originate upstream. [Upstream documentation](https://github.com/CyberDoctor2023/yt-autotrans#english)
- **This Shadowrocket adaptation**: Loads the upstream request script directly and ships a modified response script adding trilingual parameter menus, independent font size and line-length controls for both tracks, and an optional loading notification. [Upstream request script](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) · [Upstream response script](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) · [Adapted response script](./yt_autotrans_ios.js)

Original contributions in this repository are released under the MIT License. You may reuse, modify, and redistribute them, provided that the applicable copyright and license notices are retained in copies or substantial portions. [License](./LICENSE) · [Third-Party Notices](./THIRD_PARTY_NOTICES.md)
