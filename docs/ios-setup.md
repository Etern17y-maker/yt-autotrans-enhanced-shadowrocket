# YT AutoTrans Enhanced — iPhone Setup Guide

<a name="zh-hans"></a>

## 简体中文

**简体中文** · [繁體中文](#zh-hant) · [ENGLISH](#en-us)

本教程介绍如何在 iPhone 上使用 Shadowrocket（俗称「小火箭」）与 YouTube App 启用自动翻译字幕。截图中，**红框**标出操作入口，**蓝色勾**表示已启用或当前生效；部分截图用虚线隔开了页面主体与底部导航栏，方便对照手机上的实际位置。

### 1. 导入并启用模块

长按并复制[简体中文模块链接](https://raw.githubusercontent.com/Etern17y1337/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.zh-Hans.sgmodule)。打开 Shadowrocket，点击底栏左起第二个「配置」，再点击列表中「Wi-Fi 上传」下方的「模块」。

<img src="images/01-config-nav.jpg" width="450" alt="先点底栏的配置，再点列表中的模块，两处都有红框">

进入「模块」页面后，点击右上角「＋」，粘贴链接并下载。在下方列表中找到 **YT AutoTrans Enhanced**，确认右侧带有蓝色勾；若尚未启用，点击模块名称将其开启。三种语言版本只需启用其一，所选版本仅决定「编辑参数」菜单的界面语言。

<img src="images/02-module.jpg" width="450" alt="模块页面右上角的加号，以及下载后要检查的模块行">

### 2. 进入当前配置的「HTTPS 解密」

点击底栏左起第二个「配置」，找到「测试规则」下方的「本地文件」列表。**找到右侧带有蓝色勾的当前配置，再点击该行最右侧的蓝色 ⓘ。**（图中勾选的是第一行，你设备上的位置可能不同；左侧橙点表示默认配置。）

<a href="images/03-active-config-page.jpg"><img src="images/03-active-config-page.jpg" width="500" alt="配置页全景：底栏「配置」和当前文件右侧的 ⓘ 有红框，上方保留「测试规则」与整个本地文件列表"></a>

点击 ⓘ 进入配置详情页。向下滑动，越过「通用」「规则」及几项重写设置，找到 **「本地映射」「HTTPS 解密」「脚本」** 这三行，点击中间的「HTTPS 解密」整行。（下图为同一页面的截取视图，保留了从「通用」到「代理分组」的列表内容及底部导航。）

<img src="images/04-https-menu.jpg" width="450" alt="配置详情页及底栏，红框中的 HTTPS 解密在本地映射下面、脚本上面">

<a name="https-decryption"></a>

### 3. 设置「HTTPS 解密」

> [!WARNING]
> **开启前请先了解证书风险**
>
> - **开启后谁能看到什么？** 信任根证书后，iPhone 将信任由该 CA 私钥签发的网站证书。开启 HTTPS 解密且流量经过 Shadowrocket 时，Shadowrocket 可以读取或修改匹配域名的 HTTPS 内容；若他人同时持有你的 CA 私钥并能控制你的网络流量，也可能借此冒充网站。
> - **本模块会处理哪些数据？** 本模块仅将 `www.youtube.com` 加入解密列表，字幕脚本匹配 `/api/timedtext`，字幕文本默认发送至 Google；启用第三方 API 后，文本会发送至你选定的翻译服务。解密按域名生效，你的主配置或其他模块也可能添加域名，请检查实际列表，避免添加全域通配符。
> - **该信任哪张证书？** 请仅在自己的设备上操作，且只信任自己刚刚通过 Shadowrocket 生成并核对过名称的证书。切勿安装群组、网盘或教程作者分享的共用根证书，并妥善保管 CA 私钥、含私钥的导出文件及导出密码。协助他人设置时，请先说明上述影响，由设备使用者知情决定。
> - **如何撤销？** 你随时可以在 Shadowrocket 中关闭「HTTPS 解密」并保存。若要取消 iOS 对证书的信任，前往「设置 → 通用 → 关于本机 → 证书信任设置」关闭对应开关；如需移除已安装的描述文件，前往「设置 → 通用 → VPN 与设备管理」选中对应的 Shadowrocket 描述文件并移除。参考：[Apple 证书信任说明](https://support.apple.com/zh-cn/102390) · [Apple 描述文件管理说明](https://support.apple.com/zh-cn/guide/iphone/iph6c493b19/ios)

这一步用于让当前配置中的字幕脚本处理 YouTube 的 HTTPS 字幕请求。进入「HTTPS 解密」详情页后，自上而下依次完成以下设置：

1. **开启「HTTPS 解密」开关。** 打开页面最上方的「HTTPS 解密」开关，变为蓝色即表示已开启。下方的「通过 HTTP/2 进行中间人攻击 (MitM)」为独立选项，本教程保持关闭即可。
2. **核对「域名」列表中的 `www.youtube.com`。** 若图中箭头所指的一行已存在，直接跳至第 3 步；如列表中缺少，在绿色「＋」旁的输入栏填入 `www.youtube.com` 并点击「＋」添加，确认其已独立出现在列表中（只需填写主机名，不要包含 `https://` 或后续路径；域名左侧红色「−」用于删除）。
3. **检查「证书授权 → 证书」状态。** 若已显示「系统已信任」，可直接进入第 4 步保存；若是首次使用，或显示「无」「未被系统信任」，请先按下方[安装与信任步骤](#certificate-trust)完成配置。
4. **点击右上角 ✓ 保存。** 返回 Shadowrocket 首页并开启连接，随后在 YouTube 中重新打开视频并选择自动翻译语言，以确认新设置是否生效。

<img src="images/05-youtube-host.jpg" width="450" alt="红框和箭头标出 www.youtube.com，红圈标出缺少域名时使用的绿色加号，右上角打勾保存">

<a name="certificate-trust"></a>

#### 首次使用：安装证书并在 iPhone 开启完全信任

**先找到「证书」入口。** 在 Shadowrocket 的「HTTPS 解密」页向下滑动，找到域名列表下方的「证书授权」，查看「证书」下方的小字状态：

- 显示 **「无」**：点击红框中的「证书」，从第 ① 步开始；
- 显示 **「未被系统信任」**：点击进入核对已有证书，再从第 ② 步继续；
- 显示 **「系统已信任」**：直接点击右上角 ✓ 保存即可。

*请始终只信任自己在这台 iPhone 上生成的证书。*

<a href="images/ca-entry.jpg"><img src="images/ca-entry.jpg" width="450" alt="HTTPS 解密页面中，红框标出域名列表下方的证书入口，状态显示无"></a>

*上图为首次配置、尚无证书时的界面。安装并信任证书后，需返回此页开启最上方的「HTTPS 解密」并保存。*

**① 在 Shadowrocket 生成证书。** 点击「证书」页上方的「生成新的 CA 证书」；弹出「确认」提示后，再点击下方蓝色的同名按钮（图中两个红框依次对应这两次点击）。

<a href="images/ca-generate-page.jpg"><img src="images/ca-generate-page.jpg" width="450" alt="证书页面上方的生成选项和下方弹出的蓝色确认按钮均用红框标出"></a>

**② 点击「安装证书」。** 该选项位于「删除 CA 证书」下方。请记住页面顶部的证书名称，以便稍后在系统设置中核对（此时显示「未被系统信任」属于正常现象）。

<img src="images/ca-install.jpg" width="420" alt="证书操作菜单，红框标出安装证书">

**③ 允许下载描述文件。** 发起安装后，iPhone 会询问是否允许 `localhost` 下载配置描述文件。点击右下角「允许」，然后回到主屏幕打开「设置」App（灰色齿轮图标）。

<img src="images/ca-allow.jpg" width="420" alt="localhost 下载配置描述文件提示，红框标出允许">

**④ 在 iPhone 中安装描述文件。** 在「设置」首页，点击 Apple 账户信息下方的「已下载描述文件」。核对名称为刚才的 Shadowrocket 证书后，点击右上角「安装」，按提示输入锁屏密码完成安装。若下载后超过 8 分钟仍未安装，描述文件会被系统清除，请回到第 ② 步重新下载。[Apple 描述文件安装说明](https://support.apple.com/zh-cn/102400)

**⑤ 开启证书完全信任。** 返回「设置」首页，依次进入 **通用 → 关于本机 → 证书信任设置**（向下滑至页面底部附近）。在「针对根证书启用完全信任」下，找到与第 ② 步名称一致的 Shadowrocket 证书，打开右侧开关并按提示确认。若该项未出现，请先返回第 ④ 步确认描述文件是否已安装完成。[Apple 证书信任说明与系统界面示例](https://support.apple.com/zh-cn/102390)

**⑥ 返回 Shadowrocket 复核并保存。** 再次打开当前配置的「HTTPS 解密」页面，确认「证书」下方已显示「系统已信任」且最上方的「HTTPS 解密」开关处于开启状态，最后点击右上角 ✓ 保存。现在即可打开 YouTube 测试字幕。

### 4. 在 YouTube 中选择字幕语言

开启 Shadowrocket 连接，在 YouTube App 中打开一段带有原始字幕的视频。轻点视频画面，点击齿轮图标 →「字幕」：

1. 先选择原文轨并播放几秒，确认原文字幕正常显示；
2. 再次进入「字幕」→「自动翻译」，选择想要观看的目标语言。

> [!TIP]
> 模块菜单语言与 YouTube 翻译目标语言相互独立。例如，即使安装了简体中文版模块，仍可在 YouTube 中选择繁体中文或其他语言。默认仅显示译文。

### 5. 调整双语、字号、换行与通知

点击底栏「配置」→「模块」，在页面下方的模块列表中点击 **YT AutoTrans Enhanced** 名称（见下图红框）。

<a href="images/06-module-name.jpg"><img src="images/06-module-name.jpg" width="450" alt="模块列表和底部导航，红框标出要点的模块名称"></a>

菜单会在该模块上方弹出。点击最下方带齿轮图标的 **「编辑参数」**（见下图红框）。若菜单顶部显示「停用模块」，则说明模块已处于启用状态。

<a href="images/06-options-menu.jpg"><img src="images/06-options-menu.jpg" width="450" alt="所选模块上方弹出完整菜单，红框标出最下方的编辑参数"></a>

#### 字幕显示与通知

修改下表中的参数并保存后，请重新打开视频并再次选择字幕语言使其生效：

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| 双语字幕 | 关 | 关闭时仅显示译文；开启后显示双语（上行译文、下行原文）。 |
| 译文字号 | 100 | 可填 75～200，100 为默认大小。 |
| 原文字号 | 100 | 同样可填 75～200，仅在双语模式下生效。 |
| 译文每行字数 | 0 | 0 表示随屏幕宽度自动折行；填 1～200 可指定每行上限，空格和标点均计入。 |
| 原文每行字数 | 0 | 单独控制原文换行，规则与译文相同。 |
| 翻译中系统通知 | 开 | 等待超过 0.5 秒仍未完成时可发送系统通知（需在 iOS 中允许 Shadowrocket 通知）；关闭后不影响正常翻译。 |
| 翻译错误通知 | 开 | 默认 Google 翻译和第三方服务均会报告最终失败的原因，包括部分字幕缺失。同一视频的相同错误在一分钟内只提醒一次。 |

例如：开启「双语字幕」，将「译文字号」设为 **125**、「原文字号」设为 **85**，两项每行字数保持 **0**，即可让译文更醒目且随屏幕自动折行。

#### 使用自己的翻译账户

默认使用 Google，无需填写密钥。要切换服务，在「编辑参数」打开 **启用第三方API**，然后在 **翻译服务（编号）** 填一个数字。

| 编号 | 服务商 | 填写哪些参数 |
| --- | --- | --- |
| `1` | 微软 Azure Translator | 「微软密钥」填资源密钥。区域资源或多服务资源还需在「微软区域」填资源所在区域，例如 `eastasia`。全局单服务资源可保留默认区域值 `-`。 |
| `2` | DeepL API | 在「DeepL密钥」填 API 密钥。模块会根据密钥自动选择 Free 或 Pro 接口。 |
| `3` | 有道智云 | 在「有道应用ID」和「有道应用密钥」填同一翻译应用的 ID 和密钥。 |
| `4` | 自定义 AI 翻译 | 在「AI 接口地址」填服务商的 HTTPS Base URL（如以 `/v1` 结尾），也可填完整的 `/chat/completions` 地址。在「AI 密钥」填该服务商的 API Key，在「AI 模型名称」填控制台显示的模型 ID。 |

选 `4` 时，请使用支持 OpenAI 兼容 Chat Completions 的聊天模型，例如通过阿里云百炼接入的通用千问模型。源语言和目标语言来自 YouTube；模型会收到字幕文本，所填接口会收到 AI 密钥。请使用你信任的服务商地址。

允许 iOS 显示 Shadowrocket 通知。使用新配置实际翻译字幕后，首次成功会收到结果通知。可在「编辑参数」关闭「翻译错误通知」。

Google 按字幕文本的 URL 编码长度分批，其他服务每批最多 32 句。Google 的新翻译和补译合计最多同时处理 4 批。其他服务根据未完成的批数和实测耗时调整新翻译并发，从最多 16 路起步，按回包情况增减，最高 32 路，另留 1 路补译，每次响应脚本从启动起最多等 6.5 秒收译文，模块超时设为 7 秒，为 7.5 秒上限留出返回余量。到时仍缺句会返回可重试状态（HTTP 503）。是否自动重试由播放器决定。整轨完成前播放器不会收到部分字幕。

播放器重试时会复用已缓存的译文。上一轮仍在运行时，两次请求共享进度；若上一轮已中断，会接着处理缺句。对已发出但结果未知的批次，短暂等待后最多自动重发一次。服务商可能已对第一次请求计费。自定义 AI 还能在本机纠正五位字幕编号的一处抄写错误，能唯一匹配的译文会直接保留。

补译会按缺句数和已测耗时估算，时间不足时留到重试。译文写入并读回缓存后才计为完成。AI 批次日志中的 `absentIds`、`emptyIds`、`conflictIds` 分别统计缺失编号、仅有空译文的编号和译文冲突的编号。`unknownRows` 和 `duplicateRows` 统计无法识别编号和重复编号的返回条目。`correctedIds` 统计经本地纠错并采纳的编号。

例如，已保存微软和 DeepL 的密钥时，把编号从 `1` 改为 `2`，保存后重新打开视频，再选择字幕语言，即可改用 DeepL。关闭总开关即可恢复 Google。模块每次只调用选中的服务，额度和费用按该账户的套餐计算。分享配置或参数截图前，请移除密钥。

### 常见问题与排查

- **原文字幕也无法显示，或提示「加载字幕时出错」**：请先换一段确认带有原始字幕的视频验证。
- **原文字幕正常，自动翻译失败**：返回当前配置检查「HTTPS 解密」和证书信任状态。若同时启用了多个会改写 YouTube 字幕的模块，请暂时仅启用本模块，并用同一段视频复测。
- **修改参数后效果未变化**：保存参数后需重新打开视频，并再次选择目标字幕语言。需要更新版本时，在「配置 → 模块」中点击「更新模块」。
- **脚本 URL 已显示下载，但不确定是否生效**：下载状态仅说明 Shadowrocket 已获取脚本文件，实际效果仍需在 YouTube 播放器中播放视频验证。

本项目沿用 CyberDoctor2023 的字幕请求、解析与翻译流程，并为 Shadowrocket 提供了本地化参数菜单、独立字号与行长设置，以及可关闭的等待通知。[上游项目](https://github.com/CyberDoctor2023/yt-autotrans) · [第三方声明](../THIRD_PARTY_NOTICES.md)

---

<a name="zh-hant"></a>

## 繁體中文

[简体中文](#zh-hans) · **繁體中文** · [ENGLISH](#en-us)

本教學介紹如何在 iPhone 上使用 Shadowrocket 與 YouTube App 啟用自動翻譯字幕。截圖中，**紅框**標示操作入口，**藍色勾號**代表已啟用或目前生效；部分截圖以虛線隔開頁面主體與底部導覽列，方便對照手機上的實際位置。

> [!NOTE]
> 本教學的截圖介面為簡體中文，但按鈕位置與操作步驟在繁體中文環境下完全一致。

### 1. 匯入並啟用模組

長按並複製[繁體中文模組網址](https://raw.githubusercontent.com/Etern17y1337/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.zh-Hant.sgmodule)。開啟 Shadowrocket，點擊底欄左起第二個「設定檔（Config）」，再點擊清單中「Wi-Fi 上傳」下方的「模組」。

<img src="images/01-config-nav.jpg" width="450" alt="先點底欄的設定檔，再點清單中的模組，兩處皆有紅框標示">

進入「模組」頁面後，點擊右上角「＋」，貼上網址並下載。在下方清單找到 **YT AutoTrans Enhanced**，確認右側有藍色勾號；若尚未啟用，點擊模組名稱將其開啟。三種語言版本只需啟用其中一個，所選版本僅決定「編輯參數」選單的介面語言。

<img src="images/02-module.jpg" width="450" alt="模組頁面右上角的加號，以及下載後需確認的模組項目">

### 2. 進入目前設定檔的「HTTPS 解密」

點擊底欄左起第二個「設定檔」，找到「測試規則」下方的「本機檔案」清單。**找到右側帶有藍色勾號的目前設定檔，再點擊同一行最右側的藍色 ⓘ。**（圖中勾選的是第一行，你裝置上的位置可能不同；左側橘點代表預設設定檔。）

<a href="images/03-active-config-page.jpg"><img src="images/03-active-config-page.jpg" width="500" alt="設定檔頁面全景：底欄與目前檔案右側的 ⓘ 皆有紅框標示"></a>

點擊 ⓘ 進入設定檔詳情頁。向下滑動，略過「一般」「規則」及幾項重寫設定，找到 **「本機對應」「HTTPS 解密」「腳本」** 這三行，點擊中間的「HTTPS 解密」整行。（下圖為同一頁面的擷取檢視，保留了從「一般」到「代理分組」的清單與底部導覽列。）

<img src="images/04-https-menu.jpg" width="450" alt="設定檔詳情頁與底欄，紅框標示位於本機對應與腳本之間的 HTTPS 解密">

<a name="zh-hant-https-decryption"></a>

### 3. 設定「HTTPS 解密」

> [!WARNING]
> **開啟前請先了解憑證風險**
>
> - **開啟後誰能看到什麼？** 信任根憑證後，iPhone 將信任由這把 CA 私鑰簽發的網站憑證。啟用 HTTPS 解密且流量經過 Shadowrocket 時，Shadowrocket 可以讀取或修改符合網域規則的 HTTPS 內容；若他人同時持有你的 CA 私鑰並能控制你的網路流量，也可能藉此冒充網站。
> - **本模組會處理哪些資料？** 本模組僅將 `www.youtube.com` 加入解密清單，字幕腳本比對 `/api/timedtext`，字幕文字預設傳送至 Google；啟用第三方 API 後，文字會傳送至你選定的翻譯服務。解密按網域生效，你的主設定檔或其他模組也可能新增網域，請檢查實際清單，避免加入全域萬用字元。
> - **該信任哪一張憑證？** 請僅在個人裝置上操作，且只信任自己剛剛透過 Shadowrocket 產生並核對過名稱的憑證。切勿安裝群組、雲端硬碟或教學作者分享的共用根憑證，並妥善保管 CA 私鑰、含私鑰的匯出檔案及匯出密碼。協助他人設定時，請先說明上述影響，由裝置使用者知情決定。
> - **如何撤銷？** 你隨時可在 Shadowrocket 中關閉「HTTPS 解密」並儲存。若要取消 iOS 對憑證的信任，前往「設定 → 一般 → 關於本機 → 憑證信任設定」關閉對應開關；如需移除已安裝的描述檔，前往「設定 → 一般 → VPN 與裝置管理」選取對應的 Shadowrocket 描述檔並移除。參考：[Apple 憑證信任說明](https://support.apple.com/zh-tw/102390) · [Apple 描述檔管理說明](https://support.apple.com/zh-tw/guide/iphone/iph6c493b19/ios)

這一步讓目前設定檔中的字幕腳本能處理 YouTube 的 HTTPS 字幕請求。進入「HTTPS 解密」詳情頁後，由上而下依序完成以下設定：

1. **開啟「HTTPS 解密」開關。** 開啟頁面最上方的「HTTPS 解密」開關，變為藍色即代表已開啟。下方的「透過 HTTP/2 進行中間人攻擊 (MitM)」為獨立選項，本教學維持關閉即可。
2. **核對「網域」清單中的 `www.youtube.com`。** 若圖中箭頭所指的項目已存在，直接跳至第 3 步；若清單中缺少，請在綠色「＋」旁的輸入欄填入 `www.youtube.com` 並點擊「＋」加入，確認其獨立出現在清單中（僅填主機名稱，不須包含 `https://` 或後續路徑；左側紅色「−」用於刪除）。
3. **檢查「憑證授權 → 憑證」狀態。** 若已顯示「系統已信任」，可直接進入第 4 步儲存；若是首次使用，或顯示「無」「未被系統信任」，請先依下方[安裝與信任步驟](#zh-hant-certificate-trust)完成設定。
4. **點擊右上角 ✓ 儲存。** 返回 Shadowrocket 首頁並開啟連線，再到 YouTube 重新開啟影片並選擇自動翻譯語言，確認新設定是否生效。

<img src="images/05-youtube-host.jpg" width="450" alt="紅框與箭頭標示 www.youtube.com，紅圈標示綠色加號，右上角打勾儲存">

<a name="zh-hant-certificate-trust"></a>

#### 首次使用：安裝憑證並在 iPhone 開啟完全信任

**先找到「憑證」入口。** 在 Shadowrocket 的「HTTPS 解密」頁向下滑動，找到網域清單下方的「憑證授權」，查看「憑證」下方的小字狀態：

- 顯示 **「無」**：點擊紅框中的「憑證」，從第 ① 步開始；
- 顯示 **「未被系統信任」**：點進頁面核對現有憑證，再從第 ② 步繼續；
- 顯示 **「系統已信任」**：直接點擊右上角 ✓ 儲存即可。

*請始終只信任自己在這台 iPhone 上產生的憑證。*

<a href="images/ca-entry.jpg"><img src="images/ca-entry.jpg" width="450" alt="HTTPS 解密頁面中，紅框標示網域清單下方的憑證入口"></a>

*上圖為首次設定、尚無憑證時的畫面。安裝並信任憑證後，需回到此頁開啟最上方的「HTTPS 解密」並儲存。*

**① 在 Shadowrocket 產生憑證。** 點擊「憑證」頁上方的「產生新的 CA 憑證」（截圖為「生成新的 CA 证书」）；彈出確認提示後，再點擊下方藍色的同名按鈕（圖中兩個紅框依序對應這兩次點擊）。

<a href="images/ca-generate-page.jpg"><img src="images/ca-generate-page.jpg" width="450" alt="憑證頁面上方的產生選項與下方彈出的藍色確認按鈕皆以紅框標示"></a>

**② 點擊「安裝憑證」。** 該選項位於「刪除 CA 憑證」下方。請記住頁面頂端的憑證名稱，方便稍後在系統設定中核對（此時顯示「未被系統信任」屬於正常現象）。

<img src="images/ca-install.jpg" width="420" alt="憑證操作選單，紅框標示安裝憑證">

**③ 允許下載描述檔。** 發起安裝後，iPhone 會詢問是否允許 `localhost` 下載設定描述檔。點擊右下角「允許」，接著回到主畫面開啟「設定」App（灰色齒輪圖示）。

<img src="images/ca-allow.jpg" width="420" alt="localhost 下載設定描述檔提示，紅框標示允許">

**④ 在 iPhone 安裝描述檔。** 在「設定」首頁，點擊 Apple 帳號資訊下方的「已下載描述檔」。核對名稱為剛才的 Shadowrocket 憑證後，點擊右上角「安裝」，依提示輸入鎖定畫面密碼完成安裝。若下載後超過 8 分鐘仍未安裝，描述檔會被系統清除，請回到第 ② 步重新下載。[Apple 描述檔安裝說明](https://support.apple.com/zh-tw/102400)

**⑤ 開啟憑證完全信任。** 返回「設定」首頁，依序進入 **一般 → 關於本機 → 憑證信任設定**（向下滑至頁面底部附近）。在「針對根憑證啟用完全信任」下，找到與第 ② 步名稱一致的 Shadowrocket 憑證，開啟右側開關並依提示確認。若未看到此項目，請先回到第 ④ 步確認描述檔是否已安裝完成。[Apple 憑證信任說明與系統介面範例](https://support.apple.com/zh-tw/102390)

**⑥ 返回 Shadowrocket 複核並儲存。** 再次開啟目前設定檔的「HTTPS 解密」頁面，確認「憑證」下方已顯示「系統已信任」，且最上方的「HTTPS 解密」開關處於開啟狀態，最後點擊右上角 ✓ 儲存。現在即可開啟 YouTube 測試字幕。

### 4. 在 YouTube 中選擇字幕語言

連上 Shadowrocket，在 YouTube App 開啟一部含有原始字幕的影片。輕點影片畫面，點擊齒輪圖示 →「字幕」：

1. 先選擇原文軌並播放幾秒，確認原文字幕正常顯示；
2. 再次進入「字幕」→「自動翻譯」，選擇想觀看的目標語言。

> [!TIP]
> 模組選單語言與 YouTube 翻譯目標語言彼此獨立。例如，即使安裝了繁體中文版模組，仍可在 YouTube 中選擇英文、日文或其他語言。預設僅顯示譯文。

### 5. 調整雙語、字級、換行與通知

點擊底欄「設定檔」→「模組」，在頁面下方的模組清單點擊 **YT AutoTrans Enhanced** 名稱（見下圖紅框）。

<a href="images/06-module-name.jpg"><img src="images/06-module-name.jpg" width="450" alt="模組清單與底部導覽列，紅框標示要點擊的模組名稱"></a>

選單會在該模組上方彈出。點擊最下方帶齒輪圖示的 **「編輯參數」**（見下圖紅框）。若選單頂端顯示「停用模組」，代表模組目前已處於啟用狀態。

<a href="images/06-options-menu.jpg"><img src="images/06-options-menu.jpg" width="450" alt="所選模組上方彈出完整選單，紅框標示最下方的編輯參數"></a>

#### 字幕顯示與通知

修改下表參數並儲存後，請重新開啟影片並再次選擇字幕語言使其生效：

| 參數 | 預設值 | 說明 |
| --- | --- | --- |
| 雙語字幕 | 關 | 關閉時僅顯示譯文；開啟後同時顯示雙語（上行譯文、下行原文）。 |
| 譯文字級 | 100 | 可輸入 75～200，100 為預設大小。 |
| 原文字級 | 100 | 同樣可輸入 75～200，僅在雙語模式下生效。 |
| 譯文每行字數 | 0 | 0 表示依螢幕寬度自動換行；輸入 1～200 可指定每行字元上限（含空格與標點）。 |
| 原文每行字數 | 0 | 單獨控制原文換行，規則同譯文。 |
| 翻譯中系統通知 | 開 | 等候超過 0.5 秒仍未完成時推播系統通知（須在 iOS 中允許 Shadowrocket 通知）；關閉後不影響正常翻譯。 |
| 翻譯錯誤通知 | 開 | 預設 Google 翻譯與第三方服務都會回報最終失敗的原因，包括部分字幕缺失。同一影片的相同錯誤在一分鐘內僅提醒一次。 |

例如：開啟「雙語字幕」，將「譯文字級」設為 **125**、「原文字級」設為 **85**，兩項每行字數保留 **0**，即可讓譯文更醒目且依螢幕自動換行。

#### 使用自己的翻譯帳戶

預設使用 Google，無需填寫金鑰。若要切換服務，請在「編輯參數」開啟 **啟用第三方API**，然後在 **翻譯服務（編號）** 填入一個數字。

| 編號 | 服務商 | 要填寫的參數 |
| --- | --- | --- |
| `1` | 微軟 Azure Translator | 在「微軟金鑰」填入資源金鑰。區域資源或多服務資源也要在「微軟區域」填入資源所在地區，例如 `eastasia`。全域單一服務資源可保留預設區域值 `-`。 |
| `2` | DeepL API | 在「DeepL金鑰」填入 API 金鑰。模組會依金鑰自動選擇 Free 或 Pro 端點。 |
| `3` | 有道智雲 | 在「有道應用ID」及「有道應用密鑰」填入同一個翻譯應用程式的 ID 與密鑰。 |
| `4` | 自訂 AI 翻譯 | 在「AI 端點位址」填入服務商的 HTTPS Base URL（例如以 `/v1` 結尾），也可填寫完整的 `/chat/completions` 位址。在「AI 金鑰」填入該服務商的 API Key，在「AI 模型名稱」填入控制台顯示的模型 ID。 |

選擇 `4` 時，請使用支援 OpenAI 相容 Chat Completions 的聊天模型，例如透過阿里雲百煉使用的通用千問模型。來源與目標語言取自 YouTube；模型會收到字幕文字，指定的端點會收到 AI 金鑰。請使用你信任的服務商位址。

請允許 iOS 顯示 Shadowrocket 通知。使用新設定實際翻譯字幕後，首次成功會收到結果通知。可在「編輯參數」關閉「翻譯錯誤通知」。

Google 依字幕文字的 URL 編碼長度分批，其他服務每批最多 32 句。Google 的新翻譯與補譯合計最多同時處理 4 批。其他服務依尚未完成的批數及實測耗時調整新翻譯的並行數，起始最多 16 路，依回應情況增減，最高 32 路，另保留 1 路補譯，每次回應腳本從啟動起最多等候 6.5 秒收取譯文，模組逾時設為 7 秒，為 7.5 秒上限預留回傳時間。屆時仍有缺句會回傳可重試狀態（HTTP 503）。是否自動重試由播放器決定。整條字幕軌完成前，播放器不會收到部分字幕。

播放器重試時會沿用已快取的譯文。上一輪仍在執行時，兩次請求共用進度；若上一輪已中斷，則接續處理缺句。對已送出但結果未知的批次，短暫等候後最多自動重送一次。服務商可能已對第一次請求計費。自訂 AI 也能在本機修正五位數字幕編號的一處抄寫錯誤，能唯一對應的譯文會直接保留。

補譯會依缺句數與實測耗時估算，時間不足時留待重試。譯文寫入並讀回快取後才計為完成。AI 批次日誌的 `absentIds`、`emptyIds`、`conflictIds` 分別統計缺少的編號、僅有空譯文的編號及譯文衝突的編號。`unknownRows` 和 `duplicateRows` 統計無法辨識編號與重複編號的回傳項目。`correctedIds` 統計經本機更正並採用的編號。

例如，已儲存微軟與 DeepL 的金鑰時，將編號從 `1` 改為 `2`，儲存後重新開啟影片，再選一次字幕語言，即可改用 DeepL。關閉總開關即可恢復 Google。模組每次只呼叫選定的服務，用量及費用依該帳戶的方案計算。分享設定檔或參數截圖前，請移除金鑰。

### 常見問題與排解

- **原文字幕也無法顯示，或提示「載入字幕時發生錯誤」**：請先改用另一部確認帶有原始字幕的影片驗證。
- **原文字幕正常，自動翻譯失敗**：返回目前設定檔檢查「HTTPS 解密」與憑證信任狀態。若同時啟用了多個會改寫 YouTube 字幕的模組，請暫時只啟用本模組，並以同一部影片複測。
- **修改參數後沒有變化**：儲存參數後須重新開啟影片，並再次選擇目標字幕語言。需要更新版本時，可在「設定檔 → 模組」中點擊「更新模組」。
- **腳本網址已顯示下載，但不確定是否生效**：下載狀態僅代表 Shadowrocket 已取得腳本檔案，實際效果仍須在 YouTube 播放器中播放影片驗證。

本專案沿用 CyberDoctor2023 的字幕請求、解析與翻譯流程，並為 Shadowrocket 提供在地化參數選單、獨立字級與每行字數設定，以及可關閉的等候通知。[上游專案](https://github.com/CyberDoctor2023/yt-autotrans) · [第三方聲明](../THIRD_PARTY_NOTICES.md)

---

<a name="en-us"></a>

## ENGLISH

[简体中文](#zh-hans) · [繁體中文](#zh-hant) · **ENGLISH**

This guide walks you through enabling auto-translated captions in the YouTube app on iPhone using Shadowrocket. In the screenshots, **red boxes** highlight where to tap and **blue checkmarks** indicate active or enabled items. Some screenshots use a dashed line to separate the main page content from the bottom tab bar so you can orient yourself easily.

> [!NOTE]
> The screenshots show Shadowrocket’s Simplified Chinese UI, but every button position, icon, and menu layout is identical in English.

### 1. Import and Enable the Module

Long-press and copy the [English module URL](https://raw.githubusercontent.com/Etern17y1337/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.en-us.sgmodule). Open Shadowrocket, tap **Config** (second tab from the left on the bottom bar), then tap **Modules** (below **Wi-Fi Upload**).

<img src="images/01-config-nav.jpg" width="450" alt="Tap Config on the bottom bar, then tap Modules in the list (both highlighted in red)">

On the **Modules** screen, tap **＋** in the upper-right corner, paste the URL, and download the module. Find **YT AutoTrans Enhanced** in the list below and verify that a blue checkmark appears on the right; if not, tap the module name to enable it. Enable only one language edition—the edition only controls the language of the **Edit Parameters** menu.

<img src="images/02-module.jpg" width="450" alt="The plus button in the upper right of the Modules screen and the downloaded module row to verify">

### 2. Open HTTPS Decryption for Your Active Config

Tap **Config** (second tab from the left) and locate **Local Files** under **Test Rule**. **Find the active configuration row marked with a blue checkmark, then tap the blue ⓘ icon on the far right of that same row.** (In the screenshot it is the first row, though its position may vary on your device. An orange dot on the left indicates the default config.)

<a href="images/03-active-config-page.jpg"><img src="images/03-active-config-page.jpg" width="500" alt="Overview of the Config screen with red boxes on the Config tab and the info icon next to the active local file"></a>

Tapping **ⓘ** opens the configuration detail screen. Scroll past **General**, **Rules**, and the rewrite options until you see the three rows **Local Mapping**, **HTTPS Decryption**, and **Script**, then tap **HTTPS Decryption** in the middle. (The screenshot below shows the section from **General** down to **Proxy Group** along with the bottom bar.)

<img src="images/04-https-menu.jpg" width="450" alt="Config detail screen highlighting HTTPS Decryption between Local Mapping and Script">

<a name="en-us-https-decryption"></a>

### 3. Configure HTTPS Decryption

> [!WARNING]
> **Understand certificate risks before enabling**
>
> - **Who can see what?** Trusting a root CA certificate allows your iPhone to accept website certificates signed by that CA’s private key. When HTTPS Decryption is enabled and traffic routes through Shadowrocket, Shadowrocket can read or modify HTTPS traffic for matching hostnames. Anyone who holds your CA private key and can intercept your network traffic could also impersonate websites.
> - **What data does this module touch?** This module only adds `www.youtube.com` to the decryption list, matches `/api/timedtext`, and sends caption text to Google by default or to the translation provider you select when the third-party API is enabled. Decryption applies per hostname—your main config or other modules may add other hosts as well. Always review the hostname list and avoid adding global wildcards.
> - **Which certificate should you trust?** Set this up only on your own device and trust only the CA certificate you just generated in Shadowrocket after verifying its name. Never install shared root certificates from chat groups, cloud drives, or tutorial authors. Keep your CA private key, exported files containing the private key, and export passwords secure. If helping someone else, explain these implications first so they can make an informed choice.
> - **How to revoke trust?** You can disable **HTTPS Decryption** in Shadowrocket and save at any time. To revoke iOS trust, go to **Settings → General → About → Certificate Trust Settings** and toggle the certificate off. To remove the installed profile completely, go to **Settings → General → VPN & Device Management**, select your Shadowrocket profile, and remove it. Reference: [Apple Certificate Trust Guide](https://support.apple.com/en-us/102390) · [Apple Profile Management Guide](https://support.apple.com/en-us/guide/iphone/iph6c493b19/ios)

This step allows the caption script to process YouTube’s HTTPS caption requests. On the **HTTPS Decryption** screen, work from top to bottom:

1. **Turn on HTTPS Decryption.** Toggle the top switch (**HTTPS Decryption**) on until it turns blue. Leave the separate **HTTP/2 MitM** switch below it off.
2. **Verify `www.youtube.com` under Hostname.** If the row marked by the arrow is already present, skip to Step 3. If it is missing, enter `www.youtube.com` in the input field next to the green **＋**, tap **＋** to add it, and confirm it appears as its own entry (enter only the hostname without `https://` or any path; the red **−** on the left deletes an entry).
3. **Check Certificate status.** Scroll to **Certificate Authority → Certificate**. If it already says trusted by the system, continue to Step 4. If this is your first time—or if it shows **None** or **Not Trusted**—complete the [certificate installation and trust steps](#en-us-certificate-trust) below first.
4. **Tap ✓ in the upper right to save.** Return to Shadowrocket’s home screen, connect, and reopen a video in YouTube to select an auto-translate language and verify that the new setting works.

<img src="images/05-youtube-host.jpg" width="450" alt="Red box and arrow pointing to www.youtube.com, red circle on the green plus button, and checkmark in the top right to save">

<a name="en-us-certificate-trust"></a>

#### First-Time Setup: Install and Trust the Certificate on iPhone

**Locate the Certificate entry.** Scroll down past the hostname list on Shadowrocket’s **HTTPS Decryption** screen to find **Certificate Authority**, then check the subtitle under **Certificate**:

- **None**: Tap **Certificate** (red box) and start at Step ①.
- **Not Trusted**: Tap in to verify your existing certificate, then continue from Step ②.
- **Trusted**: No reinstallation needed—simply tap **✓** in the upper right to save.

*Always trust only a certificate you generated yourself on this iPhone.*

<a href="images/ca-entry.jpg"><img src="images/ca-entry.jpg" width="450" alt="HTTPS Decryption screen highlighting the Certificate entry below the hostname list"></a>

*The screenshot above shows a first-time setup with no certificate yet. After installing and trusting the certificate, return here to enable the top HTTPS Decryption switch and save.*

**① Generate a CA certificate in Shadowrocket.** Tap **Generate New CA Certificate** near the top of the **Certificate** screen, then tap the blue confirmation button that appears at the bottom (the two red boxes show both taps in order).

<a href="images/ca-generate-page.jpg"><img src="images/ca-generate-page.jpg" width="450" alt="Generate New CA Certificate option at the top and blue confirmation button at the bottom highlighted in red"></a>

**② Tap Install Certificate.** You will find it right below **Delete CA Certificate**. Note the certificate name at the top of the screen so you can verify it in iOS Settings later. Seeing **Not Trusted** at this stage is normal.

<img src="images/ca-install.jpg" width="420" alt="Certificate action menu with Install Certificate highlighted in red">

**③ Allow the profile download.** iOS will prompt whether to allow `localhost` to download a configuration profile. Tap **Allow** in the lower right, then return to your Home Screen and open the **Settings** app.

<img src="images/ca-allow.jpg" width="420" alt="Prompt asking to allow localhost to download a configuration profile, with Allow highlighted in red">

**④ Install the profile in iOS Settings.** Near the top of **Settings** (below your Apple Account), tap **Profile Downloaded**. Verify that the name matches your Shadowrocket certificate, tap **Install** in the upper right, enter your iPhone passcode, and finish installing. If more than 8 minutes pass before installation, iOS discards the download—return to Step ② to download it again. [Apple Profile Installation Guide](https://support.apple.com/en-us/102400)

**⑤ Enable full trust for the root certificate.** Return to the **Settings** home screen and go to **General → About → Certificate Trust Settings** (scroll near the bottom). Under **Enable Full Trust for Root Certificates**, find the Shadowrocket certificate matching the name from Step ②, toggle it on, and confirm. If it does not appear, go back to Step ④ to ensure the profile was installed. [Apple Certificate Trust Guide](https://support.apple.com/en-us/102390)

**⑥ Verify and save in Shadowrocket.** Reopen **HTTPS Decryption** for your active config, confirm that **Certificate** now shows as trusted by the system and that the top **HTTPS Decryption** switch is on, then tap **✓** in the upper right to save. You are now ready to test captions in YouTube.

### 4. Select Caption Language in YouTube

Connect Shadowrocket and open a video with existing captions in the YouTube app. Tap the video, then tap the gear icon **⚙ → Captions**:

1. Select the original caption track first and play for a few seconds to confirm original captions appear.
2. Open **Captions → Auto-translate** again and choose your desired target language.

> [!TIP]
> The module’s menu language is independent of YouTube’s caption language—for example, you can use the English module while translating YouTube captions into Japanese, Spanish, or Chinese. By default, only the translation is shown.

### 5. Customize Bilingual Mode, Size, Line Length, and Notifications

Tap **Config → Modules** on the bottom bar, then tap the **YT AutoTrans Enhanced** module name in the list (red box below).

<a href="images/06-module-name.jpg"><img src="images/06-module-name.jpg" width="450" alt="Modules list and bottom bar with the module name highlighted in red"></a>

A pop-up menu appears above the module. Tap **Edit Parameters** (with the gear icon at the bottom of the menu, red box below). Seeing **Disable Module** at the top of the menu confirms that the module is currently enabled.

<a href="images/06-options-menu.jpg"><img src="images/06-options-menu.jpg" width="450" alt="Module pop-up menu highlighting Edit Parameters at the bottom"></a>

#### Caption display and notifications

After changing any parameters below and saving, reopen the video and select the caption language again for the changes to take effect:

| Parameter | Default | Description |
| --- | --- | --- |
| Bilingual captions | Off | Off shows translation only; On shows bilingual captions (translation on top, original below). |
| Translation size | 100 | Accepts 75–200 (100 is the default size). |
| Original text size | 100 | Accepts 75–200; applies in bilingual mode only. |
| Translation characters per line | 0 | 0 wraps automatically to screen width; 1–200 caps line length (spaces and punctuation included). |
| Original characters per line | 0 | Controls original caption wrapping independently using the same rules. |
| Translation loading notification | On | Sends a notification if translation is still pending after 0.5 seconds (requires iOS notification permission). Translation still works when turned off. |
| Translation error notifications | On | Reports failures for Google and third-party services, including missing captions. Repeated errors of the same kind on a video are muted for one minute. |

For example, enable **Bilingual captions**, set **Translation size** to **125** and **Original text size** to **85**, and leave both line lengths at **0** for a more prominent translation that wraps naturally to your screen.

#### Use your own translation account

Google Translate works by default without an API key. To switch providers, open **Edit Parameters**, turn on **Enable third-party API**, and enter one number in **Translation provider (number)**.

| Number | Provider | Fields to fill in |
| --- | --- | --- |
| `1` | Microsoft Azure Translator | Enter the resource key in **Microsoft key**. For a regional or multi-service resource, set **Microsoft region** to its Azure region, such as `eastasia`. For a global single-service resource, leave the region at its default (`-`). |
| `2` | DeepL API | Enter your API key in **DeepL key**. The module selects the Free or Pro endpoint from the key. |
| `3` | Youdao | Enter the ID and secret from the same translation application in **Youdao app ID** and **Youdao app secret**. |
| `4` | Custom AI translation | Set **AI base URL** to the provider’s HTTPS base URL (often ending in `/v1`) or its full `/chat/completions` endpoint. Enter the provider’s key in **AI API key** and the model ID from its console in **AI model name**. |

For option `4`, use a chat model with an OpenAI-compatible Chat Completions endpoint, such as a general-purpose Qwen chat model on Alibaba Cloud Model Studio. YouTube supplies the source and target languages. The endpoint you enter receives the captions and your AI key, so use a provider you trust.

Allow Shadowrocket notifications in iOS Settings. The first successful caption translation with a new provider configuration triggers a result notification. To mute failures, turn off **Translation error notifications** in **Edit Parameters**.

Google batches cues by the length of their URL-encoded text. Other providers translate up to 32 cues per batch. Google runs up to four batches at once, including repairs. Other providers use the remaining batch count and observed response times to choose concurrency. Fresh concurrency starts at up to 16 and adapts to response times, up to 32, plus one repair request. The script allows 6.5 seconds from entry for translations and sets a seven-second module timeout, leaving headroom under the 7.5-second limit. If cues are missing at the deadline, it returns HTTP 503. The player decides whether to retry. The player receives captions only when every cue has a translation.

Player retries reuse cached translations. Overlapping requests share progress. After an interruption, the next request resumes missing cues. A batch sent without a confirmed result can be resubmitted once after a short grace period. The provider may already have billed the original attempt. Custom AI also corrects single edits in five-digit cue IDs locally whenever the match is unique.

Repair timing uses the cue count and observed latency. Repairs that need more time are deferred until a retry. Cues count as complete after the module writes and reads back the cache. In AI batch logs, `absentIds`, `emptyIds` and `conflictIds` count expected IDs with no matching row, only empty translations or conflicting translations, respectively. `unknownRows` and `duplicateRows` count returned rows with unrecognized or repeated IDs. `correctedIds` counts locally corrected IDs with an accepted translation.

For example, if you have saved both Microsoft and DeepL keys, change `1` to `2`, save, reopen the video, and select the caption language again to use DeepL. Turn the switch off to return to Google. Only the selected provider receives translation requests. Its account quotas and pricing apply. Remove credentials before sharing a configuration or a screenshot of these fields.

### Troubleshooting

- **No original captions appear, or the player shows "Error loading captions"**: Test with another video that is known to have working original captions.
- **Original captions work, but auto-translation fails**: Re-check **HTTPS Decryption** and certificate trust in your active configuration. If you have multiple modules that rewrite YouTube captions, temporarily keep only this module enabled and retest on the same video.
- **Parameter changes did not take effect**: After saving, reopen the video and select the target caption language again. To update the module, go to **Config → Modules → Update Modules**.
- **The script URL shows as downloaded**: Download status only confirms that Shadowrocket fetched the script file—verify actual translation inside the YouTube player.

This project builds on CyberDoctor2023’s caption request, parsing, and translation workflow, adding localized Shadowrocket parameter menus, independent font size and line-length controls, and an optional loading notification. [Upstream project](https://github.com/CyberDoctor2023/yt-autotrans) · [Third-party notices](../THIRD_PARTY_NOTICES.md)
