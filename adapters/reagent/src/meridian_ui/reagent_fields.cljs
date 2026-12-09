(ns meridian-ui.reagent-fields
  (:require [reagent.core :as r]))

(defn- editing-props [props]
  (if (or (contains? props :value) (contains? props :checked))
    (reduce
      (fn [props event-key]
        (if-let [handler (get props event-key)]
          (assoc props event-key
                 (fn [event]
                   (handler event)
                   ;; Flush before React restores controlled values and moves the caret.
                   (r/flush)))
          props))
      props [:on-change :on-input])
    props))

(defn adapt [component]
  (fn [& args]
    (let [[props children] (if (map? (first args))
                             [(first args) (rest args)]
                             [{} args])]
      (into [:> component (editing-props props)] children))))
