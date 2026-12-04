# YT AutoTrans Enhanced for Shadowrocket

**简体中文** · [繁體中文](./README.zh-Hant.md) · [English (US)](./README.en-us.md)

在 iPhone 或 iPad 的 YouTube App 里播放视频时，用 Shadowrocket 翻译已有的字幕轨。默认只显示你在 YouTube 选定的译文，也可以把译文放在上方、原文放在下方。本模块基于 CyberDoctor2023 的 Surge 项目 **YT AutoTrans Error**。[上游项目](https://github.com/CyberDoctor2023/yt-autotrans)

## 安装与首次使用

1. 复制下方的简体中文模块地址。模块语言决定小火箭里「编辑参数」的文字；字幕目标语言在 YouTube 里选。
2. 打开 **Shadowrocket → 配置 → 模块 → ＋**，粘贴地址并下载，勾选新模块。如果装过旧版或其他语言版，只启用其中一个。请求脚本和响应脚本会自动下载。
3. 在**当前使用的配置**中打开 **HTTPS 解密**，确认小火箭证书显示「系统已信任」。模块会把 `www.youtube.com` 加入解密范围。如果证书尚未安装，先在「HTTPS 解密 → 证书」中生成并安装自己的证书，再到 **iOS 设置 → 通用 → 关于本机 → 证书信任设置** 启用完全信任。
4. 连接小火箭，打开 YouTube，播放一段有字幕的视频。点 **⚙ → 字幕 → 自动翻译**，选择目标语言（例如中文〔简体〕）。视频需要有可用的原始字幕轨。
   
```text
https://raw.githubusercontent.com/Etern17y-maker/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.zh-Hans.sgmodule
```

## 调整字幕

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

## 字幕没有出现时

先用同一视频测试原文字幕。原文能显示而自动翻译失败时，检查当前配置的 HTTPS 解密、证书信任，以及是否有其他模块同时改写 `/api/timedtext`。更新可在 **配置 → 模块 → 更新模块** 中完成。若旧安装地址含 `Layout`，请用上方新地址重新导入一次。

## 上游与本项目的分工

- **上游**由 CyberDoctor2023 开发，针对 iOS YouTube 自动翻译字幕请求可能返回 HTTP 429 的问题。它记录所选目标语言，重定向以取得原始字幕，将字幕文本发往 Google 翻译接口，再把译文交回播放器。请求重定向、字幕解析、分批翻译、缓存、重试，以及原有的单语和双语模式，都来自上游。[原项目说明](https://github.com/CyberDoctor2023/yt-autotrans#中文)
- **本项目**直接引用上游请求脚本；仓库中的响应脚本由上游响应脚本修改而来。Shadowrocket 版提供三种语言的参数菜单、译文与原文独立字号和行长，以及可关闭的翻译等待通知。[上游请求脚本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) · [上游响应脚本](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) · [本版响应脚本](./yt_autotrans_ios.js)
