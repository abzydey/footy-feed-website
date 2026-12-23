# iPhone extras (iOS 17 and later)

**Home Screen widget:** a fan's club, days to its next game (a live clock in the last 24 hours) and,
in the wider size, its newest headline. Small, medium and Lock Screen sizes.
The club is chosen on the widget: press and hold, Edit Widget.

**Live score on the Lock Screen** (`../FullSetNative/GameActivity*.swift`,
`FullSetLiveScorePlugin.swift`): offered on a game from 4 hours before kick-off.
The server sends each score (`apps/api/src/lib/liveActivities.ts`) through
Firebase, which needs an APNs *key* (.p8) in the Firebase project's Cloud
Messaging settings; the older certificates don't cover Live Activities.

**App icons** (`../FullSetNative/AppIcons.xcassets`, `FullSetAppIconPlugin.swift`):
made by `node scripts/app-icon-choices.mjs`. These don't need the profile below.

None of it is in the Xcode project in git. `ios/add-native.rb` adds it during a
Codemagic build:

- **"iOS widget check"** compiles everything without signing. Run this first
  after changing the Swift: it can't be compiled in a cloud session.
- **"iOS release"** tries it first and leaves out what doesn't compile, so it
  can't stop an app update. The widget and Lock Screen score go in only once
  the widget's Apple profile exists.

One-off setup, by the owner:

1. developer.apple.com → Identifiers → new App ID `au.fullset.app.widget`
   (no extra capabilities).
2. Profiles → new App Store profile for `au.fullset.app.widget`, with the same
   distribution certificate as the app.
3. Codemagic → Team settings → Code signing identities → iOS provisioning
   profiles → fetch it.
