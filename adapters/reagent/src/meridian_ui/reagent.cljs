(ns meridian-ui.reagent
  (:require ["@meridian-ui/react" :as react]
            [meridian-ui.reagent-fields :as fields]
            [reagent.core :as r]))

(def root (r/adapt-react-class react/Root))
(def button (r/adapt-react-class react/Button))
(def input (fields/adapt react/Input))
(def textarea (fields/adapt react/Textarea))
(def select (fields/adapt react/Select))
(def card (r/adapt-react-class react/Card))
(def badge (r/adapt-react-class react/Badge))
(def message (r/adapt-react-class react/Message))
(def dialog (r/adapt-react-class react/Dialog))
(def view (r/adapt-react-class react/View))
(def code-editor (r/adapt-react-class react/CodeEditor))

(defn tabs
  "Controlled tabs with Hiccup labels and panels. Item values are strings."
  [{:keys [items] :as props}]
  [:> react/Tabs
   (assoc props :items
          (mapv (fn [item]
                  (-> item
                      (update :label r/as-element)
                      (update :panel r/as-element)))
                items))])
