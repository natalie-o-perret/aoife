import aoife/icon
import aoife/icon_pack
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import gleam/string
import lustre/attribute.{type Attribute}
import lustre/element.{type Element}

/// Decorative file-type icon. Link icon-packs/devicon.css for language logos.
pub fn view(filename: String, attrs: List(Attribute(msg))) -> Element(msg) {
  case language(filename) {
    Some(name) -> icon_pack.view(icon_pack.Devicon, name, attrs)
    None ->
      icon.view(
        case extension(filename) {
          "svg" -> icon.Palette
          "png" | "jpg" | "jpeg" | "gif" | "webp" | "avif" -> icon.FileImage
          "zip" | "gz" | "tar" | "bz2" | "xz" | "7z" -> icon.Archive
          "sql" | "db" | "sqlite" -> icon.Database
          "toml" | "ini" | "conf" -> icon.Settings
          "txt" | "log" -> icon.FileText
          "less" -> icon.FileCode
          _ -> icon.File
        },
        attrs,
      )
  }
}

/// Devicon name for recognised source and configuration extensions.
/// Unknown or extensionless names retain the generic file fallback.
pub fn language(filename: String) -> Option(String) {
  case extension(filename) {
    "fs" | "fsi" | "fsx" -> Some("fsharp")
    "kt" | "kts" -> Some("kotlin")
    "html" | "htm" -> Some("html5")
    "css" -> Some("css3")
    "scss" | "sass" -> Some("sass")
    "cs" -> Some("csharp")
    "java" -> Some("java")
    "clj" | "cljs" | "cljc" | "edn" -> Some("clojure")
    "js" | "mjs" | "cjs" -> Some("javascript")
    "ts" | "mts" | "cts" -> Some("typescript")
    "jsx" | "tsx" -> Some("react")
    "vue" -> Some("vuejs")
    "svelte" -> Some("svelte")
    "gleam" -> Some("gleam")
    "py" | "pyi" -> Some("python")
    "rs" -> Some("rust")
    "go" -> Some("go")
    "c" | "h" -> Some("c")
    "cc" | "cpp" | "cxx" | "hpp" -> Some("cplusplus")
    "rb" -> Some("ruby")
    "php" -> Some("php")
    "ex" | "exs" -> Some("elixir")
    "erl" | "hrl" -> Some("erlang")
    "hs" | "lhs" -> Some("haskell")
    "ml" | "mli" -> Some("ocaml")
    "scala" | "sc" -> Some("scala")
    "swift" -> Some("swift")
    "dart" -> Some("dart")
    "lua" -> Some("lua")
    "r" -> Some("r")
    "sh" | "bash" -> Some("bash")
    "nix" -> Some("nixos")
    "json" | "jsonc" -> Some("json")
    "yaml" | "yml" -> Some("yaml")
    "md" | "mdx" -> Some("markdown")
    _ -> None
  }
}

fn extension(filename: String) -> String {
  case string.split(string.lowercase(filename), ".") {
    [] | [_] -> ""
    parts -> list.last(parts) |> result.unwrap("")
  }
}
