import ActivityKit
import Foundation

// A game on the Lock Screen: what never changes, then what the server sends
// each time the score moves. Compiled into both the app (which starts it) and
// the widget (which draws it). ContentState must match LiveState in
// apps/api/src/lib/liveActivities.ts.
@available(iOS 17.0, *)
struct GameActivityAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var status: String
        var homeScore: Int
        var awayScore: Int
        var clock: String
    }

    let gameId: String
    let round: String
    let home: String
    let away: String
    // "#RRGGBB": main colour, then the band.
    let homeColors: [String]
    let awayColors: [String]
    // Seconds since 1970.
    let kickoff: Double
}
