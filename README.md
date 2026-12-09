# Automation Browser

一个基于 Electron 的自动化浏览器工具，支持多线程浏览器管理和自动化脚本执行。

## 项目简介

Automation Browser 是一个功能强大的浏览器自动化工具，支持多线程并发运行、代理切换、日志记录等功能。项目采用 Monorepo 架构，使用 pnpm workspace 管理多个包。

## 功能特性

- 🚀 **多线程浏览器管理** - 支持同时运行多个浏览器实例
- 🔄 **代理支持** - 支持代理池自动切换
- 📝 **日志记录** - 完整的日志记录和查看功能
- 🎯 **多平台支持** - 支持 kf 和 streamix 平台自动化脚本
- 🖥️ **桌面应用** - 基于 Electron 的跨平台桌面应用
- 📦 **双版本** - 提供免费版和专业版

## 项目结构

```
automation-browser/
├── packages/
│   ├── core/              # 核心库
│   │   ├── src/
│   │   │   ├── browserManager/  # 浏览器管理器
│   │   │   ├── scripts/         # 自动化脚本 (kf, streamix)
│   │   │   ├── types/           # 类型定义
│   │   │   └── utils/           # 工具函数
│   │   └── package.json
│   ├── app-free/          # 免费版 Electron 应用
│   │   ├── src/
│   │   │   ├── main/      # 主进程
│   │   │   ├── preload/   # 预加载脚本
│   │   │   └── renderer/  # 渲染进程 (Vue 3)
│   │   └── package.json
│   └── app-pro/           # 专业版 Electron 应用
│       └── (结构同 app-free)
├── resources/             # 资源文件
│   └── data/              # 数据文件 (代理、视频URL等)
└── package.json
```

## 技术栈

- **桌面框架**: Electron
- **前端框架**: Vue 3 + Vue Router
- **浏览器自动化**: Playwright
- **开发语言**: TypeScript
- **包管理器**: pnpm
- **构建工具**: Vite + electron-vite + Rollup
- **日志**: Winston

## 快速开始

### 环境要求

- Node.js >= 18
- pnpm >= 8

### 安装依赖

```bash
pnpm install
```

### 开发模式

#### 免费版开发

```bash
pnpm dev:free
```

#### 专业版开发

```bash
pnpm dev:pro
```

### 构建

#### 构建核心库

```bash
pnpm build:core
```

#### 构建 Windows 版本

```bash
# 免费版
pnpm build:free:win

# 专业版
pnpm build:pro:win
```

### 其他命令

```bash
# 代码格式化
pnpm format

# 代码检查
pnpm lint

# 类型检查
pnpm typecheck
```

## 核心功能说明

### BrowserManager

浏览器管理器，负责创建和管理多个浏览器实例。

**主要方法**:
- `start()` - 启动浏览器管理器
- `close()` - 关闭所有浏览器实例
- `runBrowser()` - 运行单个浏览器实例

**配置选项**:
- `threadCount` - 线程数量
- `platform` - 平台类型 (kf | streamix)
- `headless` - 是否无头模式
- `pageLoading` - 页面加载时间
- `minViewingDuration` - 最小观看时长
- `maxViewingDuration` - 最大观看时长
- `adsSuccessRate` - 广告成功率

### 自动化脚本

#### kf 脚本
针对 kf 平台的自动化脚本，支持视频观看和广告处理。

#### streamix 脚本
针对 streamix 平台的自动化脚本，支持视频流处理。

### 代理服务

支持代理池管理，自动从代理列表中随机选择代理。

## 资源文件

项目使用以下资源文件：

- `resources/data/proxy.txt` - 代理列表
- `resources/data/video_url.txt` - 视频URL列表
- `resources/data/streammix_url.txt` - StreamMix URL列表

## 作者

Xiao
