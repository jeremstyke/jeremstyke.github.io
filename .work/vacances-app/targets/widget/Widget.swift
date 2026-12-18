// Widget « Vacances scolaires » : compte à rebours jusqu'aux prochaines vacances (ou jusqu'à la reprise).
// La zone se choisit en modifiant le widget (appui long > Modifier le widget). Aucune donnée réseau.
import WidgetKit
import SwiftUI
import AppIntents

enum ZoneChoix: String, AppEnum {
  case A, B, C, Corse, Guadeloupe, Martinique, Guyane, Reunion, Mayotte
  static var typeDisplayRepresentation: TypeDisplayRepresentation = "Zone"
  static var caseDisplayRepresentations: [ZoneChoix: DisplayRepresentation] = [
    .A: "Zone A", .B: "Zone B", .C: "Zone C", .Corse: "Corse", .Guadeloupe: "Guadeloupe",
    .Martinique: "Martinique", .Guyane: "Guyane", .Reunion: "La Réunion", .Mayotte: "Mayotte",
  ]
  var cle: String { self == .Reunion ? "Réunion" : rawValue }
  var titre: String { ["A", "B", "C"].contains(rawValue) ? "Zone \(rawValue)" : (self == .Reunion ? "La Réunion" : rawValue) }
}

struct Reglage: WidgetConfigurationIntent {
  static var title: LocalizedStringResource = "Votre zone"
  static var description = IntentDescription("Choisissez la zone de vacances scolaires.")
  @Parameter(title: "Zone", default: .A) var zone: ZoneChoix
}

struct Etat {
  let enVacances: Bool
  let jours: Int
  let titre: String
  let ligne: String
  let suivantes: [(String, String)]
}

let fmtIso: DateFormatter = { let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "fr_FR"); f.dateFormat = "yyyy-MM-dd"; return f }()
let fmtCourt: DateFormatter = { let f = DateFormatter(); f.locale = Locale(identifier: "fr_FR"); f.dateFormat = "EEE d MMM"; return f }()

func titreVac(_ n: String) -> String {
  if n.hasPrefix("Pont") || n.hasPrefix("Après") || n.hasPrefix("Grandes") { return n }
  if ["Hiver", "Été", "Été austral", "Hiver austral"].contains(n) { return "Vacances d'" + n.lowercased() }
  if n == "Toussaint" { return "Vacances de la Toussaint" }
  if n == "Printemps" || n == "Carnaval" { return "Vacances de " + n.lowercased() }
  return "Vacances de " + n
}

func calcul(zone: String, jour: Date) -> Etat {
  let cal = Calendar(identifier: .gregorian)
  let t = cal.startOfDay(for: jour)
  let ps = (VAC[zone] ?? []).filter { !$0.n.hasPrefix("Pont") }
  func d(_ s: String) -> Date { cal.startOfDay(for: fmtIso.date(from: s) ?? t) }
  func ecart(_ s: String) -> Int { cal.dateComponents([.day], from: t, to: d(s)).day ?? 0 }
  if let en = ps.first(where: { d($0.d) <= t && $0.f != nil && t < d($0.f!) }) {
    let suite = ps.filter { d($0.d) > t }.prefix(2).map { (titreVac($0.n), fmtCourt.string(from: d($0.d))) }
    return Etat(enVacances: true, jours: ecart(en.f!), titre: titreVac(en.n), ligne: "Reprise " + fmtCourt.string(from: d(en.f!)), suivantes: Array(suite))
  }
  if let av = ps.first(where: { d($0.d) > t }) {
    let suite = ps.filter { d($0.d) > d(av.d) }.prefix(2).map { (titreVac($0.n), fmtCourt.string(from: d($0.d))) }
    return Etat(enVacances: false, jours: ecart(av.d), titre: titreVac(av.n), ligne: "Dès le " + fmtCourt.string(from: d(av.d)), suivantes: Array(suite))
  }
  return Etat(enVacances: false, jours: 0, titre: "Dates à venir", ligne: "Bientôt publiées", suivantes: [])
}

struct Entree: TimelineEntry { let date: Date; let zone: ZoneChoix; let etat: Etat }

struct Fournisseur: AppIntentTimelineProvider {
  func placeholder(in context: Context) -> Entree { Entree(date: Date(), zone: .A, etat: calcul(zone: "A", jour: Date())) }
  func snapshot(for configuration: Reglage, in context: Context) async -> Entree { Entree(date: Date(), zone: configuration.zone, etat: calcul(zone: configuration.zone.cle, jour: Date())) }
  func timeline(for configuration: Reglage, in context: Context) async -> Timeline<Entree> {
    let cal = Calendar(identifier: .gregorian)
    var l: [Entree] = []
    let debut = cal.startOfDay(for: Date())
    for i in 0..<8 {
      let jour = i == 0 ? Date() : cal.date(byAdding: .day, value: i, to: debut)!.addingTimeInterval(60)
      l.append(Entree(date: jour, zone: configuration.zone, etat: calcul(zone: configuration.zone.cle, jour: jour)))
    }
    return Timeline(entries: l, policy: .atEnd)
  }
}

struct Vue: View {
  @Environment(\.widgetFamily) var famille
  let e: Entree
  var phrase: String { e.etat.enVacances ? "jour\(e.etat.jours > 1 ? "s" : "") avant la reprise" : "jour\(e.etat.jours > 1 ? "s" : "") avant" }
  var body: some View {
    switch famille {
    case .accessoryCircular:
      VStack(spacing: 0) { Text("\(e.etat.jours)").font(.system(size: 22, weight: .heavy, design: .rounded)); Text(e.etat.enVacances ? "reprise" : "vac.").font(.system(size: 10, weight: .semibold)) }
        .containerBackground(for: .widget) { Color.clear }
    case .accessoryRectangular:
      VStack(alignment: .leading, spacing: 1) {
        Text(e.etat.enVacances ? "En vacances" : e.etat.titre).font(.system(size: 13, weight: .bold)).lineLimit(1)
        Text("J-\(e.etat.jours) \(e.etat.enVacances ? "avant la reprise" : "")").font(.system(size: 15, weight: .heavy, design: .rounded))
        Text(e.etat.ligne).font(.system(size: 12)).lineLimit(1)
      }.containerBackground(for: .widget) { Color.clear }
    case .systemMedium:
      HStack(alignment: .top, spacing: 14) {
        compteur
        VStack(alignment: .leading, spacing: 6) {
          Text("Ensuite").font(.system(size: 12, weight: .bold)).foregroundStyle(.white.opacity(0.75))
          ForEach(Array(e.etat.suivantes.enumerated()), id: \.offset) { _, s in
            VStack(alignment: .leading, spacing: 0) {
              Text(s.0).font(.system(size: 13, weight: .bold)).foregroundStyle(.white).lineLimit(1)
              Text(s.1).font(.system(size: 12, weight: .medium)).foregroundStyle(.white.opacity(0.85))
            }
          }
          Spacer(minLength: 0)
        }
        Spacer(minLength: 0)
      }
      .containerBackground(for: .widget) { fond }
    default:
      compteur.containerBackground(for: .widget) { fond }
    }
  }
  var fond: some View {
    ZStack(alignment: .topTrailing) {
      (e.etat.enVacances ? Color(red: 0.086, green: 0.639, blue: 0.29) : Color(red: 0.106, green: 0.31, blue: 0.82))
      Circle().fill(Color(red: 1, green: 0.718, blue: 0.012)).frame(width: 90, height: 90).offset(x: 34, y: -34)
    }
  }
  var compteur: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(e.zone.titre).font(.system(size: 12, weight: .bold)).foregroundStyle(.white.opacity(0.85))
      Spacer(minLength: 0)
      Text("\(e.etat.jours)").font(.system(size: 46, weight: .heavy, design: .rounded)).foregroundStyle(.white).minimumScaleFactor(0.6)
      Text(phrase).font(.system(size: 12, weight: .semibold)).foregroundStyle(.white.opacity(0.9)).lineLimit(1)
      Text(e.etat.enVacances ? e.etat.ligne : e.etat.titre.replacingOccurrences(of: "Vacances ", with: "les vacances ")).font(.system(size: 12, weight: .bold)).foregroundStyle(.white).lineLimit(2).minimumScaleFactor(0.8)
    }
  }
}

struct VacancesWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "VacancesWidget", intent: Reglage.self, provider: Fournisseur()) { e in Vue(e: e) }
      .configurationDisplayName("Prochaines vacances")
      .description("Le compte à rebours jusqu'aux prochaines vacances scolaires.")
      .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryCircular])
  }
}

@main
struct Paquet: WidgetBundle { var body: some Widget { VacancesWidget() } }
