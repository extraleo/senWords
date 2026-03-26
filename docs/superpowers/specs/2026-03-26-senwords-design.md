# SenWords: Contextual Vocabulary Learning System

## 1. Overview and Purpose
SenWords is a personal vocabulary acquisition system designed to mimic first-language learning. It solves the pain points of traditional rote memorization (word + isolated translation) and the lack of scientific review schedules by combining a Chrome extension for in-context word capture with a native iOS App for Spaced Repetition (SRS) and AI-driven active recall.

## 2. System Scope & Phased Approach
This document outlines the overarching system architecture. Due to the multi-platform nature of the project, implementation will be divided into discrete phases, each with its own detailed implementation plan:
- **Phase 1: The Core Data & Chrome Extension (Capture & Sync)**
- **Phase 2: The Native iOS App (Learning & Review)**

## 3. Core Workflows
### A. The Capture Phase (Chrome Extension)
- **Action:** User highlights an unknown word on any English webpage.
- **UI:** A popup displays an English-English definition and a brief Chinese translation.
- **Data Source (Dictionary):** The extension will utilize a free, public dictionary API (e.g., Free Dictionary API or similar) for English definitions, and a basic local mapping or a lightweight translation API for the brief Chinese translation.
- **Capture:** The extension saves the word, its definition, the exact original sentence from the webpage (context), and the source URL.

### B. The Sync Phase (Google Drive)
- **Mechanism:** Both the Chrome Extension and the iOS App authenticate with the user's Google account using standard OAuth2 flows suitable for their respective environments (Chrome Identity API for extension, Google Sign-In SDK for iOS).
- **Storage:** Vocabulary data is stored privately as JSON files (adhering to a strict shared schema) in a hidden App Data folder within the user's Google Drive (15GB free tier). This ensures secure, seamless cross-platform syncing.

### C. The Learning & Review Phase (iOS App)
The app employs a "Progressive Contextual Learning" approach powered by the Ebbinghaus forgetting curve.
- **Stage 1 (Context Replay):** The user sees the original captured sentence with the target word blanked out. They must recall the meaning based *only* on the original context.
- **Stage 2 (Varied Exposure):** An integrated LLM generates 2-3 new, natural English sentences using the target word. The user fills in the blank, expanding their understanding of the word's usage contexts.
- **Stage 3 (Active Production):** The LLM acts as a tutor, setting a micro-scenario requiring the user to produce a sentence using the target word. The AI provides immediate feedback on grammar and natural phrasing.

### D. The Import Phase
- **Mechanism:** The iOS App allows importing vocabulary lists (e.g., CSV/TXT) exported from Kindle or Eudic (欧路词典) to consolidate learning history.

## 4. Architecture & Tech Stack
- **Browser Extension:** Chrome Extension (HTML/CSS/JS or React).
- **Mobile Application:** Native iOS application built with Swift and SwiftUI for maximum performance and integration.
- **Data Synchronization:** Google Drive API (App Data folder) for private, cloud-based syncing.
- **AI Engine:** Bring Your Own Key (BYOK) model. Users input their own API keys for Chinese LLMs (e.g., Kimi, GLM) to power the contextual generation and active production features cost-effectively.

## 5. Design Philosophy
- **Context is King:** Never learn a word in isolation. Always tie it to a sentence, scenario, or personal memory.
- **Active Recall > Passive Recognition:** Forcing the brain to produce the word (fill-in-the-blank, sentence creation) builds stronger neural pathways than simply recognizing a definition.
- **Privacy First:** The user's vocabulary data and API keys remain strictly under their control via Google Drive and local secure storage.