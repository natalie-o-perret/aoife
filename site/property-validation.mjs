export function validateProperties(properties, values) {
  if (!values || typeof values !== "object" || Array.isArray(values))
    return null;
  const allowed = new Map(
    properties.map((property) => [property.name, property]),
  );
  for (const [name, value] of Object.entries(values)) {
    const property = allowed.get(name);
    if (!property || typeof value !== "string" || value.length > 10000)
      return null;
    if (property.type === "boolean" && !["true", "false"].includes(value))
      return null;
    if (property.type === "choice" && !property.options.includes(value))
      return null;
    if (
      property.type === "number" &&
      (!/^-?\d+(?:\.\d+)?$/.test(value) ||
        Number(value) < property.min ||
        Number(value) > property.max ||
        Math.abs(
          (Number(value) - property.min) / property.step -
            Math.round((Number(value) - property.min) / property.step),
        ) > 1e-7)
    )
      return null;
  }
  return values;
}
