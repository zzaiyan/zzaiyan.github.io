# frozen_string_literal: true

# Keep source paths intact for Jekyll's watcher, but publish project files at /<slug>/.
module ProjectAsset
  def url
    relative_path.delete_prefix("/").delete_prefix("projects/")
  end

  def destination_rel_dir
    File.dirname(url)
  end
end

Jekyll::Hooks.register :site, :post_read do |site|
  site.static_files.each do |file|
    file.extend(ProjectAsset) if file.relative_path.delete_prefix("/").start_with?("projects/")
  end
end

# Check final routes (including generated pages and redirects) before cleanup or write.
Jekyll::Hooks.register :site, :post_render do |site|
  slugs = Dir.children(site.in_source_dir("projects")).select do |slug|
    File.directory?(site.in_source_dir("projects", slug))
  end
  slugs.each do |slug|
    if !slug.match?(/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/) || File.exist?(site.in_source_dir(slug))
      raise Jekyll::Errors::FatalException, "Invalid or reserved project path: /#{slug}/"
    end
  end

  outputs = {}
  site.each_site_file do |file|
    source = file.relative_path.to_s.delete_prefix("/")
    output = file.destination(site.dest).delete_prefix("#{site.dest}/")
    root = output.split("/").first.delete_suffix(".html")
    owner = source.start_with?("projects/") ? source.split("/")[1] : nil
    if owner && (!slugs.include?(owner) || !output.start_with?("#{owner}/"))
      raise Jekyll::Errors::FatalException, "Project route conflict: #{source} cannot publish to /#{output}"
    end
    next unless slugs.include?(root) || root == "projects"

    if root != owner || outputs.key?(output)
      other = outputs[output] || "reserved /#{root}/"
      raise Jekyll::Errors::FatalException, "Project route conflict: #{source} -> /#{output} (#{other})"
    end
    outputs[output] = source
  end
end
