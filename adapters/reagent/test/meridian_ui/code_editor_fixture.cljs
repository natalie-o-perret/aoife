(ns meridian-ui.code-editor-fixture
  (:require [meridian-ui.reagent :as ui]
            [reagent.core :as r]
            [reagent.dom.client :as dom]))

(defn editor []
  (r/with-let [value (r/atom "const count = 1;")
               readonly (r/atom false)]
    (aset js/window "setCode" #(reset! value %))
    (aset js/window "setReadOnly" #(reset! readonly %))
    (aset js/window "readCode" #(deref value))
    [ui/code-editor {:value @value :label "Project code" :language "typescript"
                     :read-only @readonly
                     :on-change (fn [text]
                                  (aset js/window "changes" (inc (aget js/window "changes")))
                                  (reset! value text))}]))

(defn prepare [^js host]
  (set! (.-id host) "host")
  (.add (.-classList (.-body js/document)) "meridian-ui")
  (.setProperty (.-style (.-body js/document)) "background" "var(--bg)")
  (let [button (.createElement js/document "button")]
    (set! (.-textContent button) "After editor")
    (.after host button))
  (aset js/window "startEditor"
        (fn [_]
          (aset js/window "changes" 0)
          (let [^js root (dom/create-root host)]
            (aset js/window "stopEditor" #(.unmount root))
            (dom/render root [editor])))))
