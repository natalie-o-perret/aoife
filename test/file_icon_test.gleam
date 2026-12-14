import aoife/file_icon
import aoife/icon
import gleam/list
import gleam/option.{None, Some}
import gleam/string
import gleeunit/should
import lustre/element

pub fn file_languages_cover_extensions_case_and_scripts_test() {
  list.each(
    [
      #("Program.fs", "fsharp"),
      #("types.fsi", "fsharp"),
      #("build.fsx", "fsharp"),
      #("Main.kt", "kotlin"),
      #("build.gradle.kts", "kotlin"),
      #("INDEX.HTML", "html5"),
      #("theme.css", "css3"),
      #("Program.cs", "csharp"),
      #("Main.java", "java"),
      #("src/core.clj", "clojure"),
      #("app.cljs", "clojure"),
      #("app.mjs", "javascript"),
      #("app.ts", "typescript"),
      #("App.tsx", "react"),
      #("main.gleam", "gleam"),
      #("main.py", "python"),
      #("main.rs", "rust"),
      #("main.go", "go"),
      #("app.exs", "elixir"),
      #("shell.nix", "nixos"),
    ],
    fn(pair) { file_icon.language(pair.0) |> should.equal(Some(pair.1)) },
  )
  list.each(
    ["README", "unknown.xyz", "src.v2/Makefile", ".gitignore"],
    fn(name) {
      file_icon.language(name) |> should.equal(None)
      file_icon.view(name, [])
      |> element.to_string
      |> should.equal(icon.view(icon.File, []) |> element.to_string)
    },
  )
}

pub fn language_logos_are_decorative_and_use_the_local_pack_test() {
  let html = file_icon.view("Program.fs", []) |> element.to_string
  html |> string.contains("aoife-pack-devicon-fsharp") |> should.be_true
  html |> string.contains("aria-hidden=\"true\"") |> should.be_true
  html |> string.contains("data-colour=\"true\"") |> should.be_true
}
