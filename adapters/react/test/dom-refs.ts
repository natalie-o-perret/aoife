declare global {
  interface Window {
    aoifeTest: {
      refs: Record<string, Element | null>;
      events: string[];
    };
  }
}

window.aoifeTest = { refs: {}, events: [] };

export function capture(name: string) {
  return (node: Element | null) => {
    window.aoifeTest.refs[name] = node;
  };
}

export function record(value: string) {
  window.aoifeTest.events.push(value);
}
