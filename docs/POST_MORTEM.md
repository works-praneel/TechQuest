# TechQuest - Error & Solution Log (Post-Mortem)

> **Purpose:** Document every significant error encountered during development, the root cause analysis, the resolution steps, and preventative measures to ensure institutional knowledge is preserved.

---

## 📋 Log Format

For each entry, we use the following structure:

```markdown
## [ISSUE-ID] - Brief Title

**Date:** YYYY-MM-DD
**Component:** [e.g., apps/desktop/src-tauri, packages/core/progression]
**Severity:** [Critical / High / Medium / Low]

### 🐞 Symptoms
- What happened? (Error messages, stack traces, unexpected behavior)
- Command/Action that triggered it.

### 🔍 Root Cause Analysis (The "Why")
- Technical explanation of *why* the error occurred.
- Misconfiguration, missing dependency, version mismatch, logic error, etc.

### ✅ Resolution (The "How")
- Step-by-step commands or code changes applied to fix it.

### 🛡️ Preventative / Recovery Strategy
- How to prevent recurrence (CI checks, documentation, automation).
- Exact recovery steps if it happens again.

---

## 📝 Entries

## [TM-001] - Tauri v2 Desktop Build Failure: Invalid .ico Format & Missing Build Script

**Date:** 2026-04-12
**Component:** `apps/desktop/src-tauri`
**Severity:** Critical (Blocks Production Build)

### 🐞 Symptoms
1. **Initial Build Attempt (`cargo check` / `tauri build`):**
   ```text
   error: OUT_DIR env var is not set, do you have a build script?
    --> main.rs:32:14
   ```
2. **After adding basic `build.rs`:**
   ```text
   error[E0308]: mismatched types
    --> build.rs:3:56
      expected struct `InlinedPlugin`, found enum `Option<_>`
   ```
3. **After fixing `build.rs` to `tauri_build::build()`:**
   ```text
   error: failed to run custom build command
   ...
   resource file D:\TechQuest\apps\desktop\src-tauri\icons\icon.ico is not in 3.00 format
   RC2175 : resource file ... is not in 3.00 format
   ```
4. **After copying PNG as ICO (`copy 32x32.png icon.ico`):**
   ```text
   ... same "not in 3.00 format" error ...
   ```
5. **Final `tauri build` (Bundling Phase):**
   ```text
   failed to bundle project: `Couldn't find a .ico icon`
   ```

### 🔍 Root Cause Analysis (The "Why")
1. **Missing Build Script:** Tauri v2 requires a `build.rs` file invoking `tauri_build::build()` to generate context (icons, permissions, config) at compile time. The project lacked this file entirely initially.
2. **Incorrect Build Script API:** Attempted to use `tauri_build::Attributes::new().plugin(...)` which is for advanced plugin inlining, not standard builds. The correct API is simply `tauri_build::build()`.
3. **Invalid Icon Format (Core Issue):** Windows Resource Compiler (`RC.EXE`) strictly requires a **true `.ico` container format** (supporting multiple resolutions/bit-depths). 
   - Renaming `.png` to `.ico` (copy command) does **not** convert the format; it remains a PNG binary, causing `RC2175`.
   - Tauri's bundler (WIX/NSIS) also validates the icon format before embedding.
4. **Missing Icon Reference:** `tauri.conf.json` had the `icon` array removed during debugging, causing the final "Couldn't find a .ico icon" error even after the binary compiled.

### ✅ Resolution (The "How")
1.  **Created `build.rs`:**
    ```rust
    // apps/desktop/src-tauri/build.rs
    fn main() {
        tauri_build::build()
    }
    ```
2.  **Added Build Dependency:**
    ```toml
    # apps/desktop/src-tauri/Cargo.toml
    [build-dependencies]
    tauri-build = { version = "2.4", features = [] }
    ```
3.  **Generated Valid `.ico` via PowerShell (System.Drawing):**
    ```powershell
    # apps/desktop/src-tauri/icons/create_ico.ps1
    Add-Type -AssemblyName System.Drawing
    $bmp = [System.Drawing.Bitmap]::FromFile('...\128x128.png')
    $icon = [System.Drawing.Icon]::FromHandle($bmp.GetHicon())
    $stream = [System.IO.File]::Create('...\icon.ico')
    $icon.Save($stream)
    $stream.Close()
    $bmp.Dispose()
    $icon.Dispose()
    ```
    *Executed:* `powershell -ExecutionPolicy Bypass -File apps/desktop/src-tauri/icons/create_ico.ps1`
4.  **Updated `tauri.conf.json` to reference the icon:**
    ```json
    "bundle": {
      "active": true,
      "targets": "all",
      "icon": ["icons/icon.ico"]
    }
    ```

### 🛡️ Preventative / Recovery Strategy
- **CI Enforcement:** Add `cargo check` and `tauri build` to GitHub Actions CI (`.github/workflows/ci.yml`) to catch missing `build.rs` or icon issues pre-merge.
- **Asset Pipeline:** Store source icons as `.png` (source of truth). Add a `generate-icons` script in `package.json` that runs the PowerShell script (or a Node.js `sharp`/`ico-endec` script for cross-platform CI) to produce `icon.ico`, `icon.icns`, and PNG sets automatically.
- **Documentation:** This `POST_MORTEM.md` entry serves as the recovery guide.
- **Recovery Steps if Re-occurs:**
    1. Verify `apps/desktop/src-tauri/build.rs` exists with `tauri_build::build()`.
    2. Verify `tauri-build` in `build-dependencies` in `Cargo.toml`.
    3. Verify `icon.ico` exists in `icons/` and is valid (run `create_ico.ps1`).
    4. Verify `tauri.conf.json` -> `bundle.icon` points to `icons/icon.ico`.
    5. Run `cargo clean && cargo check` inside `src-tauri`.

---

## [TM-002] - Monorepo TypeScript Linting Failures (Unused Variables, Missing Hooks, `any` Types)

**Date:** 2026-04-12
**Component:** `apps/desktop`, `packages/shared`
**Severity:** High (Blocks CI/CD Pipeline)

### 🐞 Symptoms
Running `pnpm run lint` (via Turborepo) fails with **3 errors** and **53 warnings** across the monorepo.

**Key Errors:**
1. **`LifeHearts.tsx`**: React Hook `useContinue` cannot be called inside a callback. React Hooks must be called in a React function component or a custom React Hook function.
2. **`hintsStore.ts`**: `'newUnlockedTiers' is never reassigned. Use 'const' instead` (2 occurrences).
3. **Multiple Files**: `@typescript-eslint/no-explicit-any` violations (using `any` type instead of proper generics).
4. **Multiple Files**: `@typescript-eslint/no-unused-vars` warnings for unused imports and destructured variables.

### 🔍 Root Cause Analysis (The "Why")
1. **Incorrect Hook Usage**: In `LifeHearts.tsx`, the `useContinue` hook (from `livesStore`) was called inside a `useEffect` callback or conditional block, violating the **Rules of Hooks**. Hooks must be called unconditionally at the top level of the component.
2. **Mutable Variable Declaration**: In `hintsStore.ts`, `let` was used for variables that are assigned once and never mutated. ESLint rule `prefer-const` flags this.
3. **Type Safety Debt**: Extensive use of `any` in store files (`progressionStore.ts`, `progressionStore.ts`) indicates incomplete TypeScript migration or lack of proper generic typing for store state slices.
4. **Dead Code**: Unused imports (`HeartHandshake`, `Badge`, `Card`, `Input`, etc.) and destructured values (`gainLife`, `isGameOver`, `continues_used`) remain from refactoring.

### ✅ Resolution (The "How")
*[To be filled after fixes are applied]*

### 🛡️ Preventative / Recovery Strategy
- **Pre-commit Hooks**: Configure `husky` + `lint-staged` to run `eslint --fix` on staged files before commit.
- **CI Gate**: Keep `pnpm run lint` as a required check in GitHub Actions (`.github/workflows/ci.yml`).
- **TypeScript Strictness**: Enable `"noUnusedLocals": true`, `"noUnusedParameters": true`, and `"strictNullChecks": true` in `tsconfig.json` to catch these at compile time, not just lint time.
- **Refactoring Discipline**: Remove unused imports immediately after refactoring components.
