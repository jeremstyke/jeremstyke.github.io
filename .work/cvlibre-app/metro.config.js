// Supabase (realtime-js) peut importer le module Node "ws", inutile sur iPhone :
// React Native a déjà un WebSocket natif. On remplace "ws" par un module vide.
const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);
const resoudre = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "ws" || moduleName.startsWith("ws/")) return { type: "empty" };
  return (resoudre || context.resolveRequest)(context, moduleName, platform);
};
module.exports = config;
