import { useLayoutEffect, useRef } from "react";

// Only remeasure after the text or the available space changes.
// The drum moves with transforms, which do not trigger ResizeObserver.
function fitName(label: HTMLSpanElement, row: HTMLElement) {
  label.style.fontSize = "";
  const available = row.clientHeight * 0.78;
  const fits = () => label.offsetHeight <= available && label.scrollWidth <= label.clientWidth;
  if (fits()) return;

  let low = 1;
  let high = Math.ceil(parseFloat(getComputedStyle(label).fontSize));
  while (low < high) {
    const size = Math.ceil((low + high) / 2);
    label.style.fontSize = size + "px";
    if (fits()) low = size;
    else high = size - 1;
  }
  label.style.fontSize = low + "px";
}

export default function ReelName({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const label = ref.current!;
    const row = label.parentElement!;
    const resize = () => fitName(label, row);
    const observer = new ResizeObserver(resize);
    observer.observe(row);
    document.fonts.addEventListener("loadingdone", resize);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", resize);
    };
  }, [name]);

  return <span ref={ref}>{name}</span>;
}
