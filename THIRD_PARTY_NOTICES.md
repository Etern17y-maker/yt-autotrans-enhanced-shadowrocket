# Third-party notices

## CyberDoctor2023/yt-autotrans

The Shadowrocket adaptation is based on **YT AutoTrans Error** by **CyberDoctor2023**. The upstream README identifies the license as MIT. [Upstream repository](https://github.com/CyberDoctor2023/yt-autotrans) · [Upstream license badge](https://github.com/CyberDoctor2023/yt-autotrans/blob/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18/README.md#L7)

| Component | How this project uses it |
| --- | --- |
| [Upstream request script](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_request.js) | The Shadowrocket modules load it directly from upstream to handle caption requests. |
| [Upstream response script](https://github.com/CyberDoctor2023/yt-autotrans/blob/main/yt_autotrans_response.js) | The distributed [iOS response script](./yt_autotrans_ios.js) adapts its subtitle parsing, translation, caching, and retry logic. |

Etern17y-maker also licenses the original contributions to this adaptation under MIT, including the localized parameter menus, independent caption sizing and wrapping, and optional translation-loading notifications. [Project license](./LICENSE)

## MIT License for the upstream software

Upstream author: CyberDoctor2023

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
