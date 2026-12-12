source "https://rubygems.org"

# Same Jekyll and plugin versions that GitHub Pages builds the live site with:
# https://pages.github.com/versions/
gem "github-pages", "~> 232", group: :jekyll_plugins

# No longer bundled with Ruby 3, needed by `jekyll serve`
gem "webrick", "~> 1.8"

platforms :windows, :jruby do
  gem "tzinfo-data"
end

gem "wdm", "~> 0.1", platforms: [:windows]
