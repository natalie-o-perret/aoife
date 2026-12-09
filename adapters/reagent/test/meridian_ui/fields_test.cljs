(ns meridian-ui.fields-test
  (:require [cljs.test :refer-macros [deftest is]]
            [meridian-ui.reagent :as ui]
            [reagent.core :as r]))

(deftest controlled-editing-flushes-after-the-original-event
  (let [calls (atom [])
        event #js {}
        ref-fn identity
        handler #(swap! calls conj %)]
    (with-redefs [r/flush #(swap! calls conj :flush)]
      (doseq [component [ui/input ui/textarea ui/select]
              key [:on-change :on-input]]
        (reset! calls [])
        (let [form (component {:value "" :ref ref-fn key handler})
              props (nth form 2)]
          ((get props key) event)
          (is (= [event :flush] @calls))
          (is (identical? (:ref props) ref-fn)))))))

(deftest uncontrolled-editing-keeps-the-handler
  (let [handler identity
        props (nth (ui/input {:default-value "" :on-change handler}) 2)]
    (is (identical? (:on-change props) handler))))
