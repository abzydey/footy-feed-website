import Capacitor
import UIKit

// Changes the app's icon to one of AppIcons.xcassets, or back to the normal
// one (nil). iOS shows its own "You have changed the icon" message.
@objc(FullSetAppIconPlugin)
public class FullSetAppIconPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FullSetAppIconPlugin"
    public let jsName = "FullSetAppIcon"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
    ]

    @objc func get(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let app = UIApplication.shared
            call.resolve([
                "supported": app.supportsAlternateIcons,
                "name": app.alternateIconName ?? NSNull(),
            ])
        }
    }

    @objc func set(_ call: CAPPluginCall) {
        let name = call.getString("name")
        DispatchQueue.main.async {
            UIApplication.shared.setAlternateIconName(name) { error in
                if let error = error {
                    call.reject(error.localizedDescription)
                } else {
                    call.resolve()
                }
            }
        }
    }
}
