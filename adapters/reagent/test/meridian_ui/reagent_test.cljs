(ns meridian-ui.reagent-test
  (:require [cljs.test :refer-macros [deftest is testing]]
            [clojure.string :as str]
            ["react" :as react]
            ["react-dom/server" :as server]
            [meridian-ui.reagent :as ui]
            [reagent.core :as r]))

(defn render [hiccup]
  (server/renderToStaticMarkup (r/as-element hiccup)))

(deftest native-markup
  (let [html (render
              [ui/root {:theme "dark" :appearance "square" :class "caller"}
               [ui/card
                [ui/button {:type "submit" :disabled true} "Save"]
                [ui/input {:name "name" :required true :default-value "Ada"}]
                [ui/textarea {:name "notes" :default-value "Note"}]
                [ui/select {:name "choice" :default-value "b"}
                 [:option {:value "a"} "A"] [:option {:value "b"} "B"]]
                [ui/badge {:tone "success"} "Ready"]
                [ui/message {:role "alert"} "Notice"]]])]
    (doseq [fragment ["meridian-ui caller" "data-theme=\"dark\""
                     "data-style=\"square\"" "panel meridian-card"
                     "type=\"submit\"" "disabled=\"\"" "name=\"name\""
                     "required=\"\"" "value=\"Ada\"" "meridian-textarea"
                     "selected=\"\"" "badge-success" "role=\"alert\""]]
      (is (str/includes? html fragment) fragment))))

(deftest controlled-widgets-render-without-dom
  (let [html (render
              [:<>
               [ui/dialog {:id "dialog" :title "Example" :open true
                           :on-open-change identity} [:p "Dialog body"]]
               [ui/tabs {:id "tabs" :label "Tabs" :value "first"
                         :on-value-change identity
                         :items [{:value "first" :label [:strong "First"]
                                  :panel [:p "First panel"]}
                                 {:value "second" :label "Second"
                                  :panel [:p "Second panel"]}]}]])]
    (doseq [fragment ["aria-labelledby=\"dialog-title\"" "Close Example"
                     "Dialog body" "<strong>First</strong>" "First panel"
                     "Second panel" "hidden=\"\"" "aria-selected=\"true\""]]
      (is (str/includes? html fragment) fragment))
    (is (not (str/includes? html " open=")))))

(deftest hiccup-items-become-react-elements
  (let [form (ui/tabs {:items [{:value "a" :label [:em "A"] :panel [:p "Body"]}]})
        item (-> form (nth 2) :items first)]
    (is (react/isValidElement (:label item)))
    (is (react/isValidElement (:panel item)))))

(deftest code-editor-renders-without-a-browser
  (let [html (render [ui/code-editor {:value "(inc 1)" :language "clojure"
                                     :label "Code" :read-only true
                                     :on-change identity}])]
    (is (str/includes? html "meridian-code-editor"))
    (is (str/includes? html "Tab indents"))))
