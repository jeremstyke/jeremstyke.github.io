/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: "widget",
  name: "VacancesWidget",
  displayName: "Vacances scolaires",
  bundleIdentifier: ".widget",
  deploymentTarget: "17.0",
  colors: { $accent: "#1B4FD1", $widgetBackground: "#1B4FD1" },
  frameworks: ["SwiftUI", "WidgetKit", "AppIntents"],
});
