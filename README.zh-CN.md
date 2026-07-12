# 角色视觉交互

[English](README.md) | 简体中文

一个可安装的 Agent Skill，用于在不改变业务行为的前提下，为现有网站添加页面内隔离的 2D 或 3D 角色动效。

本仓库有意将两个产物分开维护：

- `skill/add-character-visual-interactions/` —— 可移植、可直接分发的 Skill 包。
- `demo/` —— 零依赖的 2D 分层角色示例，用于展示 Skill 的核心动效和安全原则。

![Mochi Scout 2D 分层角色 Demo](docs/demo-preview.gif)

## Demo 能力

仓库内的 **Mochi Scout** 登录页 Demo 使用原创内联 SVG，并将身体、翅膀、头部、眼睛、瞳孔和眼睑拆分为独立图层。它展示了：

- 带移动范围限制的瞳孔跟随。
- 使用帧率无关阻尼的轻微头部位移与旋转。
- 仅作用于眼睑图层的随机眨眼。
- 独立的翅膀待机动画。
- 指针离开页面后的自然回正。
- 手动暂停控制和自动 `prefers-reduced-motion` 降级。
- 不会遮挡示例表单的响应式布局。
- 与装饰角色完全隔离、支持键盘操作的可用表单。

项目不使用任何第三方图片、模型、字体、纹理、音频或动画依赖。

## 本地运行

环境要求：Node.js 18 或更高版本。

```bash
npm run dev
```

访问 `http://127.0.0.1:4173`。本地服务器只会暴露 `demo/` 目录中的文件。

运行运动数学自动化测试：

```bash
npm test
```

同时运行语法、Skill 结构和测试检查：

```bash
npm run check
```

项目包含一个零依赖的 Skill 校验器，因此执行仓库检查时不需要额外安装 YAML 软件包。

在 macOS 上，可以在 Demo 服务器运行时直接重新生成动画预览，无需第三方工具：

```bash
frames=$(mktemp -d /tmp/character-demo-gif.XXXXXX)
sh scripts/capture-gif-frames.sh "$frames" 8
sh scripts/build-gif.sh "$frames" docs/demo-preview.gif 0.16
```

## 安装 Skill

将可分发目录复制到 Agent 的 Skill 目录：

```bash
cp -R skill/add-character-visual-interactions ~/.codex/skills/
```

然后使用明确的现有页面需求调用它，例如：

```text
使用 $add-character-visual-interactions，为现有登录页中已提供的角色添加视线跟随、
随机眨眼和轻微头部转动。保持认证、校验、路由、键盘操作和表单提交行为完全不变。
```

## 产品边界

这个 Skill 用于增强现有页面，而不是创建新的产品页面、替换应用状态或修改 API。对于不具备独立可动结构的素材，它不会虚构角色关节或局部控制能力。实现时只使用项目已有或用户提供的素材，并要求在交付报告中准确说明实际验证过的框架、页面路由、素材来源、测试、构建和浏览器检查结果。

## 仓库结构

```text
.
├── README.md
├── README.zh-CN.md
├── LICENSE
├── package.json
├── scripts/
│   └── serve-demo.mjs
├── demo/
│   ├── README.md
│   ├── index.html
│   ├── styles.css
│   ├── src/
│   └── test/
└── skill/
    └── add-character-visual-interactions/
        ├── SKILL.md
        ├── agents/openai.yaml
        └── references/
```

## 许可证

Apache-2.0。Mochi Scout Demo 的角色素材和源代码均为本仓库原创内容，并使用相同许可证发布。用户提供或项目已有的素材继续保留其原始许可证。
