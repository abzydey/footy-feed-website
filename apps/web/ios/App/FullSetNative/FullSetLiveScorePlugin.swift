import ActivityKit
import Capacitor
import Foundation

// Puts a game on the Lock Screen from the web app (src/lib/nativeExtras.ts)
// and hands back the address the server sends its scores to.
@objc(FullSetLiveScorePlugin)
public class FullSetLiveScorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FullSetLiveScorePlugin"
    public let jsName = "FullSetLiveScore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
    ]

    @objc func status(_ call: CAPPluginCall) {
        guard #available(iOS 17.0, *) else {
            call.resolve(["supported": false, "active": false])
            return
        }
        call.resolve([
            "supported": ActivityAuthorizationInfo().areActivitiesEnabled,
            "active": activities(call.getString("gameId")).contains { $0.activityState == .active },
        ])
    }

    @objc func start(_ call: CAPPluginCall) {
        guard #available(iOS 17.0, *) else {
            call.unavailable("Needs iOS 17")
            return
        }
        guard let gameId = call.getString("gameId"), let home = call.getString("home"), let away = call.getString("away") else {
            call.reject("Missing game")
            return
        }
        let attributes = GameActivityAttributes(
            gameId: gameId,
            round: call.getString("round") ?? "",
            home: home,
            away: away,
            homeColors: call.getArray("homeColors", String.self) ?? [],
            awayColors: call.getArray("awayColors", String.self) ?? [],
            kickoff: call.getDouble("kickoff") ?? 0
        )
        let state = GameActivityAttributes.ContentState(
            status: call.getString("status") ?? "SCHEDULED",
            homeScore: call.getInt("homeScore") ?? 0,
            awayScore: call.getInt("awayScore") ?? 0,
            clock: call.getString("clock") ?? ""
        )
        let old = activities(gameId)
        Task {
            for activity in old {
                await activity.end(nil, dismissalPolicy: .immediate)
            }
            do {
                let activity = try Activity.request(
                    attributes: attributes,
                    content: ActivityContent(state: state, staleDate: nil),
                    pushType: .token
                )
                guard let token = await Self.token(of: activity) else {
                    await activity.end(nil, dismissalPolicy: .immediate)
                    call.reject("No address for the card")
                    return
                }
                call.resolve(["token": token])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        guard #available(iOS 17.0, *) else {
            call.resolve()
            return
        }
        let running = activities(call.getString("gameId"))
        Task {
            for activity in running {
                await activity.end(nil, dismissalPolicy: .immediate)
            }
            call.resolve()
        }
    }

    @available(iOS 17.0, *)
    private func activities(_ gameId: String?) -> [Activity<GameActivityAttributes>] {
        Activity<GameActivityAttributes>.activities.filter { $0.attributes.gameId == gameId }
    }

    // Apple gives the address a moment after the card appears.
    @available(iOS 17.0, *)
    private static func token(of activity: Activity<GameActivityAttributes>) async -> String? {
        await withTaskGroup(of: String?.self) { group in
            group.addTask {
                for await data in activity.pushTokenUpdates {
                    return data.map { String(format: "%02x", $0) }.joined()
                }
                return nil
            }
            group.addTask {
                try? await Task.sleep(nanoseconds: 10_000_000_000)
                return nil
            }
            let first = await group.next() ?? nil
            group.cancelAll()
            return first
        }
    }
}
