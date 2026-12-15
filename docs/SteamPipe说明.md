# 今日沽清 · 后厨大逃亡　｜　发行交接

本目录包含商店素材、商店文案草案和离线配置生成器。尚未连接 Steam 账号，尚未上传构建或提交审核。

## 1　准备 Windows 内容

把两个 ZIP 解压到同一父目录。游戏目录中只放需要分发给玩家的 74 个文件。以下是需要确认的位置。

```text
父目录
├─ KitchenEscape
│  ├─ KitchenEscape.exe
│  ├─ locales
│  ├─ resources
│  │  └─ app.asar
│  └─ DLL、数据包及许可文件
└─ Steamworks
   ├─ SteamConfig.html
   ├─ Store、Library、Icons、Screenshots
   └─ 生成的 .vdf 文件
```

选用解压后的 Windows 游戏内容，避免把 ZIP、单文件网页、源码或宣传片放入 KitchenEscape。启动选项填 `KitchenEscape.exe`，对应 Windows 64 位。程序会在本机保存记录。当前 EXE 未做发行人数字签名，若后续签名，请重新打包并更新校验值。

## 2　生成配置

1. 由发行人在自己的 Steamworks 后台取得游戏的 AppID 和 Windows DepotID。核对所属游戏、操作系统、关联的包与启动选项。若尚未登记，先查看 [Steamworks 登记筹备](https://partner.steamgames.com/doc/gettingstarted/onboarding?l=schinese)。
2. 本地打开 [SteamConfig.html](SteamConfig.html)，填入两个编号，选择“预演”。下载的 `app_build_编号_preview.vdf` 移到与生成器同一层。这里无需也不接受密码。
3. 通过 Steamworks SDK 中的 SteamCMD，在自己的设备上登录有相应权限的构建账号。在 SteamCMD 提示符中使用 `run_app_build` 和加引号的 VDF 完整路径。先选 preview 文件。检查同级 SteamBuildOutput 中的日志和清单。预演标志为 1，不上传内容。参阅 [SteamPipe 构建与上传](https://partner.steamgames.com/doc/sdk/uploading?l=schinese)。
4. 核对无误后才在生成器中选择“上传构建”。此文件名以 `_upload.vdf` 结尾。用 SteamCMD 运行该配置会把应用内容上传到 Steam。两个配置均省略 SetLive。分支选择、测试与发布由发行人在后台完成。不要把登录信息写进项目、配置或命令历史。
5. 在自己的测试分支从 Steam 客户端全新安装并运行，检查首次启动、游戏内覆盖、手柄、Steam Input、全屏切换、断网运行、切分支更新与存档。准备送审时按后台核对清单选择正确构建。商店页和构建都需要审核，请参阅 [审核流程](https://partner.steamgames.com/doc/store/review_process?l=schinese)。

## 3　图片和视频

| 用途 | 文件 | 尺寸或格式 |
| --- | --- | --- |
| 商店标题、主图、小图、竖版 | Store/Header、Main、Small、Vertical | 920×430、1232×706、462×174、748×896 PNG |
| 商店背景 | Store/Background.png | 1438×810 |
| 库封面、标题 | Library/Capsule、Header | 600×900、920×430 PNG |
| 库主图及独立标志 | Library/Hero、Logo | 3840×1240、1280×626 透明标志 |
| 程序和社区图标 | Icons/kitchen.png、community.jpg | 512×512 PNG、184×184 JPG |
| 实机截图 | Screenshots | 13 张 1920×1080 PNG，带真实游戏界面 |
| 玩法宣传片与缩略图 | Gameplay.mp4、TrailerPreview.jpg | 34.2 秒，1920×1080，60 fps，H.264 与 AAC 立体声 |
| 社交分享和片尾 | Social.png、EndCard.png | 1200×630、1920×1080，避免作为游戏截图上传 |

按后台位置上传相应文件。尺寸及版式请核对 [商店图像](https://partner.steamgames.com/doc/store/assets/standard?l=schinese)、[库图像](https://partner.steamgames.com/doc/store/assets/libraryassets)、[图标](https://partner.steamgames.com/doc/store/assets/community?l=schinese) 及 [宣传片](https://partner.steamgames.com/doc/store/trailer?l=schinese)。库主图的左侧预留了叠放 Logo 的位置，保存前在多种客户端尺寸下预览。

## 4　送审备注草案

游戏为中文单人短篇，菜单的五行都可直接选择。A / D 选关，空格开始。Q 打开设置，第六项开启舒缓模式。P 暂停查看本关说明，Esc 返回选菜。五关都通关后，G 查看合影，T 开始连台挑战。画面中有烹饪追逐、颠锅、打滑和卡通食材被抓的表现。详情请按最终版本如实完成 [内容调查](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=schinese)，包括开发期生成式 AI 辅助的内容。

## 5　交给真实玩家的检查

先让玩家独立选关，观察第一次理解蓄力、第一次掉下油管、被笼盖拦下、推箱卡住和第一次看到布帘时的操作。第二轮再介绍舒缓模式。记录具体关卡、发生时刻、分辨率、操作设备和重现方式。默认不采集个人数据，反馈页只会把结果下载到玩家自己的设备。
