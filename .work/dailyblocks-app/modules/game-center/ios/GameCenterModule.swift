// Game Center pour Daily Blocks (20 déc 2026) : connexion du joueur, envoi des scores, affichage des classements.
import ExpoModulesCore
import GameKit
import UIKit

final class GCFermeture: NSObject, GKGameCenterControllerDelegate {
  static let shared = GCFermeture()
  func gameCenterViewControllerDidFinish(_ vc: GKGameCenterViewController) {
    vc.dismiss(animated: true)
  }
}

public class GameCenterModule: Module {
  private func haut() -> UIViewController? {
    var vc = appContext?.utilities?.currentViewController()
    while let p = vc?.presentedViewController { vc = p }
    return vc
  }

  public func definition() -> ModuleDefinition {
    Name("GameCenter")

    // Connexion silencieuse au lancement ; Apple affiche sa fenêtre seulement si besoin
    Function("connecter") {
      DispatchQueue.main.async {
        GKLocalPlayer.local.authenticateHandler = { [weak self] vc, _ in
          if let vc = vc { self?.haut()?.present(vc, animated: true) }
        }
      }
    }

    Function("connecte") { () -> Bool in
      return GKLocalPlayer.local.isAuthenticated
    }

    AsyncFunction("envoyer") { (score: Int, ids: [String], promise: Promise) in
      guard GKLocalPlayer.local.isAuthenticated, score > 0 else { promise.resolve(false); return }
      GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: ids) { err in
        promise.resolve(err == nil)
      }
    }

    // Classement : si le joueur n'est pas (encore) reconnu, on relance la connexion Game Center
    // (fenêtre Apple si besoin), puis on ouvre le classement dès que c'est bon.
    AsyncFunction("voir") { (id: String, promise: Promise) in
      let ouvrir = { [weak self] in
        let vc = GKGameCenterViewController(leaderboardID: id, playerScope: .global, timeScope: .allTime)
        vc.gameCenterDelegate = GCFermeture.shared
        self?.haut()?.present(vc, animated: true)
      }
      if GKLocalPlayer.local.isAuthenticated { ouvrir(); promise.resolve(true); return }
      var fini = false
      GKLocalPlayer.local.authenticateHandler = { [weak self] vc, _ in
        if let vc = vc { self?.haut()?.present(vc, animated: true); return }
        if fini { return }
        fini = true
        if GKLocalPlayer.local.isAuthenticated { ouvrir(); promise.resolve(true) } else { promise.resolve(false) }
      }
    }.runOnQueue(.main)

    // Succès : envoyés une seule fois (gardés dans les réglages de l'appli après un envoi réussi)
    AsyncFunction("succes") { (ids: [String], promise: Promise) in
      guard GKLocalPlayer.local.isAuthenticated else { promise.resolve(0); return }
      let d = UserDefaults.standard
      let deja = Set(d.stringArray(forKey: "gc_succes") ?? [])
      let nouveaux = ids.filter { !deja.contains($0) }
      if nouveaux.isEmpty { promise.resolve(0); return }
      let liste = nouveaux.map { id -> GKAchievement in
        let a = GKAchievement(identifier: id)
        a.percentComplete = 100
        a.showsCompletionBanner = true
        return a
      }
      GKAchievement.report(liste) { err in
        if err == nil { d.set(Array(deja.union(nouveaux)), forKey: "gc_succes") }
        promise.resolve(err == nil ? nouveaux.count : -1)
      }
    }

    // Sauvegarde iCloud de la progression (clé-valeur, sans compte)
    Function("lire") { () -> String? in
      let k = NSUbiquitousKeyValueStore.default
      k.synchronize()
      return k.string(forKey: "progression")
    }

    Function("ecrire") { (v: String) in
      let k = NSUbiquitousKeyValueStore.default
      k.set(v, forKey: "progression")
      k.synchronize()
    }
  }
}
