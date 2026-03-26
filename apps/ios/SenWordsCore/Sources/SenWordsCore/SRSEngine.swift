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
