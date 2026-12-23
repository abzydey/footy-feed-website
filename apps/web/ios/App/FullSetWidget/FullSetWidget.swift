import AppIntents
import SwiftUI
import WidgetKit

// The Home Screen and Lock Screen widget: a fan's club, its next game and
// its newest headline, in the club's colours. The club is picked on the
// widget itself (press and hold, Edit Widget), so nothing is shared with the
// app. Data: GET /api/widget/:slug (apps/api/src/routes/widget.ts).
//
// Added to the Xcode project by ios/add-native.rb during a Codemagic build,
// not by hand: see README.md beside this file.

// MARK: - Clubs

enum Club: String, AppEnum, CaseIterable {
    case broncos, raiders, bulldogs, sharks, titans
    case seaEagles = "sea-eagles"
    case storm, warriors, knights, cowboys
    case chiefs = "png-chiefs"
    case eels, panthers
    case bears = "perth-bears"
    case rabbitohs, dragons, roosters, dolphins
    case tigers = "wests-tigers"

    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Club"

    static var caseDisplayRepresentations: [Club: DisplayRepresentation] = [
        .broncos: "Broncos", .raiders: "Raiders", .bulldogs: "Bulldogs", .sharks: "Sharks",
        .titans: "Titans", .seaEagles: "Sea Eagles", .storm: "Storm", .warriors: "Warriors",
        .knights: "Knights", .cowboys: "Cowboys", .chiefs: "Chiefs", .eels: "Eels",
        .panthers: "Panthers", .bears: "Bears", .rabbitohs: "Rabbitohs", .dragons: "Dragons",
        .roosters: "Roosters", .dolphins: "Dolphins", .tigers: "Tigers",
    ]

    // Main colour, then the two bands. Same as the website's club posters
    // (teamColors in apps/web/src/lib/teamBadge.ts).
    var colors: (UInt32, UInt32, UInt32) {
        switch self {
        case .broncos: return (0x6C1D45, 0xFABF16, 0xFABF16)
        case .raiders: return (0x36AF24, 0xFFFFFF, 0xFFFFFF)
        case .bulldogs: return (0x1A1ED5, 0xFFFFFF, 0xFFFFFF)
        case .sharks: return (0x6FD0EF, 0xFFFFFF, 0xFFFFFF)
        case .titans: return (0x00A4E2, 0xFFD02F, 0xFFD02F)
        case .seaEagles: return (0x741B47, 0xFFFFFF, 0xFFFFFF)
        case .storm: return (0x440085, 0xF9B019, 0xF9B019)
        case .warriors: return (0x0D249F, 0x008643, 0xDA291C)
        case .knights: return (0x0254A6, 0xEE3524, 0xEE3524)
        case .cowboys: return (0x082C5F, 0xFFDD02, 0xFFDD02)
        case .chiefs: return (0x2B2627, 0xFAAC1A, 0xE0201F)
        case .eels: return (0x043674, 0xFFD326, 0xFFD326)
        case .panthers: return (0x000000, 0xFFFFFF, 0xFFFFFF)
        case .bears: return (0x000000, 0xE4002B, 0xE4002B)
        case .rabbitohs: return (0xFD2500, 0x15943B, 0x15943B)
        case .dragons: return (0xC8102E, 0xFFFFFF, 0xFFFFFF)
        case .roosters: return (0x00305E, 0xFFFFFF, 0xE82C2E)
        case .dolphins: return (0xFC141D, 0xFFFFFF, 0xFFFFFF)
        case .tigers: return (0xF6730B, 0x000000, 0x000000)
        }
    }
}

struct ChooseClubIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "Choose your club"
    static var description = IntentDescription("The club this widget follows.")

    @Parameter(title: "Club")
    var club: Club?
}

// MARK: - Data

struct WidgetData: Codable {
    struct Game: Codable {
        let opponent: String
        let home: Bool
        let round: String
        let kickoffAt: Date
        let timeTbc: Bool
        let venue: String?
    }

    let club: String
    let next: Game?
    let headline: String?

    static func load(_ club: Club) async -> WidgetData? {
        let saved = URL.cachesDirectory.appending(path: "\(club.rawValue).json")
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        if let url = URL(string: "https://footy-feedapi-production.up.railway.app/api/widget/\(club.rawValue)"),
            let (body, response) = try? await URLSession.shared.data(from: url),
            (response as? HTTPURLResponse)?.statusCode == 200,
            let fresh = try? decoder.decode(WidgetData.self, from: body)
        {
            try? body.write(to: saved)
            return fresh
        }
        // Offline: what it showed last.
        guard let body = try? Data(contentsOf: saved) else { return nil }
        return try? decoder.decode(WidgetData.self, from: body)
    }
}

struct ClubEntry: TimelineEntry {
    let date: Date
    let club: Club?
    let data: WidgetData?
}

struct ClubProvider: AppIntentTimelineProvider {
    private static let sample = WidgetData(
        club: "Eels",
        next: .init(opponent: "Titans", home: true, round: "Round 1", kickoffAt: Date().addingTimeInterval(12 * 86_400), timeTbc: false, venue: "CommBank Stadium"),
        headline: nil
    )

    func placeholder(in context: Context) -> ClubEntry {
        ClubEntry(date: Date(), club: .eels, data: Self.sample)
    }

    func snapshot(for configuration: ChooseClubIntent, in context: Context) async -> ClubEntry {
        guard let club = configuration.club else {
            // The widget gallery shows a real-looking example.
            return context.isPreview ? placeholder(in: context) : ClubEntry(date: Date(), club: nil, data: nil)
        }
        return ClubEntry(date: Date(), club: club, data: await WidgetData.load(club))
    }

    func timeline(for configuration: ChooseClubIntent, in context: Context) async -> Timeline<ClubEntry> {
        let now = Date()
        guard let club = configuration.club else {
            return Timeline(entries: [ClubEntry(date: now, club: nil, data: nil)], policy: .never)
        }
        let data = await WidgetData.load(club)
        var entries = [ClubEntry(date: now, club: club, data: data)]
        // Redraw when the wording changes by itself: at midnight (days to go),
        // a day out (the clock starts) and at kick-off.
        let refresh = now.addingTimeInterval(data == nil ? 15 * 60 : 3 * 60 * 60)
        var changes: [Date] = []
        if let midnight = Calendar.current.nextDate(after: now, matching: DateComponents(hour: 0, minute: 0), matchingPolicy: .nextTime) {
            changes.append(midnight)
        }
        if let kickoff = data?.next?.kickoffAt {
            changes.append(kickoff.addingTimeInterval(-86_400))
            changes.append(kickoff)
        }
        for change in changes.sorted() where change > now && change < now.addingTimeInterval(2 * 86_400) {
            entries.append(ClubEntry(date: change, club: club, data: data))
        }
        return Timeline(entries: entries, policy: .after(refresh))
    }
}

// MARK: - Look

extension Color {
    init(hex: UInt32) {
        self.init(
            red: Double((hex >> 16) & 255) / 255,
            green: Double((hex >> 8) & 255) / 255,
            blue: Double(hex & 255) / 255
        )
    }

    static let fullSetNavy = Color(hex: 0x0B1533)
    static let fullSetPurple = Color(hex: 0xA855F7)
}

// Two raked bands of the club's colour under a navy shade: ClubCanvas.tsx.
struct ClubBackground: View {
    let club: Club?

    var body: some View {
        let colors = club?.colors ?? (0x142048, 0xA855F7, 0xA855F7)
        GeometryReader { geo in
            ZStack {
                Color(hex: colors.0)
                Group {
                    band(geo.size, at: 0.86, width: 0.13).fill(Color(hex: colors.1))
                    band(geo.size, at: 1.03, width: 0.03).fill(Color(hex: colors.2))
                }
                .mask(LinearGradient(colors: [.black, .clear], startPoint: .init(x: 0.5, y: 0.15), endPoint: .init(x: 0.5, y: 0.7)))
                LinearGradient(colors: [.fullSetNavy.opacity(0.75), .fullSetNavy.opacity(0.05)], startPoint: .leading, endPoint: .trailing)
                LinearGradient(colors: [.fullSetNavy.opacity(0.9), .clear], startPoint: .bottom, endPoint: .init(x: 0.5, y: 0.2))
            }
        }
    }

    private func band(_ size: CGSize, at left: CGFloat, width: CGFloat) -> Path {
        let lean = size.height * 0.287
        let x = size.width * left
        let w = size.width * width
        return Path { path in
            path.move(to: CGPoint(x: x, y: 0))
            path.addLine(to: CGPoint(x: x + w, y: 0))
            path.addLine(to: CGPoint(x: x + w - lean, y: size.height))
            path.addLine(to: CGPoint(x: x - lean, y: size.height))
            path.closeSubpath()
        }
    }
}

struct ClubWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: ClubEntry

    var body: some View {
        content
            .containerBackground(for: .widget) { ClubBackground(club: entry.club) }
            .widgetURL(URL(string: entry.club.map { "https://www.fullset.au/teams/\($0.rawValue)" } ?? "https://www.fullset.au/"))
    }

    @ViewBuilder private var content: some View {
        if family == .accessoryRectangular {
            lockScreen
        } else if entry.club == nil {
            message("Choose your club", "Press and hold, then Edit Widget.")
        } else if let data = entry.data {
            homeScreen(data)
        } else {
            message("No connection", "Your club will show when you're back online.")
        }
    }

    private func message(_ title: String, _ detail: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Spacer()
            Text(title).font(.system(size: 17, weight: .bold))
            Text(detail).font(.system(size: 13)).opacity(0.8)
        }
        .foregroundStyle(.white)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func homeScreen(_ data: WidgetData) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(data.club.uppercased())
                .font(.system(size: family == .systemSmall ? 17 : 20, weight: .black))
                .italic()
                .lineLimit(1)
                .minimumScaleFactor(0.7)
            Spacer(minLength: 4)
            if let game = data.next {
                countdown(to: game)
                Text("\(game.home ? "v" : "at") \(game.opponent)")
                    .font(.system(size: 15, weight: .bold))
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
                    .padding(.top, 3)
                Text(when(game))
                    .font(.system(size: 12))
                    .opacity(0.8)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
            } else {
                Text("No game scheduled").font(.system(size: 15, weight: .bold))
            }
            if family == .systemMedium, let headline = data.headline {
                Rectangle().fill(.white.opacity(0.2)).frame(height: 1).padding(.vertical, 7)
                Text(headline)
                    .font(.system(size: 13, weight: .semibold))
                    .lineLimit(1)
            }
        }
        .foregroundStyle(.white)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    @ViewBuilder private func countdown(to game: WidgetData.Game) -> some View {
        let size: CGFloat = family == .systemSmall ? 34 : 38
        Group {
            if game.kickoffAt <= entry.date {
                Text("On now")
            } else if !game.timeTbc && game.kickoffAt.timeIntervalSince(entry.date) <= 86_400 {
                // Ticks by itself.
                Text(timerInterval: entry.date...game.kickoffAt, countsDown: true)
            } else {
                Text(daysText(to: game.kickoffAt))
            }
        }
        .font(.system(size: size, weight: .black).monospacedDigit())
        .italic()
        .lineLimit(1)
        .minimumScaleFactor(0.6)
    }

    private func daysText(to date: Date) -> String {
        let calendar = Calendar.current
        let days = calendar.dateComponents([.day], from: calendar.startOfDay(for: entry.date), to: calendar.startOfDay(for: date)).day ?? 0
        return days <= 0 ? "Today" : days == 1 ? "1 day" : "\(days) days"
    }

    private func when(_ game: WidgetData.Game) -> String {
        let day = game.kickoffAt.formatted(.dateTime.weekday(.abbreviated).day().month(.abbreviated))
        return game.timeTbc ? "\(day), time TBC" : "\(day), \(game.kickoffAt.formatted(date: .omitted, time: .shortened))"
    }

    private var lockScreen: some View {
        VStack(alignment: .leading, spacing: 1) {
            if let data = entry.data, let game = data.next {
                Text("\(data.club) \(game.home ? "v" : "at") \(game.opponent)").font(.headline).lineLimit(1).minimumScaleFactor(0.8)
                if game.kickoffAt <= entry.date {
                    Text("On now")
                } else if !game.timeTbc && game.kickoffAt.timeIntervalSince(entry.date) <= 86_400 {
                    Text(timerInterval: entry.date...game.kickoffAt, countsDown: true).monospacedDigit()
                } else {
                    Text(daysText(to: game.kickoffAt))
                }
                Text(when(game)).font(.caption).lineLimit(1).minimumScaleFactor(0.8)
            } else if let data = entry.data {
                Text(data.club).font(.headline)
                Text("No game scheduled")
            } else {
                Text("Full Set").font(.headline)
                Text(entry.club == nil ? "Edit to choose your club" : "No connection")
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

// MARK: - Widget

struct NextGameWidget: Widget {
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: "au.fullset.app.next-game", intent: ChooseClubIntent.self, provider: ClubProvider()) { entry in
            ClubWidgetView(entry: entry)
        }
        .configurationDisplayName("Next game")
        .description("Your club's next game, counting down.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

@main
struct FullSetWidgets: WidgetBundle {
    var body: some Widget {
        NextGameWidget()
        GameActivityWidget()
    }
}
