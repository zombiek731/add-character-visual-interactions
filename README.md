# Character Visual Interactions

English | [简体中文](README.zh-CN.md)

An installable Agent Skill for adding page-local 2D or 3D character motion to an existing website without changing its business behavior.

The repository contains two deliberately separate products:

- `skill/add-character-visual-interactions/` — the portable Skill package.
- `demo/` — a dependency-free layered 2D character example that demonstrates the Skill's main safety and motion principles.

![Mochi Scout layered 2D character demo](docs/demo-preview.gif)

## Live demo capabilities

The included **Mochi Scout** login-page demo uses original inline SVG artwork split into independent body, wing, head, eye, pupil, and eyelid layers. It demonstrates:

- Pointer-following pupils with bounded movement.
- Subtle head translation and rotation with frame-rate-independent damping.
- Randomized eyelid-only blinking.
- Independent idle wing movement.
- Neutral recovery when the pointer leaves the page.
- A manual pause control and automatic `prefers-reduced-motion` fallback.
- Responsive placement that never covers the example form.
- A working keyboard-accessible form whose behavior is isolated from the decorative character.

No third-party image, model, font, texture, audio, or animation dependency is used.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm run dev
```

Open `http://127.0.0.1:4173`. The server only exposes files inside `demo/`.

Run the automated motion checks:

```bash
npm test
```

Run syntax checks and tests together:

```bash
npm run check
```

The project includes a dependency-free Skill validator, so repository checks do not require installing a YAML package.

On macOS, the animated preview can be rebuilt without third-party tools while the demo server is running:

```bash
frames=$(mktemp -d /tmp/character-demo-gif.XXXXXX)
sh scripts/capture-gif-frames.sh "$frames" 8
sh scripts/build-gif.sh "$frames" docs/demo-preview.gif 0.16
```

## Install the Skill

Copy the distributable folder into your agent's Skill directory:

```bash
cp -R skill/add-character-visual-interactions ~/.codex/skills/
```

Then ask the agent with a concrete existing-page request, for example:

```text
Use $add-character-visual-interactions to add gaze-following eyes, randomized blinking,
and subtle head tracking to the supplied character on the existing login page. Preserve
authentication, validation, routing, keyboard behavior, and form submission exactly.
```

## Product boundaries

The Skill is designed to enhance an existing page. It does not create a new product page, replace application state, alter APIs, or claim that an unsuitable asset has independently movable anatomy. It uses project-owned or user-supplied assets and requires every implementation to report the exact framework, route, asset provenance, tests, build, and browser checks actually verified.

## Repository map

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

## License

Apache-2.0. The Mochi Scout demo artwork and source code are original to this repository and distributed under the same license. Assets supplied by users or existing projects retain their original licenses.
