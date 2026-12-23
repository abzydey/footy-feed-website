import ActivityKit
import SwiftUI
import WidgetKit

// The live score on the Lock Screen and in the Dynamic Island. Widget target
// only; the club bands follow ClubCanvas.tsx.
@available(iOS 17.0, *)
struct GameActivityWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: GameActivityAttributes.self) { context in
            GameCard(game: context.attributes, state: context.state, stale: context.isStale)
                .activityBackgroundTint(.fullSetNavy)
                .activitySystemActionForegroundColor(.white)
                .widgetURL(link(context.attributes))
        } dynamicIsland: { context in
            let game = context.attributes
            let state = context.state
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    side(game.home, game.homeColors, score(state, state.homeScore))
                }
                DynamicIslandExpandedRegion(.trailing) {
                    side(game.away, game.awayColors, score(state, state.awayScore))
                }
                DynamicIslandExpandedRegion(.bottom) {
                    GameClock(game: game, state: state, stale: context.isStale)
                        .font(.system(size: 14, weight: .semibold))
                }
            } compactLeading: {
                HStack(spacing: 5) {
                    ClubBar(colors: game.homeColors)
                    Text(score(state, state.homeScore)).monospacedDigit().bold()
                }
            } compactTrailing: {
                HStack(spacing: 5) {
                    Text(score(state, state.awayScore)).monospacedDigit().bold()
                    ClubBar(colors: game.awayColors)
                }
            } minimal: {
                Text(state.status == "SCHEDULED" ? "FS" : "\(state.homeScore)-\(state.awayScore)")
                    .font(.system(size: 12, weight: .bold))
                    .minimumScaleFactor(0.6)
            }
            .widgetURL(link(game))
        }
    }

    private func link(_ game: GameActivityAttributes) -> URL? {
        URL(string: "https://www.fullset.au/games/\(game.gameId)")
    }

    private func score(_ state: GameActivityAttributes.ContentState, _ points: Int) -> String {
        state.status == "SCHEDULED" ? "" : "\(points)"
    }

    private func side(_ name: String, _ colors: [String], _ score: String) -> some View {
        VStack(spacing: 2) {
            HStack(spacing: 6) {
                ClubBar(colors: colors)
                Text(name).font(.system(size: 13, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7)
            }
            Text(score).font(.system(size: 28, weight: .black).monospacedDigit()).italic()
        }
    }
}

@available(iOS 17.0, *)
private struct GameCard: View {
    let game: GameActivityAttributes
    let state: GameActivityAttributes.ContentState
    let stale: Bool

    var body: some View {
        VStack(spacing: 8) {
            HStack(alignment: .center, spacing: 10) {
                name(game.home).frame(maxWidth: .infinity, alignment: .leading)
                middle.layoutPriority(1)
                name(game.away).frame(maxWidth: .infinity, alignment: .trailing)
            }
            HStack {
                Text(game.round).opacity(0.75)
                Spacer()
                GameClock(game: game, state: state, stale: stale)
            }
            .font(.system(size: 13, weight: .semibold))
        }
        .foregroundStyle(.white)
        .padding(.horizontal, 18)
        .padding(.vertical, 14)
        .background(MatchBackground(home: game.homeColors, away: game.awayColors))
    }

    @ViewBuilder private var middle: some View {
        if state.status == "SCHEDULED" {
            Text("v").font(.system(size: 22, weight: .black)).italic()
        } else {
            Text("\(state.homeScore)\u{2013}\(state.awayScore)")
                .font(.system(size: 40, weight: .black).monospacedDigit())
                .italic()
                .contentTransition(.numericText())
        }
    }

    private func name(_ text: String) -> some View {
        Text(text.uppercased())
            .font(.system(size: 18, weight: .black))
            .italic()
            .lineLimit(1)
            .minimumScaleFactor(0.55)
    }
}

// "Kick-off in 1:04:10", "● 52'", "Half-time", "Full time".
@available(iOS 17.0, *)
private struct GameClock: View {
    let game: GameActivityAttributes
    let state: GameActivityAttributes.ContentState
    let stale: Bool

    var body: some View {
        switch state.status {
        case "FULL_TIME":
            Text("Full time")
        case "LIVE" where stale:
            Text("Open for the latest")
        case "LIVE":
            Text(state.clock == "HT" ? "Half-time" : "\u{25CF} \(state.clock.isEmpty ? "Live" : state.clock)")
                .foregroundStyle(state.clock == "HT" ? .white : Color(hex: 0xFF6B2C))
        default:
            let kickoff = Date(timeIntervalSince1970: game.kickoff)
            if kickoff > Date() {
                HStack(spacing: 4) {
                    Text("Kick-off in")
                    Text(timerInterval: Date()...kickoff, countsDown: true)
                        .monospacedDigit()
                        .frame(width: 62, alignment: .leading)
                }
            } else {
                Text("Kick-off")
            }
        }
    }
}

private struct ClubBar: View {
    let colors: [String]

    var body: some View {
        VStack(spacing: 0) {
            Color(css: colors.first)
            Color(css: colors.dropFirst().first ?? colors.first)
        }
        .frame(width: 5, height: 18)
        .clipShape(Capsule())
        .overlay(Capsule().stroke(.white.opacity(0.35), lineWidth: 0.5))
    }
}

// Both clubs' colours meeting on the rake, under the navy shade.
private struct MatchBackground: View {
    let home: [String]
    let away: [String]

    var body: some View {
        GeometryReader { geo in
            let lean = geo.size.height * 0.287
            let mid = geo.size.width / 2
            ZStack {
                Color(css: home.first)
                Path { path in
                    path.move(to: CGPoint(x: mid + lean / 2, y: 0))
                    path.addLine(to: CGPoint(x: geo.size.width, y: 0))
                    path.addLine(to: CGPoint(x: geo.size.width, y: geo.size.height))
                    path.addLine(to: CGPoint(x: mid - lean / 2, y: geo.size.height))
                    path.closeSubpath()
                }
                .fill(Color(css: away.first))
                LinearGradient(colors: [.fullSetNavy.opacity(0.9), .fullSetNavy.opacity(0.5)], startPoint: .bottom, endPoint: .top)
            }
        }
    }
}

private extension Color {
    init(css: String?) {
        self.init(hex: UInt32((css ?? "").dropFirst(), radix: 16) ?? 0x25346A)
    }
}
