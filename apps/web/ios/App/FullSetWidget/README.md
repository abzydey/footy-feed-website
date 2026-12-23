# Home Screen widget (iPhone, iOS 17 and later)

A fan's club, days to its next game (a live clock in the last 24 hours) and,
in the wider size, its newest headline. Small, medium and Lock Screen sizes.
The club is chosen on the widget: press and hold, Edit Widget.

It isn't in the Xcode project in git. `ios/add-widget.rb` adds it during a
Codemagic build:

- **"iOS widget check"** compiles it without signing. Run this first after
  changing the Swift: it can't be compiled in a cloud session.
- **"iOS release"** adds it only once its Apple profile exists. Without the
  profile the app builds as before, without the widget.

One-off setup, by the owner:

1. developer.apple.com → Identifiers → new App ID `au.fullset.app.widget`
   (no extra capabilities).
2. Profiles → new App Store profile for `au.fullset.app.widget`, with the same
   distribution certificate as the app.
3. Codemagic → Team settings → Code signing identities → iOS provisioning
   profiles → fetch it.
