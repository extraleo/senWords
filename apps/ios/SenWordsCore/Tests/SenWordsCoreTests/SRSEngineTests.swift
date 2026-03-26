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
