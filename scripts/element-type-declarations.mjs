import { generics, identifier, reference } from "./element-type-reference.mjs";

export function declarations(module, current) {
  const output = [];
  for (const [name, type] of Object.entries(module.types)) {
    const ids = Array.from({ length: type.parameters }, (_, index) => index);
    const parameters = generics(ids);
    if (!type.constructors.length) {
      output.push(
        `export type ${name}${parameters} = Data.Opaque<${JSON.stringify(`${current}.${name}`)}, [${ids.map((id) => `T${id}`).join(", ")}]>;`,
      );
      continue;
    }
    const variants = type.constructors.map(
      (constructor) => `${constructor.name}$Value${parameters}`,
    );
    output.push(`export type ${name}${parameters} = ${variants.join(" | ")};`);
    for (const constructor of type.constructors) {
      const variant = `${constructor.name}$Value`;
      const fields = constructor.parameters.map(
        (field, index) =>
          `readonly ${field.label ?? index}: ${reference(field.type, current)};`,
      );
      output.push(
        `export interface ${variant}${parameters} { readonly [variant]: ${JSON.stringify(`${current}.${constructor.name}`)}; ${fields.join(" ")} }`,
      );
      const args = constructor.parameters.map(
        (field, index) =>
          `${identifier(field.label ?? `arg${index}`)}: ${reference(field.type, current)}`,
      );
      output.push(
        `export const ${constructor.name}: { new${parameters}(${args.join(", ")}): ${variant}${parameters} };`,
      );
    }
  }
  return output;
}
