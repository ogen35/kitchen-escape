# 今日沽清 · 后厨大逃亡

今晚的招牌菜是你。七号桌刚点了五道菜，厨房里就有五位客人准备开溜。

**[打开游戏](https://ogen35.github.io/kitchen-escape/)**　·　[下载 Windows x64 离线版](https://github.com/ogen35/kitchen-escape/releases/download/v1.2.0/KitchenEscape-Windows-x64.zip)　·　[下载单文件网页版](https://github.com/ogen35/kitchen-escape/releases/download/v1.2.0/KitchenEscape.html)

用电脑浏览器打开即可游玩，无需登录。按 A / D 选菜，空格开始，P 暂停查看操作。Windows 版请先完整解压，再运行 `KitchenEscape.exe`。

![一条金背红尾的鲈鱼从盘子里跳起](share.jpg)

## 1.2.0 · 五份夜宵

每道菜首次通关后，在点菜单选中它按 E 切换夜宵。两套记录独立，共 30 星。按 C 打开相册。运行 npm ci 后可用 npm run package:win 构建便携版，npm test 和 npm run test:release 分别执行逻辑与发行检查。

## 开席

单人、简体中文，适合键盘或标准映射手柄。五道菜都可以直接选。第一次玩建议从鲈鱼开始，听见打票声也别急着动，等师傅转身再按住空格。进游戏后可随时按 P 看本关提示。

| 晚市菜单 | 出逃办法 | 专属挑战 |
| --- | --- | --- |
| 壹　清蒸鲈鱼 | A / D 扭身，W 小扑腾，按住空格瞄准后松开。停稳可以装死，被抓后连按空格挣脱。盯住湿度，顺着地沟箭头逃走。 | 全程没被抓 |
| 贰　白灼虾 | 颠锅时松开空格，借蒸汽登高。W 爬行，A / D 转向或点按纠偏，蓄力时 W / S 调角度。加热到 80° 时弹向喷淋头，搭送餐车。 | 命中颠锅节拍 |
| 叁　白切鸡 | A / D 助跑，按空格起跳。长按空格滑翔，穿过蒸汽向上飞。等笼盖抬起再过。 | 找齐三张金单 |
| 肆　避风塘炒蟹 | W A S D 移动、推箱。把货箱推到地秤上，穿过闸门。Z 撤回，H 提示下一步。冰面会让箱子滑行。 | 找齐三张金单 |
| 伍　金牌乳猪 | 点按 A / D 换道，空格跳横杆，S 低头过门帘，按住 W 加速。连吃铜钱可以充能抵挡碰撞。 | 找齐三张金单 |

每关有出逃、专属挑战、限时三颗星，支持分次补星。限时目标分别为 26、48、36、90、68 秒。通关五关后可用 G 看码头合影，T 进入连台挑战。连台重开会累计时间，离开选菜则结束这一轮。

| 通用操作 | 键盘 | 标准手柄 |
| --- | --- | --- |
| 选菜和移动 | 方向键或 W A S D | 十字键或左摇杆 |
| 确认、蓄力、起跳 | 空格或回车 | A |
| 暂停、继续 | P | Start |
| 暂停、返回 | Esc | B |
| 整关重开、回检查点 | R、退格键 | View、LB |
| 设置、全屏 | Q、F11 | RB、设置中的全屏选项 |
| 声音、配乐 | M、N | LT、RT |
| 撤回、提示 | Z、H | X、Y |
| 合影、连台挑战 | G、T | 菜单中的 X、Y |

设置里可降低画面精度、减少晃动或开启舒缓模式。舒缓模式会放慢模拟速度，支持长按挣脱、油管自动纠偏与自动滑翔。保留出逃和专属挑战星，使用过舒缓模式的一局不更新竞速纪录或限时星。屏幕失焦或正在使用的手柄断开时游戏会暂停。

## 运行与构建

- Windows x64 离线包需要完整解压。保留相邻的 DLL、locales、resources 和许可文件，运行 KitchenEscape.exe。
- 单文件版可直接用电脑上的 Chrome 或 Edge 打开 KitchenEscape.html。浏览器与 Windows 版各自保存本地进度。隐私窗口或禁用本地存储可能导致记录丢失。
- 源码入口 index.html 使用 ES 模块，可在仓库根目录运行 `python -m http.server 8600 --bind 127.0.0.1`，再访问 [本地菜单](http://127.0.0.1:8600/)。运行游戏无需外部资源服务。

开发时使用 Windows x64、Node.js 24 和 npm。首次安装需要联网获取锁定的开发依赖及 Electron 运行库。构建后无需 Node.js。

```powershell
npm ci
npm start
npm run package:win
```

`dist/KitchenEscape/` 是 Windows 内容根目录，便携压缩包为 `dist/KitchenEscape-Windows-x64.zip`。另生成 `dist/KitchenEscape.html` 和 `dist/Steamworks/SteamConfig.html`。如只需要单文件网页版，运行 `npm run build:web`。发行包不含测试接口、浏览器测试框架和素材源文件。

## 自检

测试使用已安装的 Chrome，也可在 PowerShell 设置 `$env:CHROME_CHANNEL='msedge'`。原生测试会短暂打开单独的游戏窗口，在 .cache 中创建独立存档，运行期间请勿切换焦点。测试工具不会连接 Steam 或上传内容。

```powershell
npm test
npm run verify
npm run verify -- --prebuilt --live --performance
```

- `npm test` 检查关卡规则、解谜可达性、随机操作、记录迁移和手柄映射。
- `npm run verify` 顺次检查厨房物理与动画、立体声输出和过热音效、镜头、全流程、连台计时、虚拟手柄、版面、反复切关、运行中首次生成着色程序、显卡上下文恢复。再构建并测试两个离线成品及 SteamPipe 配置。加 `--source` 可只检查源码。
- `tests/release.mjs` 从开发版本录取操作，给实际安装包及单文件版发送相同的按键和可重复的绘制时钟。测试不改角色坐标、目标、分数或物理速度。
- `--live` 在原生窗口按实际显示时间执行输入并读出帧间隔，包含油管亮键响应。它不接管游戏时钟，动作结果可能随刷新率、卡顿和输入时机变化。单独运行 `npm run test:live` 前需先执行 `npm run test:release` 生成输入文件。
- `--performance` 单独测量浏览器 1920×1080 视口、三档精度、五个开场的短时表现。数据写在 .cache/perf.json。机器和显示刷新率会影响结果。

## 继续制作

| 文件 | 用途 |
| --- | --- |
| src/game.js | 实时时钟、第一和第二关厨房、角色、动作音效、配乐、小票界面、镜头 |
| src/service.js、pad.js | 五关名称与星级目标、设置、分段纪录和手柄操作 |
| src/flight.js、wharf.js、banquet.js | 后三关的规则、布局、物理和提示 |
| src/tea.js、cold.js、hall.js | 点心档、冷库与宴会厅的摄像机及场景 |
| src/art.js、light.js、cast.js、studio.js、crafts.js | 平涂、场景合批、角色模型与关节动作 |
| desktop/ | Windows 入口、本地协议、窗口和程序图标 |
| tools/、tests/ | 构建、宣传素材和回归检查 |

使用简明轮廓、有限色块和明确的动作节奏。让玩家先看见角色、下一步动作和危险，再发现窗外夜色、蒸汽、传菜口与码头细节。确保提示在静音时可读，避免只用颜色提示危险。

布置新场景时优先复用已有部件。鸡、蟹、猪可用 Blender 后台脚本重建。命令会更新 src/crafts.js，并在 .cache 下生成可编辑源文件。脚本使用独立的 Blender 进程。

```powershell
blender -b --factory-startup -t 6 --python-exit-code 1 --python tools/blender/kitchen.py -- --studio
```

发布素材默认写到 .cache/Steamworks。可用环境变量 MEDIA 指定目录。宣传片和媒体检查需要 FFmpeg、ffprobe 在 PATH 中，也可设置 FFMPEG 和 FFPROBE 为可执行文件路径。片段使用实机关卡、HUD 和本作的程序配乐。运行前确认有足够的空间储存帧序列。

```powershell
npm run artwork
npm run trailer
npm run test:media
```

运行 `npm run verify -- --media` 还会在回归后验证媒体尺寸和整段音视频解码。打包后可设置环境变量 `HANDOFF` 指向放有游戏、Steamworks 和发行手册的最终目录，执行 `node tests/handoff.mjs` 测试离线链接、播放器与版面。

### 画面与场景约定

五关使用同一套平涂方法。视觉参考固定为 [《捣蛋鹅》](https://goose.game/) 中用轮廓、固有色和肢体动作表现日常喜剧的办法。这里的角色、菜品、招牌、场景与酒店故事属于本作，项目没有引入参考游戏的资源。

- 一眼先读出主角和动作。用尾鳍、弓背、翅膀、蟹钳与倾身区分五位角色。缩小画面后，仍要能分辨落点、可通行处和阻挡物。
- 空间的丰富度来自前后景和服务流程。标志性的红、青绿和米白贯穿酒店。每段路用一个明显的地标，细节避开跳跃轨迹、机关和屏幕提示。
- 避免在轮廓里叠加纹理与高光。用手影、热气、反射、车轮和蒸笼动作提示下一步。加入新效果时，在选菜画面预热材质，并用 tests/shaders.mjs 检查实机路线。

## SteamPipe 与许可

将 Windows 目录和 Steamworks 目录并排放置。在 SteamConfig.html 输入自己的 AppID 和 Windows DepotID，先生成预演配置，确认文件清单后再选择上传构建。VDF 保存到 Steamworks 目录。程序入口为 `KitchenEscape.exe`。详见 [SteamPipe 上传文档](https://partner.steamgames.com/doc/sdk/uploading?l=schinese)。本工具不登录、不保存凭证、不设自动上线分支。未集成平台云存档、成就、排行榜或平台 DRM。

本项目基于 [ogen35/kitchen-escape](https://github.com/ogen35/kitchen-escape) 的两关版本扩展。第三方许可各自适用。Three.js r160 和 Noto Sans SC、Noto Serif SC 的许可保留在 vendor 目录。Windows 包附 Electron 与 Chromium 声明，单文件版内附渲染及字体许可。字体保留所需子集并改名为 KitchenText、KitchenSong。新增汉字时可按 tools/fonts.py 的说明从原始 TTF 重新生成。
