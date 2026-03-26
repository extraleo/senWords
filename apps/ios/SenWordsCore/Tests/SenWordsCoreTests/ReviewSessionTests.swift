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
