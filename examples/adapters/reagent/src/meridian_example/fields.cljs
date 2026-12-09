(ns meridian-example.fields
  (:require [meridian-ui.reagent :as ui]))

(defn fields []
  [:form {:aria-label "Example form" :on-submit #(.preventDefault %)}
   [:label {:for "example-name"} "Name"]
   [ui/input {:id "example-name" :name "name" :required true :auto-complete "name"}]
   [:label {:for "example-choice"} "Choice"]
   [ui/select {:id "example-choice" :name "choice" :default-value "first"}
    [:option {:value "first"} "First choice"]
    [:option {:value "second"} "Second choice"]]
   [:label {:for "example-notes"} "Notes"]
   [ui/textarea {:id "example-notes" :name "notes" :rows 3}]])
