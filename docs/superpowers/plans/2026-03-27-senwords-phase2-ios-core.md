# SenWords Phase 2 (iOS App Core) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the foundational core business logic (SenWordsCore) for the iOS App, including Spaced Repetition (SRS) scheduling, data models, and the BYOK LLM client for contextual learning.

**Architecture:** We are building the core engine as an isolated Swift Package (`SenWordsCore`). This allows headless, pure-logic Test-Driven Development via `swift test` without wrestling with Xcode UI project files via the CLI. The SwiftUI application (to be built in a subsequent plan) will import this package as its domain layer.

**Tech Stack:** Swift 5.9+, Foundation, XCTest.

---

### Task 0: Initialize Swift Package

**Files:**
- Create: `apps/ios/SenWordsCore/Package.swift`

- [ ] **Step 1: Create directories and initialize package**

```bash
mkdir -p apps/ios/SenWordsCore
cd apps/ios/SenWordsCore
swift package init --type library
rm Sources/SenWordsCore/SenWordsCore.swift
rm Tests/SenWordsCoreTests/SenWordsCoreTests.swift
```

- [ ] **Step 2: Commit initialization**

```bash
git add apps/ios/SenWordsCore
git commit -m "chore: initialize SenWordsCore Swift package"
```

### Task 1: Core Data Model (WordItem)

**Files:**
- Create: `apps/ios/SenWordsCore/Tests/SenWordsCoreTests/WordItemTests.swift`
- Create: `apps/ios/SenWordsCore/Sources/SenWordsCore/WordItem.swift`

- [ ] **Step 1: Write the failing test**

Create `apps/ios/SenWordsCore/Tests/SenWordsCoreTests/WordItemTests.swift`:
```swift
import XCTest
@testable import SenWordsCore

final class WordItemTests: XCTestCase {
    func testWordItemDecoding() throws {
        let json = """
        {
            "id": "123",
            "word": "ubiquitous",
            "definition": "present, appearing, or found everywhere.",
            "context": "Computers are becoming increasingly ubiquitous.",
            "sourceUrl": "https://example.com",
            "dateAdded": "2026-03-27T10:00:00Z",
            "srsLevel": 0
        }
        """.data(using: .utf8)!

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        let item = try decoder.decode(WordItem.self, from: json)

        XCTAssertEqual(item.word, "ubiquitous")
        XCTAssertEqual(item.srsLevel, 0)
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd apps/ios/SenWordsCore && swift test --filter WordItemTests`
Expected: FAIL (Cannot find 'WordItem' in scope)

- [ ] **Step 3: Write minimal implementation**

Create `apps/ios/SenWordsCore/Sources/SenWordsCore/WordItem.swift`:
```swift
import Foundation

public struct WordItem: Codable, Identifiable, Equatable {
    public let id: String
    public let word: String
    public let definition: String
    public let context: String
    public let sourceUrl: String
    public let dateAdded: Date
    public var srsLevel: Int
    public var nextReviewDate: Date?

    public init(id: String = UUID().uuidString, word: String, definition: String, context: String, sourceUrl: String, dateAdded: Date = Date(), srsLevel: Int = 0, nextReviewDate: Date? = nil) {
        self.id = id
        self.word = word
        self.definition = definition
        self.context = context
        self.sourceUrl = sourceUrl
        self.dateAdded = dateAdded
        self.srsLevel = srsLevel
        self.nextReviewDate = nextReviewDate
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd apps/ios/SenWordsCore && swift test --filter WordItemTests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/ios/SenWordsCore/Tests/SenWordsCoreTests/WordItemTests.swift apps/ios/SenWordsCore/Sources/SenWordsCore/WordItem.swift
git commit -m "feat: add WordItem model with decoding support"
```

### Task 2: SRS Engine (Spaced Repetition)

**Files:**
- Create: `apps/ios/SenWordsCore/Tests/SenWordsCoreTests/SRSEngineTests.swift`
- Create: `apps/ios/SenWordsCore/Sources/SenWordsCore/SRSEngine.swift`

- [ ] **Step 1: Write the failing test**

Create `apps/ios/SenWordsCore/Tests/SenWordsCoreTests/SRSEngineTests.swift`:
```swift
import XCTest
@testable import SenWordsCore

final class SRSEngineTests: XCTestCase {
    func testProcessCorrectAnswerAdvancesLevelAndDate() {
        var item = WordItem(word: "test", definition: "test", context: "test", sourceUrl: "")
        let engine = SRSEngine()
        let now = Date()

        engine.processAnswer(for: &item, isCorrect: true, currentDate: now)

        XCTAssertEqual(item.srsLevel, 1)
        // Next review should be ~1 day from now
        XCTAssertEqual(item.nextReviewDate?.timeIntervalSince(now) ?? 0, 86400, accuracy: 1)
    }

    func testProcessIncorrectAnswerResetsLevel() {
        var item = WordItem(word: "test", definition: "test", context: "test", sourceUrl: "", srsLevel: 3)
        let engine = SRSEngine()
        let now = Date()

        engine.processAnswer(for: &item, isCorrect: false, currentDate: now)

        XCTAssertEqual(item.srsLevel, 0)
        XCTAssertEqual(item.nextReviewDate?.timeIntervalSince(now) ?? 0, 3600, accuracy: 1) // 1 hour retry
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd apps/ios/SenWordsCore && swift test --filter SRSEngineTests`
Expected: FAIL (Cannot find 'SRSEngine' in scope)

- [ ] **Step 3: Write minimal implementation**

Create `apps/ios/SenWordsCore/Sources/SenWordsCore/SRSEngine.swift`:
```swift
import Foundation

public class SRSEngine {
    // Ebbinghaus intervals in seconds: 1 day, 3 days, 7 days, 14 days, 30 days
    let intervals: [TimeInterval] = [
        86400,
        259200,
        604800,
        1209600,
        2592000
    ]

    public init() {}

    public func processAnswer(for item: inout WordItem, isCorrect: Bool, currentDate: Date = Date()) {
        if isCorrect {
            let interval = item.srsLevel < intervals.count ? intervals[item.srsLevel] : intervals.last!
            item.srsLevel += 1
            item.nextReviewDate = currentDate.addingTimeInterval(interval)
        } else {
            item.srsLevel = 0
            // Review again in 1 hour if incorrect
            item.nextReviewDate = currentDate.addingTimeInterval(3600)
        }
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd apps/ios/SenWordsCore && swift test --filter SRSEngineTests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/ios/SenWordsCore/Tests/SenWordsCoreTests/SRSEngineTests.swift apps/ios/SenWordsCore/Sources/SenWordsCore/SRSEngine.swift
git commit -m "feat: implement Spaced Repetition Engine"
```

### Task 3: LLM Client (Varied Exposure Generation)

**Files:**
- Create: `apps/ios/SenWordsCore/Tests/SenWordsCoreTests/LLMClientTests.swift`
- Create: `apps/ios/SenWordsCore/Sources/SenWordsCore/LLMClient.swift`

- [ ] **Step 1: Write the failing test**

Create `apps/ios/SenWordsCore/Tests/SenWordsCoreTests/LLMClientTests.swift`:
```swift
import XCTest
@testable import SenWordsCore

class MockURLProtocol: URLProtocol {
    static var requestHandler: ((URLRequest) throws -> (HTTPURLResponse, Data))?

    override class func canInit(with request: URLRequest) -> Bool { return true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { return request }
    override func startLoading() {
        guard let handler = MockURLProtocol.requestHandler else { fatalError() }
        do {
            let (response, data) = try handler(request)
            client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
            client?.urlProtocol(self, didLoad: data)
            client?.urlProtocolDidFinishLoading(self)
        } catch {
            client?.urlProtocol(self, didFailWithError: error)
        }
    }
    override func stopLoading() {}
}

final class LLMClientTests: XCTestCase {
    func testGenerateSentencesSuccess() async throws {
        let config = LLMConfig(apiKey: "test", endpoint: "https://api.test.com/v1/chat/completions", model: "test-model")
        let sessionConfig = URLSessionConfiguration.ephemeral
        sessionConfig.protocolClasses = [MockURLProtocol.self]
        let session = URLSession(configuration: sessionConfig)
        let client = LLMClient(config: config, session: session)

        MockURLProtocol.requestHandler = { request in
            let response = HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: nil)!
            let json = """
            {
                "choices": [
                    { "message": { "content": "[\\"First sentence.\\", \\"Second sentence.\\"]" } }
                ]
            }
            """
            return (response, json.data(using: .utf8)!)
        }

        let sentences = try await client.generateVariedSentences(word: "test")
        XCTAssertEqual(sentences.count, 2)
        XCTAssertEqual(sentences[0], "First sentence.")
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd apps/ios/SenWordsCore && swift test --filter LLMClientTests`
Expected: FAIL (Cannot find 'LLMConfig' in scope)

- [ ] **Step 3: Write minimal implementation**

Create `apps/ios/SenWordsCore/Sources/SenWordsCore/LLMClient.swift`:
```swift
import Foundation

public struct LLMConfig {
    public let apiKey: String
    public let endpoint: String
    public let model: String

    public init(apiKey: String, endpoint: String, model: String) {
        self.apiKey = apiKey
        self.endpoint = endpoint
        self.model = model
    }
}

public enum LLMError: Error {
    case invalidURL
    case networkError(Error)
    case invalidResponse
    case parsingError
}

struct ChatRequest: Codable {
    let model: String
    let messages: [ChatMessage]
}

struct ChatMessage: Codable {
    let role: String
    let content: String
}

struct ChatResponse: Codable {
    struct Choice: Codable {
        struct Message: Codable {
            let content: String
        }
        let message: Message
    }
    let choices: [Choice]
}

public class LLMClient {
    public let config: LLMConfig
    private let session: URLSession

    public init(config: LLMConfig, session: URLSession = .shared) {
        self.config = config
        self.session = session
    }

    public func generateVariedSentences(word: String) async throws -> [String] {
        guard let url = URL(string: config.endpoint) else { throw LLMError.invalidURL }

        let prompt = """
        You are a helpful language tutor.
        Generate 2 distinct, natural English sentences using the word "\(word)".
        Return ONLY a JSON array of strings.
        """

        let requestBody = ChatRequest(
            model: config.model,
            messages: [.init(role: "user", content: prompt)]
        )

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.addValue("Bearer \(config.apiKey)", forHTTPHeaderField: "Authorization")
        request.addValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(requestBody)

        let (data, response) = try await session.data(for: request)

        guard let httpResponse = response as? HTTPURLResponse, httpResponse.statusCode == 200 else {
            throw LLMError.invalidResponse
        }

        let chatResponse = try JSONDecoder().decode(ChatResponse.self, from: data)
        guard let content = chatResponse.choices.first?.message.content,
              let contentData = content.data(using: .utf8) else {
            throw LLMError.parsingError
        }

        let sentences = try JSONDecoder().decode([String].self, from: contentData)
        return sentences
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd apps/ios/SenWordsCore && swift test --filter LLMClientTests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/ios/SenWordsCore/Tests/SenWordsCoreTests/LLMClientTests.swift apps/ios/SenWordsCore/Sources/SenWordsCore/LLMClient.swift
git commit -m "feat: add BYOK LLMClient for varied sentence generation"
```

### Task 4: Review Session State Machine

**Files:**
- Create: `apps/ios/SenWordsCore/Tests/SenWordsCoreTests/ReviewSessionTests.swift`
- Create: `apps/ios/SenWordsCore/Sources/SenWordsCore/ReviewSession.swift`

- [ ] **Step 1: Write the failing test**

Create `apps/ios/SenWordsCore/Tests/SenWordsCoreTests/ReviewSessionTests.swift`:
```swift
import XCTest
@testable import SenWordsCore

final class ReviewSessionTests: XCTestCase {
    func testReviewProgression() {
        let item = WordItem(word: "test", definition: "test", context: "test", sourceUrl: "")
        let session = ReviewSession(item: item)

        XCTAssertEqual(session.currentState, .stage1ContextReplay)

        session.submitAnswer(stage1Correct: true)
        XCTAssertEqual(session.currentState, .stage2VariedExposure)

        session.submitAnswer(stage2Correct: true)
        XCTAssertEqual(session.currentState, .stage3ActiveProduction)

        session.completeProduction(feedback: "Good")
        XCTAssertEqual(session.currentState, .completed(success: true))
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd apps/ios/SenWordsCore && swift test --filter ReviewSessionTests`
Expected: FAIL (Cannot find 'ReviewSession' in scope)

- [ ] **Step 3: Write minimal implementation**

Create `apps/ios/SenWordsCore/Sources/SenWordsCore/ReviewSession.swift`:
```swift
import Foundation

public enum ReviewStage: Equatable {
    case stage1ContextReplay
    case stage2VariedExposure
    case stage3ActiveProduction
    case completed(success: Bool)
}

public class ReviewSession {
    public let item: WordItem
    public private(set) var currentState: ReviewStage = .stage1ContextReplay
    private var failedAnyStage = false

    public init(item: WordItem) {
        self.item = item
    }

    public func submitAnswer(stage1Correct: Bool) {
        guard currentState == .stage1ContextReplay else { return }
        if !stage1Correct { failedAnyStage = true }
        currentState = .stage2VariedExposure
    }

    public func submitAnswer(stage2Correct: Bool) {
        guard currentState == .stage2VariedExposure else { return }
        if !stage2Correct { failedAnyStage = true }
        currentState = .stage3ActiveProduction
    }

    public func completeProduction(feedback: String) {
        guard currentState == .stage3ActiveProduction else { return }
        currentState = .completed(success: !failedAnyStage)
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd apps/ios/SenWordsCore && swift test --filter ReviewSessionTests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/ios/SenWordsCore/Tests/SenWordsCoreTests/ReviewSessionTests.swift apps/ios/SenWordsCore/Sources/SenWordsCore/ReviewSession.swift
git commit -m "feat: implement ReviewSession state machine"
```