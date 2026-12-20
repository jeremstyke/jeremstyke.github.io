Pod::Spec.new do |s|
  s.name           = 'GameCenter'
  s.version        = '1.0.0'
  s.summary        = 'Game Center leaderboards for Daily Blocks'
  s.description    = 'Local Expo module: sign in to Game Center, submit scores, show leaderboards.'
  s.author         = 'Daily Blocks'
  s.homepage       = 'https://jeremstyke.github.io/'
  s.license        = { :type => 'MIT' }
  s.platforms      = { :ios => '15.1' }
  s.source         = { :git => '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks     = 'GameKit'
  s.source_files   = '**/*.{h,m,swift}'
end
