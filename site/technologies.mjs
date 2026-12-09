export const technologies = [
  { id: "lustre", name: "Lustre" },
  { id: "vanilla", name: "Vanilla JS", host: "vanilla.mjs" },
  { id: "react", name: "React", host: "react.tsx" },
  {
    id: "reagent",
    name: "Reagent",
    host: "reagent/meridian_catalogue/reagent.cljs",
  },
  { id: "vue", name: "Vue", host: "vue.ts" },
  {
    id: "angular",
    name: "Angular",
    host: "angular/main.ts",
    parts: {
      component: "angular/catalogue-example.component.ts",
      template: "angular/catalogue-example.component.html",
    },
  },
];

export const hostFile = (id) =>
  `examples/catalogue/hosts/${technologies.find((item) => item.id === id).host}`;

export const validTechnology = (value) =>
  technologies.some((technology) => technology.id === value);
