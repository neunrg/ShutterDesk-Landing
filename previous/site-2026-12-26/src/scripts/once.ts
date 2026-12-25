/** Does something the first time an element is in sight. */
export const once = (element: Element, threshold: number, act: () => void): void =>
  new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    act();
  }, { threshold }).observe(element);
