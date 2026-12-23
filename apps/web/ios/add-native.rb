# Adds the iPhone-only extras to the Xcode project: the app icon choices
# (App/FullSetNative) and, with --widget, the Home Screen widget and the live
# score on the Lock Screen (App/FullSetWidget). Run by codemagic.yaml on the
# build machine, after `cap sync`, so the project in git stays as Capacitor
# made it. Safe to run twice.
#   ruby apps/web/ios/add-native.rb [--widget]
require "json"
require "xcodeproj"

NAME = "FullSetWidget"
project = Xcodeproj::Project.open(File.join(__dir__, "App/App.xcodeproj"))
app = project.targets.find { |t| t.name == "App" } or abort "No App target"
WITH_WIDGET = ARGV.include?("--widget")
if project.main_group["FullSetNative"]
  puts "The extras are already in the project"
  exit
end

# App icons, and the plugin that switches them.
native = project.main_group.new_group("FullSetNative", "FullSetNative")
app.add_file_references([native.new_file("FullSetAppIconPlugin.swift")])
app.add_resources([native.new_file("AppIcons.xcassets")])
icons = Dir[File.join(__dir__, "App/FullSetNative/AppIcons.xcassets/*.appiconset")].map { |d| File.basename(d, ".appiconset") }.sort
app.build_configurations.each { |c| c.build_settings["ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES"] = icons.join(" ") }

# Capacitor loads the plugins named in this file, which `cap sync` writes.
def register(plugin)
  path = File.join(__dir__, "App/App/capacitor.config.json")
  config = JSON.parse(File.read(path))
  config["packageClassList"] = (config["packageClassList"] || []) | [plugin]
  File.write(path, JSON.pretty_generate(config))
end
register("FullSetAppIconPlugin")

unless WITH_WIDGET
  project.save
  puts "Added #{icons.size} app icons (no widget)"
  exit
end

widget = project.new_target(:app_extension, NAME, :ios, "17.0")
group = project.main_group.new_group(NAME, NAME)
shared = native.new_file("GameActivity.swift")
widget.add_file_references([group.new_file("FullSetWidget.swift"), native.new_file("GameActivityView.swift"), shared])
app.add_file_references([native.new_file("FullSetLiveScorePlugin.swift"), shared])
group.new_file("Info.plist")

release = app.build_configurations.find { |c| c.name == "Release" }.build_settings
widget.build_configurations.each do |config|
  config.build_settings.merge!(
    "PRODUCT_NAME" => "$(TARGET_NAME)",
    "PRODUCT_BUNDLE_IDENTIFIER" => "#{release["PRODUCT_BUNDLE_IDENTIFIER"]}.widget",
    # Apple wants both the same as the app's.
    "MARKETING_VERSION" => release["MARKETING_VERSION"],
    "CURRENT_PROJECT_VERSION" => release["CURRENT_PROJECT_VERSION"],
    "INFOPLIST_FILE" => "#{NAME}/Info.plist",
    "GENERATE_INFOPLIST_FILE" => "NO",
    "IPHONEOS_DEPLOYMENT_TARGET" => "17.0",
    "TARGETED_DEVICE_FAMILY" => "1",
    "SWIFT_VERSION" => "5.0",
    "CODE_SIGN_STYLE" => "Automatic",
    "SKIP_INSTALL" => "YES",
    "APPLICATION_EXTENSION_API_ONLY" => "YES",
    "LD_RUNPATH_SEARCH_PATHS" => ["$(inherited)", "@executable_path/Frameworks", "@executable_path/../../Frameworks"],
  )
end

app.add_dependency(widget)
embed = app.new_copy_files_build_phase("Embed Foundation Extensions")
embed.symbol_dst_subfolder_spec = :plug_ins
embed.add_file_reference(widget.product_reference).settings = { "ATTRIBUTES" => ["RemoveHeadersOnCopy"] }

register("FullSetLiveScorePlugin")
plist_path = File.join(__dir__, "App/App/Info.plist")
# As text: a comment in it isn't strict XML, which the plist reader refuses.
plist = File.read(plist_path)
keys = %w[NSSupportsLiveActivities NSSupportsLiveActivitiesFrequentUpdates].map { |k| "\t<key>#{k}</key>\n\t<true/>\n" }.join
plist.sub!(%r{</dict>\s*</plist>\s*\z}) { |tail| keys + tail } or abort "Info.plist doesn't end as expected"
File.write(plist_path, plist)

project.save
puts "Added #{icons.size} app icons, the Lock Screen score and #{NAME} (#{release["PRODUCT_BUNDLE_IDENTIFIER"]}.widget)"
