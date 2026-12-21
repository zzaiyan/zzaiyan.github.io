# frozen_string_literal: true

# Keep one editable profile for both Liquid and jekyll-feed.
Jekyll::Hooks.register :site, :post_read do |site|
  profile = site.data.fetch("profile")
  %w[title description description_zh author google_scholar seo_title seo_description share_image].each do |key|
    site.config[key] = profile[key]
  end
end
