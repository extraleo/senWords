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
