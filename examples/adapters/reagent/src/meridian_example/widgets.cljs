(ns meridian-example.widgets
  (:require [meridian-ui.reagent :as ui]
            [reagent.core :as r]))

(def items
  [{:value "first" :label [:strong "First"] :panel [:p "First panel"]}
   {:value "disabled" :label "Disabled" :disabled true :panel [:p "Disabled panel"]}
   {:value "second" :label "Second" :panel [:p "Second panel"]}])

(defn widgets []
  (r/with-let [value (r/atom "first")
              open (r/atom false)]
    [:<>
     [ui/tabs {:id "example-tabs" :label "Example tabs" :items items
               :value @value :on-value-change #(reset! value %)}]
     [ui/button {:on-click #(do (.focus (.-currentTarget %)) (reset! open true))}
      "Open dialog"]
     [ui/dialog {:id "example-dialog" :title "Example dialog" :open @open
                 :on-open-change #(reset! open %)}
      [ui/button {:variant "primary" :on-click #(reset! open false)} "Confirm"]]]))
