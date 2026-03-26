import Foundation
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
