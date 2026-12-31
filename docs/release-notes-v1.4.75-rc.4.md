# 鲸小深 v1.4.75-rc.4

> Pre-release（预发布）

这是 v1.4.63 之后的首个公开发布，整合了本地 1.4.64–1.4.75-rc.4 的改动，也是首个内置独立 Vosk 离线唤醒组件的公开测试版。

## 本版本新增与修复

- 离线唤醒改用 Vosk，只识别唤醒词“大肥鱼”；精确匹配、逐词置信度门槛 0.8 和二次确认，减少音乐、交谈中的误唤醒
- 内置独立离线唤醒助手 `src/vosk-wake/vosk-wake.exe` 与中文模型，打包版不依赖本机 Python
- 唤醒响应延迟优化
- “退下吧”可以结束持续对话
- 睡眠动作透明边缘 / 白边精修与过渡清理
- 拖拽松手全局兜底，避免桌宠卡在拖拽状态
- 本地文档查找与总结：在“文档\鲸小深”本层查找 TXT / MD / DOCX，可按关键词、日期和正文线索筛选；可仅本地摘录，也可确认后发送给 DeepSeek 总结
- 电脑控制核验增强：启动应用后确认目标前台窗口、音量操作后读回确认、窗口检查不误报成功
- 日常指令与多步请求规划，执行前需确认，并支持后续步骤

## 验证

- **185 / 185 单元测试通过**
- 版本号 1.4.75-rc.4
- 仅 Windows 10/11 x64
- Release 资源中的 Windows x64 便携版由 GitHub Actions 自动构建

## 安装

1. 下载 `WhaleGirl-Pet-1.4.75-rc.4-Windows-x64.exe`
2. 双击运行，免安装
3. Windows 未签名提示时选择“更多信息” → “仍要运行”
4. 打开设置，填入 DeepSeek API Key
5. 需要语音时允许麦克风；本地离线唤醒在“设置 → 连接与语音”中开启

用户数据保存在：

```text
%APPDATA%\whale-girl-desktop-pet\
```

## 从源码运行

```bash
git clone https://github.com/Hank-zion/whale-girl-desktop-pet.git
cd whale-girl-desktop-pet
git checkout v1.4.75-rc.4
npm ci
npm run check
npm test
npm start
```

## 已知限制

- 预发布版本，部分新功能还需要更多真实使用反馈
- 未做代码签名，Windows 可能提示未知发布者
- 无自动更新，升级需要手动替换版本
- 离线唤醒为实验功能，识别效果取决于麦克风和噪声环境
- Edge TTS 为非官方接口，可能失效
- 聊天、云端语音和文档云端总结依赖 DeepSeek API 与网络
- 仅提供 Windows 10/11 x64 版本
