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
