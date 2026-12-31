# 鲸小深桌宠

一个 Windows 桌面鲸鱼娘，会聊天、会出声、会记事，也可以帮你打开应用和操作电脑。

> 个人项目，非 DeepSeek 官方项目。使用 DeepSeek API、Edge TTS 等第三方服务。

<p align="center">
  <img src="assets/whale-girl-transparent.png" width="260" alt="鲸小深">
</p>

## 功能

- **桌面常驻**：透明窗口、置顶、拖动、托盘、全屏自动隐藏
- **文字聊天**：接入 DeepSeek，支持上下文、神经元记忆（相关记忆联想唤醒、常用变牢、久不用变淡；聊天自动记事，批量提取、每天限次、可关）、本地待办
- **语音**：
  - 快捷键单次语音输入
  - 热词待命：“鲸小深”/“小深”
  - **持续对话**：点麦克风后一直听，回答完自动继续
  - Edge TTS / DeepSeek TTS 语音回复
- **日程与提醒**：
  - 本地待办和定时提醒
  - 可选接入桌面「每日时刻」日程表（读取、提醒、完成、稍后、添加）
- **应用启动**：
  - 自动扫描开始菜单、桌面、UWP 和 Steam 入口
  - 说“打开微信”“打开 Steam”即可
- **电脑控制**：打开应用并核验前台窗口、打开 URL、读取/调节系统音量并读回确认、媒体键、锁屏、截图、最小化/检查窗口（需手动开启）
- **本地文档**：在“文档\鲸小深”本层查找 TXT / MD / DOCX，可按关键词、日期和正文线索筛选；可选择仅本地摘录，或经确认后发送给 DeepSeek 总结
- **桌面状态**：agent 状态、工作动画、摸头、拖拽、待机小动作
- **可选组件**：外部日程表桥接（不包含在仓库内）

## 环境要求

- Windows 10/11 x64
- Node.js 20+
- npm 10+
- DeepSeek API Key（聊天和云端语音需要）

## 快速开始

```bash
git clone https://github.com/Hank-zion/whale-girl-desktop-pet.git
cd whale-girl-desktop-pet
npm install
npm run dev
```

首次启动后：

1. 打开设置
2. 填入 DeepSeek API Key
3. 选择语音引擎（推荐 Edge TTS）
4. 按需开启麦克风、热词、持续对话和电脑控制

### 常用命令

```bash
npm run check      # JavaScript 语法检查
npm test           # 185 个单元测试
npm run dev        # 开发模式
npm run dist       # 打包 Windows x64 portable
```

打包产物在：

```text
release/
```

不会提交到 Git。

## 语音说明

### 单次语音

```text
Ctrl + Alt + V
```

录一句，自动结束，识别后发送。

### 持续对话

点击输入框左侧的麦克风按钮：

1. 直接说话，不需要每次喊唤醒词
2. 说完停顿约 1 秒自动断句
3. 识别并回复
4. 等她说完再自动继续听
5. 再点一次麦克风结束

也可以语音唤醒：

- “鲸小深，持续对话”
- “小深，我们聊聊”
- “鲸小深，开始聊天”
- “鲸小深，陪我聊聊”
- “鲸小深，一直聊”

也可以先喊“鲸小深”，等她说“我在”，再说“持续对话”。

语音唤醒需要“待命听鲸小深”处于开启状态。进入持续对话后，热词待命会自动暂停，避免抢麦克风。

也可以说：

- “结束对话”
- “退出连续对话”
- “先这样”
- “不聊了”
- “再见”
- “拜拜”

持续对话会：

- 自动暂停热词待命，避免抢麦克风
- 在语音播放期间停止录音，减少回声
- 在收起窗口、隐藏、休眠时自动结束

### 隐私提醒

持续对话和热词待命都会使用麦克风。语音会发送到 DeepSeek ASR 接口识别；回复语音可能发送到 Edge TTS 或 DeepSeek TTS。请根据自身情况决定是否开启。

### 本地唤醒（实验）

设置 → 连接与语音 → **Vosk 离线唤醒（实验）**。

开启后：

- 使用内置的 Vosk 中文小模型在本机识别，只监听“大肥鱼”
- 待机音频不上传云端
- 识别到唤醒词后进入持续对话
- 不再产生“每段人声都上传 ASR”的隐性费用

实现说明：

- 打包版使用 `src/vosk-wake/vosk-wake.exe` 和 `assets/vosk-model-small-cn-0.22/` 自带的离线组件，不依赖本机 Python
- 识别采用精确文本匹配、逐词置信度门槛（0.8）和二次确认，减少音乐和交谈中的误唤醒
- 独立唤醒组件缺失时，开发版会回退到 `python src/vosk-wake.py`；可用 `PET_VOSK_PYTHON` 指定 Python 解释器

限制：

- 唤醒词识别准确率取决于麦克风和环境噪声
- 本地识别期间会占用少量 CPU
- 识别不到时仍可点麦克风或按 `Ctrl + Alt + V`

## 应用扫描

设置 → 自定义应用：

- 自动扫描开始菜单、桌面、UWP 应用和 Steam 入口
- 支持 `.exe`、`.lnk`、UWP AppID、Steam URL
- 上限 500 个
- 也可以手动添加 `.exe`

扫描结果保存在本机：

```text
%APPDATA%\whale-girl-desktop-pet\apps.json
```

不会提交到仓库。

## 可选：每日时刻日程表

本项目**不包含**桌面「每日时刻」日程表。

如果本机桌面存在：

```text
Desktop\日程表\data.json
```

桌宠会尝试读取并桥接提醒。没有这个目录时，日程相关功能自动不可用，不影响其他功能。

## 数据与隐私

### 本地数据

保存位置：

```text
%APPDATA%\whale-girl-desktop-pet\
```

包括：

- `settings.json`：设置和加密后的 API Key
- `life.json`：亲密度、待办、偏好
- `memory.json`：神经元记忆（记忆节点 + 突触连接；旧版扁平格式会自动迁移，并保留 `facts` 镜像兼容旧版）
- `reminders.json`：提醒
- `apps.json`：本机应用列表
- `logs/`：运行日志
- `tts-cache/`：语音缓存

### 会上传的数据

根据功能不同，可能发送到第三方：

- 聊天内容 → DeepSeek API
- 语音片段 → DeepSeek ASR
- 回复文本 → Edge TTS 或 DeepSeek TTS

不会主动上传：

- API Key
- 本地应用列表
- 剪贴板
- 屏幕截图
- 日程数据

API Key 使用 Windows `safeStorage` 加密后保存在本机。

### 屏幕、剪贴板和电脑控制

以下能力需要用户主动开启，并且只在用户明确要求时使用：

- 读取当前前台应用名
- 读取剪贴板
- 截屏
- 打开应用/网址
- 锁屏、调音量、最小化窗口

电脑控制默认关闭。

## 构建

```bash
npm ci
npm run check
npm test
npm run dist
```

输出：

```text
release/WhaleGirl-Pet-<version>-Windows-x64.exe
release/win-unpacked/
```

项目使用 `electron-builder`，`npmRebuild: false`，依赖 `active-win` 的 N-API 预编译二进制。

`npm run dist` 会先调用 Windows 自带的 .NET Framework `csc.exe`，由 `src/pet-desktop.cs` 重新编译 `src/pet-desktop.exe` 桌面助手，再打包 portable exe。

## 测试

```bash
npm test
```

当前 **185 个测试**，覆盖动作解析、窗口与桌面控制核验、音量读回、请求规划、文档查找与总结、DeepSeek 请求和人格文本等。

UI 冒烟测试需要桌面环境：

```bash
npm run test:ui
```

## 项目结构

```text
src/
  main.js           Electron 主进程、窗口、IPC、托盘、提醒、应用扫描
  preload.js        安全的渲染进程桥
  renderer.js       聊天、语音、动画、待办、设置
  deepseek.js       DeepSeek 请求
  persona.js        人格与台词
  action-parser.js  本地语音/文字动作解析
  action-win.js     Windows 动作执行
  request-plan.js   自然语言请求规划与确认
  desktop-api.js    Windows 桌面助手的调用封装
  volume-control.js 系统音量操作与读回核验
  window-check.js   前台窗口与应用窗口核验
  report-files.js   本地文档读取
  report-search.js  本地文档查找
  report-docx.js    DOCX 文本提取
  report-summary.js 本地摘录 / DeepSeek 文档总结
  pet-desktop.cs    Windows 桌面助手源码（编译为 pet-desktop.exe）
  vosk-wake.py      Vosk 离线唤醒脚本
  vosk-wake/        独立封装的离线唤醒助手（打包版使用）
  index.html
  styles.css
assets/
  whale-girl.png
  whale-girl-transparent.png
  anim-v0.1/
tests/
```

## 已知限制

- 仅支持 Windows
- 没有自动更新，更新需要手动替换版本
- Edge TTS 使用非官方接口，可能失效
- 持续对话依赖网络和 API 额度
- 部分开始菜单条目可能指向已卸载程序
- 外部日程表是可选组件，不在本仓库
- 前台应用识别依赖可选的 `active-win` 原生模块；没有 Visual Studio Build Tools 的机器会自动跳过，其他功能正常
- 未做代码签名，Windows 可能提示未知发布者

## 安全

- 电脑控制默认关闭
- 打开应用使用本地应用列表
- API Key 不上传到本仓库
- 不要把 `%APPDATA%` 下的用户数据提交到 Git
- 不要把 `.env`、日志、截图或日程数据提交到公开仓库

依赖审计说明：`npm audit` 仍会报告 `active-win` 安装期工具链中的 `node-gyp`/`tar` 传递依赖问题；这些库不在应用运行时路径上，但会由 Dependabot 持续跟踪。

安全报告方式见 [SECURITY.md](SECURITY.md)。

## 贡献

欢迎提 issue 和 PR。提交前请：

```bash
npm run check
npm test
```

请勿在 PR 中提交：

- API Key
- 个人应用路径
- 用户数据
- 未授权的角色素材

## 许可证

- 源代码：MIT，见 [LICENSE](LICENSE)
- 角色立绘、动画和“鲸小深”名称：见 [ASSETS.md](ASSETS.md)，不随 MIT 授权
- 第三方组件：见 [THIRD_PARTY.md](THIRD_PARTY.md)

## 声明

本项目不是 DeepSeek 官方项目，与 DeepSeek 无隶属或背书关系。

DeepSeek、Windows、Electron 及其他名称归各自所有者所有。
