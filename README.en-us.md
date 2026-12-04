# YT AutoTrans Enhanced for Shadowrocket

[简体中文](./README.md) · [繁體中文](./README.zh-Hant.md) · **English (US)**

Translate an existing caption track in the YouTube app on iPhone or iPad using Shadowrocket. By default, you see only the translation in the language you chose in YouTube. Bilingual mode puts the translation above the original. This module adapts **YT AutoTrans Error**, a Surge project by CyberDoctor2023. [Upstream project](https://github.com/CyberDoctor2023/yt-autotrans)

## Install and play a video

1. Copy the English module URL below. The module language controls Shadowrocket’s parameter labels. Choose the caption translation language separately in YouTube.
2. Open **Shadowrocket → Config → Modules → ＋**, paste the URL, download the module, and enable it. If you have an older copy or another language edition, enable only one. Shadowrocket downloads the request and response scripts automatically.
3. Open your **active configuration**, enable **HTTPS Decryption**, and check that iOS trusts your Shadowrocket certificate. The module adds `www.youtube.com` to the decryption host list. If you have yet to install a certificate, generate and install your own from the certificate section in HTTPS Decryption. Then enable full trust under **iOS Settings → General → About → Certificate Trust Settings**.
4. Connect Shadowrocket and play a video with captions in YouTube. Tap **⚙ → Captions → Auto-translate** and select your target language. The video needs an available source caption track.

```text
https://raw.githubusercontent.com/Etern17y-maker/yt-autotrans-enhanced-shadowrocket/main/YT-AutoTrans-Shadowrocket.en-us.sgmodule
```

## Adjust the captions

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

## If captions do not appear

Try the original captions on the same video first. If those work but auto-translation fails, check HTTPS decryption and certificate trust for the active configuration. Also check whether another module rewrites `/api/timedtext`. Use **Config → Modules → Update Modules** to get updates. If your old install URL contains `Layout`, import the URL above once to switch to the current update path.

## Upstream credits

- **CyberDoctor2023’s upstream project** addresses HTTP 429 errors on YouTube’s iOS auto-translation requests. It records the selected language, redirects the request to obtain the original captions, sends caption text to Google Translate, and returns the translation to the player. The redirect, caption parser, batched translation, caching, retries, and original single-language and bilingual modes come from upstream. [Upstream documentation](https://github.com/CyberDoctor2023/yt-autotrans#english)
- **This Shadowrocket adaptation** loads the upstream request script directly and ships a modified copy of the upstream response script. It adds three parameter-menu languages, separate size and line-length settings for each language, and an optional translation-loading notification. [Upstream request script](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) · [Upstream response script](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) · [Adapted response script](./yt_autotrans_ios.js)
