(ns meridian-catalogue.reagent
  (:require ["@meridian-ui/core/view" :refer [runEffect]]
            [meridian-ui.reagent :as ui]
            [reagent.core :as r]
            [reagent.dom.client :as dom]))

;; Reagent owns the model. Meridian owns the DOM inside `ui/view`.
(defn start [host ^js example]
  (let [model (atom (.-initial example))
        tree (r/atom (.view example @model))
        root (dom/create-root host)]
    (letfn [(dispatch [message]
              (let [[next effect] (.update example @model message)]
                (reset! model next)
                (reset! tree (.view example next))
                (runEffect effect dispatch host)))]
      (dom/render root [(fn [] [ui/view {:tree @tree :on-message dispatch}])]))
    #(.unmount root)))
