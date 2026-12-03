/** Print only the requested DOM nodes, in a clean same-origin A4 document. */
export async function preparePrintDocument(
  elements: Element[],
  title: string,
  options?: { skipExternalLinks?: boolean },
) {
  if (!elements.length) throw new Error("Nothing selected to print");
  const frame = document.createElement("iframe");
  frame.title = title;
  frame.style.position = "fixed";
  frame.style.left = "-10000px";
  frame.style.top = "0";
  frame.style.width = "794px";
  frame.style.height = "1123px";
  frame.style.border = "0";
  frame.style.opacity = "0";
  frame.style.pointerEvents = "none";
  document.body.append(frame);

  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) {
    frame.remove();
    throw new Error("Printing unavailable");
  }

  doc.title = title;
  const ready: Promise<unknown>[] = [];

  document.querySelectorAll('link[rel="stylesheet"],style').forEach((node) => {
    if (node.nodeName === "LINK") {
      const href = (node as HTMLLinkElement).href;
      if (options?.skipExternalLinks && href && !href.startsWith(window.location.origin)) {
        return;
      }
    }
    const copy = doc.importNode(node, true);
    if (copy.nodeName === "LINK") {
      ready.push(
        new Promise<void>((resolve) => {
          copy.addEventListener("load", () => resolve(), { once: true });
          copy.addEventListener("error", () => resolve(), { once: true });
          setTimeout(resolve, 2500);
        }),
      );
    }
    doc.head.append(copy);
  });

  const style = doc.createElement("style");
  style.textContent =
    "@page{size:A4;margin:12mm}body{margin:0;padding:16px;background:#faf8f2;color:#1b2e26;font-family:var(--font-sans)}.boarding-pass{break-inside:avoid;print-color-adjust:exact;-webkit-print-color-adjust:exact;margin-bottom:12mm}.boarding-pass>div{display:grid;grid-template-columns:1fr 180px}table{width:100%;border-collapse:collapse}th,td{border:1px solid var(--border);padding:5px;text-align:left}.no-print{display:none!important}";
  doc.head.append(style);

  elements.forEach((node) => doc.body.append(doc.importNode(node, true)));
  doc.querySelectorAll("img").forEach((img) => {
    ready.push(img.decode().catch(() => undefined));
  });

  try {
    await Promise.race([Promise.all(ready), new Promise((resolve) => setTimeout(resolve, 10000))]);
    await doc.fonts.ready;
    await new Promise<void>((resolve) =>
      win.requestAnimationFrame(() => win.requestAnimationFrame(() => resolve())),
    );
  } catch (error) {
    frame.remove();
    throw error;
  }

  return { frame, doc, win };
}

export async function printElements(elements: Element[], title: string) {
  const { frame, win } = await preparePrintDocument(elements, title);
  win.onafterprint = () => frame.remove();
  win.focus();
  win.print();
  setTimeout(() => frame.remove(), 60000);
}
