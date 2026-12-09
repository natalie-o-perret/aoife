declare global {
  interface Window {
    meridianTest: {
      refs: Record<string, Element | null>;
      events: string[];
    };
  }
}

window.meridianTest = { refs: {}, events: [] };

export function capture(name: string) {
  return (node: Element | null) => {
    window.meridianTest.refs[name] = node;
  };
}

export function record(value: string) {
  window.meridianTest.events.push(value);
}
