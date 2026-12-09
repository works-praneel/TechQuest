# TechQuest - Installation & Setup Guide

> **Audience:** New developers, CI/CD pipelines, and anyone setting up the project from scratch.
> **Goal:** Zero-friction onboarding from clone to running application in < 10 minutes.

---

## 🖥️ Prerequisites

### Required Software (Install in Order)

| Tool | Version | Purpose | Install Command / Link |
| :--- | :--- | :--- | :--- |
| **Git** | Latest | Version Control | `winget install Git.Git` / [git-scm.com](https://git-scm.com/) |
| **Node.js** | **20.x LTS** | JavaScript Runtime | `winget install OpenJS.NodeJS.LTS` / [nodejs.org](https://nodejs.org/) |
| **pnpm** | **9.x** | Package Manager | `corepack enable && corepack prepare pnpm@latest --activate` |
| **Rust** | **Stable (MSVC)** | WASM Core & Tauri Backend | `winget install Rustlang.Rust.GNU` → **Choose MSVC toolchain** |
| **Visual Studio Build Tools** | **2022** | C++ Linker for Tauri/MSVC | `winget install Microsoft.VisualStudio.2022.BuildTools` → Select **C++ build tools** + **Windows 10/11 SDK** |
| **WebView2 Runtime** | Latest | Tauri Webview | Included in Windows 11 / [Download](https://go.microsoft.com/fwlink/p/?LinkId=2124703) |

> ⚠️ **Critical for Windows:** You **must** use the **MSVC** Rust toolchain (`rustup default stable-x86_64-pc-windows-msvc`), not GNU, for Tauri v2 compatibility.

---

## 📥 Clone & Install

```bash
# 1. Clone the repository
git clone https://github.com/works-praneel/TechQuest.git
cd TechQuest

# 2. Install Node dependencies (root + all workspaces)
pnpm install

# 3. Verify Rust toolchain (run inside repo to pick up rust-toolchain.toml)
rustup show
# Should show: stable-x86_64-pc-windows-msvc (or similar MSVC target)

# 4. (Optional) Install Tauri CLI globally for direct commands
cargo install tauri-cli --version "^2.0"
```

---

## 🏗️ Building the Project

### Development Mode (Hot Reload)
```bash
# Terminal 1: Start Frontend Dev Server (Vite)
pnpm --filter @techquest/desktop dev

# Terminal 2: Start Tauri Dev App (Rust Compile + Webview)
pnpm --filter @techquest/desktop tauri dev
```

### Production Build (Creates Installers)
```bash
# Builds frontend, compiles Rust release binary, bundles MSI/NSIS
pnpm build

# Artifacts located at:
# apps/desktop/src-tauri/target/release/bundle/
#   ├── msi/TechQuest_<version>_x64_en-US.msi
#   └── nsis/TechQuest_<version>_x64-setup.exe
```

---

## ✅ Verification Checklist (Smoke Tests)

Run these commands to verify a healthy setup:

| Check | Command | Expected Result |
| :--- | :--- | :--- |
| **TypeScript Types** | `pnpm --filter @techquest/shared typecheck` | `OK` / No errors |
| **Linting** | `pnpm --filter @techquest/desktop lint` | `OK` / No errors |
| **Rust Unit Tests** | `cd packages/core/progression && cargo test` | `test result: ok. X passed` |
| **Rust Core Libs Check** | `cd apps/desktop/src-tauri && cargo check` | `Finished dev [unoptimized + debuginfo]` |
| **Frontend Build** | `pnpm --filter @techquest/desktop build:frontend` | `dist/` folder created with assets |
| **Full Desktop Build** | `pnpm --filter @techquest/desktop build` | `.msi` and `.exe` generated |

---

## 🐛 Common Setup Issues & Fixes

> *See `docs/POST_MORTEM.md` for detailed root cause analysis of each.*

| Error Symptom | Likely Cause | Quick Fix |
| :--- | :--- | :--- |
| `cargo check` fails: `OUT_DIR env var is not set` | Missing `build.rs` or `tauri-build` dep | Ensure `apps/desktop/src-tauri/build.rs` exists with `tauri_build::build()` and `tauri-build` in `build-dependencies`. |
| `tauri build` fails: `Couldn't find a .ico icon` | Missing/invalid `icon.ico` in `tauri.conf.json` | Run `powershell -ExecutionPolicy Bypass -File apps/desktop/src-tauri/icons/create_ico.ps1` to generate valid ICO from PNG. |
| `tauri build` fails: `icon.ico is not in 3.00 format` | PNG copied as ICO (invalid format) | Use the PowerShell script above (uses `System.Drawing` to encode true ICO). |
| `pnpm install` fails / `ENOENT` | `pnpm-lock.yaml` out of sync | Delete `pnpm-lock.yaml` and `node_modules`, run `pnpm install`. |
| Rust: `link.exe` not found / `LNK1104` | Missing VS Build Tools / C++ Workload | Install **Visual Studio Build Tools 2022** with **Desktop development with C++** workload. |
| Rust: `error[E0463]: can't find crate for 'std'` | Wrong toolchain (GNU vs MSVC) | `rustup default stable-x86_64-pc-windows-msvc` then `rustup update`. |
| Tauri Dev: `WebView2 runtime not found` | Missing WebView2 | Install [Evergreen Bootstrapper](https://go.microsoft.com/fwlink/p/?LinkId=2124703). |

---

## 🔧 IDE Configuration (VS Code Recommended)

### Extensions (Install via `.vscode/extensions.json` or manually)
- `rust-analyzer` (Official Rust support)
- `tauri` (Tauri specific helpers)
- `eslint` + `prettier` (Code quality)
- `tailwindcss-intellisense` (CSS autocomplete)
- `zod` (Schema validation hints)

### Settings (`.vscode/settings.json`)
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[rust]": { "editor.defaultFormatter": "rust-lang.rust-analyzer" },
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

---

## 🔄 Updating Dependencies

```bash
# Update Node deps (interactive)
pnpm update -i --latest

# Update Rust deps
cd apps/desktop/src-tauri && cargo update
cd packages/core/progression && cargo update
# ... repeat for other core crates
```

---

## 📚 Next Steps After Setup

1.  Read `docs/ARCHITECTURE.md` (WIP) for system design.
2.  Explore `packages/core/` for the Rust WASM game engine.
3.  Run `pnpm --filter @techquest/desktop tauri dev` and start coding!
