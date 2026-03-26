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
