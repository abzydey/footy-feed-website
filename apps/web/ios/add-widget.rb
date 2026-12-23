# Adds the Home Screen widget (App/FullSetWidget) to the Xcode project as an
# app extension. Run by codemagic.yaml on the build machine, so the project
# in git stays as Capacitor made it and a build without the widget's Apple
# profile still works. Safe to run twice.
#   ruby apps/web/ios/add-widget.rb
require "xcodeproj"

NAME = "FullSetWidget"
project = Xcodeproj::Project.open(File.join(__dir__, "App/App.xcodeproj"))
app = project.targets.find { |t| t.name == "App" } or abort "No App target"
if project.targets.any? { |t| t.name == NAME }
  puts "#{NAME} is already in the project"
  exit
end

widget = project.new_target(:app_extension, NAME, :ios, "17.0")
group = project.main_group.new_group(NAME, NAME)
widget.add_file_references([group.new_file("FullSetWidget.swift")])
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

project.save
puts "Added #{NAME} (#{release["PRODUCT_BUNDLE_IDENTIFIER"]}.widget)"
