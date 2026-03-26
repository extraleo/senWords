# SenWords Phase 1 (Chrome Extension) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Chrome extension that allows users to highlight English words on webpages, view definitions and Chinese translations, and save the word along with its context to a private Google Drive JSON file.

**Architecture:** A Vite-powered React application using `@crxjs/vite-plugin`. A content script injects a floating UI near highlighted text. Background scripts (service workers) handle API requests (Dictionary, Translation) and Google OAuth2 + Drive API communication to save data.

**Tech Stack:** React, TypeScript, Vite, CRXJS, Tailwind CSS, Chrome Extensions API, Google Drive API, Vitest (for testing).

---

### Task 1: Project Initialization

**Files:**
- Create: `apps/chrome-ext/package.json`
- Create: `apps/chrome-ext/vite.config.ts`
- Create: `apps/chrome-ext/manifest.json`
- Create: `apps/chrome-ext/tsconfig.json`
- Create: `apps/chrome-ext/index.html`
- Create: `apps/chrome-ext/src/main.tsx`
- Create: `apps/chrome-ext/src/App.tsx`
- Create: `apps/chrome-ext/tests/setup.ts`
- Create: `apps/chrome-ext/.env.example`

- [ ] **Step 1: Initialize the project directory**
Run: `mkdir -p apps/chrome-ext && cd apps/chrome-ext && npm init -y`

- [ ] **Step 2: Install dependencies**
Run: `npm install react react-dom`
Run: `npm install -D typescript vite @vitejs/plugin-react @crxjs/vite-plugin@beta vitest @testing-library/react jsdom tailwindcss postcss autoprefixer @types/chrome @types/react @types/react-dom`

- [ ] **Step 3: Setup basic configuration (vite.config.ts, manifest.json)**
Create `manifest.json` with permissions: `activeTab`, `storage`, `identity`, `scripting`.
Create `vite.config.ts` using `@crxjs/vite-plugin`.
Create `.env.example` with `VITE_GOOGLE_CLIENT_ID=your_client_id_here`.

- [ ] **Step 4: Setup Vitest for unit testing**
Create `vitest.config.ts` and `tests/setup.ts`. Add a dummy test `tests/App.test.tsx`.
Run: `npm test`
Expected: PASS

- [ ] **Step 5: Commit**
Run: `git add . && git commit -m "chore: initialize chrome extension project"`

### Task 2: Content Script - Text Selection Detection

**Files:**
- Create: `apps/chrome-ext/src/content/index.tsx`
- Create: `apps/chrome-ext/src/content/SelectionUtils.ts`
- Test: `apps/chrome-ext/tests/SelectionUtils.test.ts`

- [ ] **Step 1: Write the failing test for SelectionUtils**
Test that `getSelectionText` returns trimmed text and `getSelectionContext` returns the surrounding sentence.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/SelectionUtils.test.ts`
Expected: FAIL

- [ ] **Step 3: Write implementation**
Implement `SelectionUtils.ts` using `window.getSelection()`.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/SelectionUtils.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
Run: `git add . && git commit -m "feat: detect text selection and context sentence"`

### Task 3: Background Service - Word Lookup (English & Chinese)

**Files:**
- Create: `apps/chrome-ext/src/background/index.ts`
- Create: `apps/chrome-ext/src/background/WordLookupService.ts`
- Test: `apps/chrome-ext/tests/WordLookupService.test.ts`

- [ ] **Step 1: Write the failing test for WordLookupService**
Mock `fetch` to return English definitions from `https://api.dictionaryapi.dev/api/v2/entries/en/` and Chinese translations from `https://api.mymemory.translated.net/get?q={word}&langpair=en|zh-CN`.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/WordLookupService.test.ts`
Expected: FAIL

- [ ] **Step 3: Write implementation**
Implement `WordLookupService.ts` to fetch both English definitions and Chinese translations in parallel.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/WordLookupService.test.ts`
Expected: PASS

- [ ] **Step 5: Setup Background Script messaging**
Listen for messages from the content script and respond with the lookup data.

- [ ] **Step 6: Commit**
Run: `git add . && git commit -m "feat: integrate dictionary and translation APIs"`

### Task 4: Content Script - UI Implementation

**Files:**
- Create: `apps/chrome-ext/src/content/PopupUI.tsx`
- Modify: `apps/chrome-ext/src/content/index.tsx`
- Create: `apps/chrome-ext/src/content/styles.css`
- Create: `apps/chrome-ext/tailwind.config.js`

- [ ] **Step 1: Setup Tailwind CSS**
Run: `npx tailwindcss init -p` inside `apps/chrome-ext`.

- [ ] **Step 2: Inject React into the webpage with Shadow DOM**
Mount `PopupUI.tsx` inside a Shadow DOM. Retrieve the raw Tailwind CSS string using `import tailwindStyles from './styles.css?inline'` and inject it into a `<style>` tag within the shadow root.

- [ ] **Step 3: Implement PopupUI Component**
Display the word, English definition, Chinese translation, and a "Save" button. Include the `url` (from `window.location.href`) and `timestamp` (current date/time) in the data payload sent to the background script. Add logic to dismiss the popup on Escape or outside click.

- [ ] **Step 4: Commit**
Run: `git add . && git commit -m "feat: implement floating popup UI with shadow DOM styling"`

### Task 5: Google Authentication

**Files:**
- Modify: `apps/chrome-ext/manifest.json`
- Create: `apps/chrome-ext/src/background/AuthService.ts`

- [ ] **Step 1: Setup OAuth configuration**
Add `"oauth2"` block to `manifest.json`. Include the scope `"https://www.googleapis.com/auth/drive.appdata"`. Use `import.meta.env.VITE_GOOGLE_CLIENT_ID` (if your build tool supports it for manifest) or a placeholder like `__VITE_GOOGLE_CLIENT_ID__` that you'll replace during build. For implementation, ensure the code reads from `import.meta.env.VITE_GOOGLE_CLIENT_ID`.

- [ ] **Step 2: Implement AuthService**
Use `chrome.identity.getAuthToken({ interactive: true })`. Implement token invalidation (`chrome.identity.removeCachedAuthToken`) to handle 401 errors.

- [ ] **Step 3: Commit**
Run: `git add . && git commit -m "feat: setup google oauth2 authentication"`

### Task 6: Google Drive Sync

**Files:**
- Create: `apps/chrome-ext/src/background/DriveService.ts`
- Test: `apps/chrome-ext/tests/DriveService.test.ts`

- [ ] **Step 1: Write failing test for DriveService**
Mock Google Drive API calls for creating/updating a file in `appDataFolder`.

- [ ] **Step 2: Implement DriveService**
Logic to find or create `senwords.json` in the `appDataFolder`. Append the new word object: `{ word, definition, translation, context, url, timestamp }`.

- [ ] **Step 3: Connect UI "Save" button**
Trigger the save flow from the popup, handling authentication via `AuthService`.

- [ ] **Step 4: Commit**
Run: `git add . && git commit -m "feat: sync saved words to google drive"`