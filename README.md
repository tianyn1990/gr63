# 63　｜　乔治·拉塞尔影像集

[**进入在线放映厅**](https://tianyn1990.github.io/gr63/)　 · 　[完整收藏包 · 1.02 GB](https://github.com/tianyn1990/gr63/releases/download/v1.0.0/George-Russell-63.zip)　 · 　[只看 1080p · 477 MB](https://github.com/tianyn1990/gr63/releases/download/v1.0.0/63.mp4)　 · 　[随身版 · 85 MB](https://github.com/tianyn1990/gr63/releases/download/v1.0.0/63-Mobile.mp4)

[![乔治·拉塞尔影像集，打开最初的 12 页选片手册](Docs/Cover.png)](Docs/GR63.pdf)

> 乔治第一次在现场看 F1，站在银石 Copse 弯外。  
> 十五年后，他拿到主场杆位。  
> 再看一遍他右转的那几秒，试着把目光从赛车移到左边的看台。

## 给看台上的你

在[网页](https://tianyn1990.github.io/gr63/)直接播放五部短片，也可以试听配乐、玩[六站原声问答](https://tianyn1990.github.io/gr63/Book/Radio.html)，或填写[银石纪念票](https://tianyn1990.github.io/gr63/Book/Copse.html)。前四部可在 720p 与 1080p 之间切换，第五部为 1080p 竖屏。

离线观看请打开 [v1.0.0 车迷收藏](https://github.com/tianyn1990/gr63/releases/tag/v1.0.0)，下载 **George-Russell-63.zip** 并完整解压。

- 想从头看，打开 **63.mp4**。全片五分钟，1920 × 1080，50 帧每秒，含五个章节。
- 想选片，用浏览器打开 **63.html**。五部短片可以连播，也可以跳到某一刻，展开手记查原片和出处。
- 想带在身边，单独保存 **63-Mobile.mp4**。随身版与横屏合辑的剪辑相同。
- 想翻翻当初的想法，打开 [十二页选片手册](Docs/GR63.pdf)。手册记录的是提案，最终顺序和选材以成片为准。

| 合辑起点 | 独立短片 | 时长 | 留意这一刻 |
| --- | --- | ---: | --- |
| 00:00 | [弯外的男孩](https://tianyn1990.github.io/gr63/#01) | 96 秒 | 银石杆位圈速 1:25.819 之后，铃鹿还有一位小车迷。 |
| 01:36 | [二号弯](https://tianyn1990.github.io/gr63/#02) | 63 秒 | 当记者问第一通电话打给谁，等他把问题听第二遍。 |
| 02:39 | [他听了一星期的歌](https://tianyn1990.github.io/gr63/#03) | 51 秒 | 把卡丁车时代的笑和圣保罗的笑放在一起。 |
| 03:30 | [这一圈，先别放歌](https://tianyn1990.github.io/gr63/#04) | 45 秒 | 戴上耳机，从斯帕的雨声一路听到新加坡。 |
| 04:15 | [乔治语听力考试](https://tianyn1990.github.io/gr63/#05) | 45 秒 | 最后两秒，等他从梗图里抬起头。 |

## 把最后一个位置留给你

解压后，在 **Book** 里打开 **Radio.html** 挑战六站原声，答完可打印纪念卡。**Copse.html** 可以写下你开始等 63 号出场的那一刻。内容仅在本页显示，关掉之前记得保存为 PDF。

[手臂张开以后 · A4 三折](George-Russell-63/Book/Arms.pdf)　 · 　[Gold Dust · 双面封套](George-Russell-63/Book/Gold-Dust.pdf)　 · 　[银石纪念票](George-Russell-63/Book/Copse.pdf)

**Films** 收录五部独立短片，末篇另做了竖屏版。**Extras** 还收着三集单题、两首原创配乐与随身版。**Index** 保留[逐段时间表](George-Russell-63/Index/Feature.csv)、[史料索引](George-Russell-63/Index/References.csv)和[电台出处](George-Russell-63/Index/Radio.csv)。

## 存档

非官方、非商业车迷作品。影像、音乐和录音的权利归各自权利人，引用与剪辑说明见放映厅。本站与车手、车队、Formula 1 及唱片公司无隶属关系。

Git 主分支保存放映厅文件、纪念品、索引和提案。十个视频文件随完整收藏包保存于 Release。GitHub 的 **Code → Download ZIP** 和自动生成的 **Source code** 压缩包不含视频。完整包共 33 个文件，使用 [SHA256SUMS.txt](SHA256SUMS.txt) 核对下载文件，或在解压目录里用 [FILES.sha256](FILES.sha256) 逐个核对。

## 网页构建

GitHub Pages 通过 [.github/workflows/pages.yml](.github/workflows/pages.yml) 部署。构建时核对 v1.0.0 完整包摘要，再提取并校验站点需要的九个视频。720p 单片直接截取横屏合辑中按章节对齐的 H.264 视频流，配回各自原始单片的 AAC 音轨。1080p 单片保持原文件。完整的 1080p 合辑从 Release 下载。

本地复核需要 Python 3.9+、FFmpeg 和 ffprobe。先把完整包下载到项目根目录，再运行下方命令。输出目录须为新目录。

```sh
python3 web/build.py George-Russell-63.zip _site
```
