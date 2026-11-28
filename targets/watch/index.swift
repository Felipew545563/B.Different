// DailyFlow — app Apple Watch (SwiftUI). ESPECIFICACAO §12 Fase 9.
// Mostra a "frase atual" gravada pela app no App Group (ver widgetSync.ts).
// Estado inicial garantido mesmo que a app nunca tenha aberto.

import SwiftUI

private let appGroup = "group.com.dailyflow.app"
private let quoteKey = "currentQuote"

struct QuotePayload: Decodable {
  let id: String
  let text: String
  let author: String?
}

func loadWatchQuote() -> (text: String, author: String?) {
  let fallback = ("Começa pequeno, mas começa hoje.", nil as String?)
  guard
    let defaults = UserDefaults(suiteName: appGroup),
    let raw = defaults.string(forKey: quoteKey),
    let data = raw.data(using: .utf8),
    let payload = try? JSONDecoder().decode(QuotePayload.self, from: data)
  else {
    return fallback
  }
  return (payload.text, payload.author)
}

struct ContentView: View {
  @State private var quote = loadWatchQuote()

  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 8) {
        Text("“\(quote.text)”")
          .font(.headline)
          .minimumScaleFactor(0.6)
        if let author = quote.author, !author.isEmpty {
          Text("— \(author)")
            .font(.caption2)
            .foregroundColor(.secondary)
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(.horizontal, 4)
    }
    .onAppear { quote = loadWatchQuote() }
  }
}

@main
struct DailyFlowWatchApp: App {
  var body: some Scene {
    WindowGroup {
      ContentView()
    }
  }
}
