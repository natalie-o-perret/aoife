(ns meridian-ui.controls-fixture
  (:require [meridian-ui.reagent :as ui]
            [meridian-ui.code-editor-fixture :as code-editor]
            [reagent.core :as r]
            [reagent.dom.client :as dom]))

(defn capture [name]
  (fn [node] (aset js/window "controlRefs" name node)))

(defn controls []
  (r/with-let [text (r/atom "abcd")
              notes (r/atom "note")
              choice (r/atom "a")
              checked (r/atom false)]
    [ui/root
     [:label {:for "text"} "Text"]
     [ui/input {:id "text" :name "text" :ref (capture "input") :value @text
                :on-change #(reset! text (.. % -target -value))}]
     [:label {:for "notes"} "Notes"]
     [ui/textarea {:id "notes" :name "notes" :ref (capture "textarea") :value @notes
                   :on-change #(reset! notes (.. % -target -value))}]
     [:label {:for "choice"} "Choice"]
     [ui/select {:id "choice" :name "choice" :ref (capture "select") :value @choice
                 :on-change #(reset! choice (.. % -target -value))}
      [:option {:value "a"} "A"] [:option {:value "b"} "B"]]
     [:label [ui/input {:type "checkbox" :checked @checked
                       :on-change #(reset! checked (.. % -target -checked))}]
      "Checked"]
     [:output {:id "model"} (str @text "|" @notes "|" @choice "|" @checked)]]))

(defn init []
  (aset js/window "controlRefs" #js {})
  (let [host (.getElementById js/document "app")]
    (if (.has (js/URLSearchParams. (.-search js/location)) "code-editor")
      (code-editor/prepare host)
      (dom/render (dom/create-root host) [controls]))))
