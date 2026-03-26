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
