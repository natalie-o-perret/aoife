(ns meridian-example.core
  (:require [meridian-ui.reagent :as ui]
            [meridian-example.fields :refer [fields]]
            [meridian-example.widgets :refer [widgets]]
            [reagent.core :as r]
            [reagent.dom.client :as dom]))

(defonce theme (r/atom "light"))
(defonce count-value (r/atom 0))
(defonce show-widgets (r/atom true))
(defonce root (atom nil))

(defn example []
  [ui/root {:theme @theme :style {:min-height "100vh" :padding "1rem"}}
   [ui/card {:style {:max-width "42rem" :margin "auto"}}
    [:h1 "Meridian Reagent"]
    [ui/button {:on-click #(swap! theme {"light" "dark" "dark" "light"})}
     "Toggle theme"]
    [fields]
    [ui/button {:variant "primary" :on-click #(swap! count-value inc)} "Increment"]
    [:output {:aria-label "Count"} @count-value]
    [ui/message "Framework-owned state, shared Meridian styles."]
    [ui/badge {:tone "success"} "Ready"]
    [:label
     [:input {:type "checkbox" :default-checked @show-widgets
              :on-change #(reset! show-widgets (.. % -target -checked))}]
     "Show widgets"]
    (when @show-widgets [widgets])]])

(defn ^:dev/after-load init []
  (when-not @root
    (reset! root (dom/create-root (.getElementById js/document "app"))))
  (dom/render @root [example]))
