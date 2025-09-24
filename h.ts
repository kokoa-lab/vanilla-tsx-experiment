declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

export function h(tag: string | Function, props: any, ...children: any[]): HTMLElement {
  if (typeof tag === "function") {
    return tag({ ...props, children });
  }

  const el = document.createElement(tag);

  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (key === "children") continue;

      if (key.startsWith("on") && typeof value === "function") {
        const eventName = key.slice(2).toLowerCase();
        el.addEventListener(eventName, value as EventListener);
      } else if (key === "className") {
        el.className = value as string;
      } else if (key === "id") {
        el.id = value as string;
      } else if (value !== null && value !== undefined) {
        el.setAttribute(key, String(value));
      }
    }
  }

  const allChildren = children.flat();
  allChildren.forEach(child => {
    if (typeof child === "string" || typeof child === "number") {
      el.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof HTMLElement) {
      el.appendChild(child);
    } else if (child != null) {
      el.appendChild(document.createTextNode(String(child)));
    }
  });

  return el;
}

export function jsx(tag: string | Function, props: any): HTMLElement {
  const { children, ...otherProps } = props || {};
  if (Array.isArray(children)) {
    return h(tag, otherProps, ...children);
  } else {
    return h(tag, otherProps, children);
  }
}

export { jsx as jsxs };