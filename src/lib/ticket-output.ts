import { preparePrintDocument, printElements } from "@/lib/print";

export type TicketOutputMode = "print" | "pdf";

export async function waitForTicketElements(
  container: Element,
  expected: number,
): Promise<Element[]> {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    const elements = Array.from(container.querySelectorAll(".boarding-pass"));
    if (
      elements.length === expected &&
      elements.every((element) =>
        element.querySelector("img")?.getAttribute("src")?.startsWith("data:image/"),
      )
    ) {
      return elements;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error("Ticket QR codes could not be prepared. Please retry.");
}

function drawVectorTicketFallback(
  pdf: InstanceType<typeof import("jspdf").jsPDF>,
  element: HTMLElement,
  yStart: number,
): number {
  const width = 186;
  const height = 86;
  let y = yStart;
  if (y + height > 285) {
    pdf.addPage();
    y = 12;
  }

  const number = element.dataset["ticketNumber"] ?? "";
  const status = element.dataset["ticketStatus"] ?? "RESERVED";
  const title = element.dataset["ticketTitle"] ?? "Adadi Maryam Excursion";
  const name = element.dataset["ticketName"] ?? "";
  const dept = element.dataset["ticketDept"] ?? "";
  const ref = element.dataset["ticketRef"] ?? "";
  const date = element.dataset["ticketDate"] ?? "";
  const departure = element.dataset["ticketDeparture"] ?? "";
  const qrSrc = element.querySelector("img")?.getAttribute("src");

  pdf.setDrawColor(27, 77, 58);
  pdf.setLineWidth(0.6);
  pdf.setFillColor(255, 253, 248);
  pdf.roundedRect(12, y, width, height, 2, 2, "FD");

  pdf.setFillColor(27, 77, 58);
  pdf.rect(12, y, width, 18, "F");

  pdf.setTextColor(218, 175, 78);
  pdf.setFontSize(8);
  pdf.text("GIBI GUBAE · BOARDING PASS", 17, y + 6.5);

  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(14);
  pdf.text(title, 17, y + 13.5);
  pdf.setFontSize(9);
  pdf.text(status, 193, y + 10, { align: "right" });

  pdf.setTextColor(27, 77, 58);
  pdf.setFontSize(15);
  pdf.text(name, 17, y + 29);

  pdf.setTextColor(95, 105, 100);
  pdf.setFontSize(10);
  pdf.text(dept, 17, y + 36);

  pdf.setTextColor(35, 45, 40);
  pdf.setFontSize(9);
  pdf.text(`Ticket: ${number}`, 17, y + 49);
  pdf.text(`Reference: ${ref}`, 17, y + 57);
  pdf.text(`Event date: ${date}`, 17, y + 65);
  pdf.text(`Departure: ${departure}`, 17, y + 73);

  if (qrSrc?.startsWith("data:image/")) {
    pdf.addImage(qrSrc, "PNG", 148, y + 24, 42, 42);
  }
  pdf.setFontSize(7.5);
  pdf.text(number, 169, y + 72, { align: "center" });

  return y + height + 8;
}

export async function downloadTicketPdf(elements: Element[], title: string) {
  const { frame, doc } = await preparePrintDocument(elements, title, {
    skipExternalLinks: true,
  });
  try {
    doc.body.style.width = "760px";
    const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    let y = 12;

    for (const element of Array.from(doc.querySelectorAll<HTMLElement>(".boarding-pass"))) {
      try {
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) throw new Error("Ticket layout could not be prepared");
        const width = 186;
        const height = Math.min(273, (width * rect.height) / rect.width);
        const renderWidth =
          height < (width * rect.height) / rect.width ? (height * rect.width) / rect.height : width;
        if (y + height > 285) {
          pdf.addPage();
          y = 12;
        }
        const image = await toPng(element, {
          pixelRatio: 2,
          backgroundColor: "#faf8f2",
          skipFonts: true,
        });
        pdf.addImage(image, "PNG", 12, y, renderWidth, height);
        y += height + 8;
      } catch {
        y = drawVectorTicketFallback(pdf, element, y);
      }
    }

    pdf.save(`${title.replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`);
  } finally {
    frame.remove();
  }
}

/** Always reverify the current administrator before initiating app ticket output. */
export async function administratorTicketOutput(
  authorize: () => Promise<unknown>,
  elements: Element[],
  mode: TicketOutputMode,
  title: string,
) {
  await authorize();
  if (!elements.length) throw new Error("Select at least one ticket");
  if (mode === "pdf") await downloadTicketPdf(elements, title);
  else await printElements(elements, title);
}
