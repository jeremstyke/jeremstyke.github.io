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

    AsyncFunction("voir") { (id: String, promise: Promise) in
      guard GKLocalPlayer.local.isAuthenticated else { promise.resolve(false); return }
      let vc = GKGameCenterViewController(leaderboardID: id, playerScope: .global, timeScope: .allTime)
      vc.gameCenterDelegate = GCFermeture.shared
      self.haut()?.present(vc, animated: true)
      promise.resolve(true)
    }.runOnQueue(.main)
  }
}
