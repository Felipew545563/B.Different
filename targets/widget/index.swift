// DailyFlow — Widget iOS (WidgetKit). ESPECIFICACAO §11.
// Lê a "frase atual" gravada pela app no App Group (ver src/features/widget/widgetSync.ts).
// Estado inicial garantido mesmo que a app nunca tenha aberto (§11 DoD).

import WidgetKit
import SwiftUI

private let appGroup = "group.com.dailyflow.app"
private let quoteKey = "currentQuote"

struct QuotePayload: Decodable {
  let id: String
  let text: String
  let author: String?
}

struct QuoteEntry: TimelineEntry {
  let date: Date
  let text: String
  let author: String?
  let deepLink: URL?
}

func loadQuote() -> QuoteEntry {
  let fallback = QuoteEntry(
    date: Date(),
    text: "Começa pequeno, mas começa hoje.",
    author: nil,
    deepLink: URL(string: "dailyflow://")
  )
  guard
    let defaults = UserDefaults(suiteName: appGroup),
    let raw = defaults.string(forKey: quoteKey),
    let data = raw.data(using: .utf8),
    let payload = try? JSONDecoder().decode(QuotePayload.self, from: data)
  else {
    return fallback
  }
  return QuoteEntry(
    date: Date(),
    text: payload.text,
    author: payload.author,
    deepLink: URL(string: "dailyflow://quote/\(payload.id)")
  )
}

struct Provider: TimelineProvider {
  func placeholder(in context: Context) -> QuoteEntry { loadQuote() }

  func getSnapshot(in context: Context, completion: @escaping (QuoteEntry) -> Void) {
    completion(loadQuote())
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<QuoteEntry>) -> Void) {
    let entry = loadQuote()
    // Atualiza pelo menos 1×/dia (§11): próxima timeline à meia-noite seguinte.
    let next = Calendar.current.date(byAdding: .hour, value: 6, to: Date()) ?? Date().addingTimeInterval(21_600)
    completion(Timeline(entries: [entry], policy: .after(next)))
  }
}

struct DailyFlowWidgetEntryView: View {
  var entry: QuoteEntry

  var body: some View {
    VStack(alignment: .leading, spacing: 8) {
      Text("“\(entry.text)”")
        .font(.system(size: 16, weight: .semibold))
        .minimumScaleFactor(0.6)
        .lineLimit(5)
      if let author = entry.author, !author.isEmpty {
        Text("— \(author)")
          .font(.system(size: 12))
          .foregroundColor(.secondary)
      }
      Spacer(minLength: 0)
      Text("DailyFlow")
        .font(.system(size: 10, weight: .bold))
        .foregroundColor(.accentColor)
    }
    .padding(14)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .widgetURL(entry.deepLink)
  }
}

@main
struct DailyFlowWidget: Widget {
  let kind: String = "DailyFlowWidget"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: Provider()) { entry in
      if #available(iOS 17.0, *) {
        DailyFlowWidgetEntryView(entry: entry)
          .containerBackground(.fill.tertiary, for: .widget)
      } else {
        DailyFlowWidgetEntryView(entry: entry)
          .padding()
          .background()
      }
    }
    .configurationDisplayName("DailyFlow")
    .description("Uma frase para te manter em movimento.")
    .supportedFamilies([.systemSmall, .systemMedium])
  }
}
