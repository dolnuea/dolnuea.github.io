import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url
).toString();

export default function PdfViewer({ file, width }) {
  const [pages, setPages] = useState(0);
  const error = <p>Unable to display the resume. Use the download button to open the PDF.</p>;

  return (
    <Document file={file} onLoadSuccess={({ numPages }) => setPages(numPages)}
      loading={<p>Loading resume…</p>} error={error}
      externalLinkTarget="_blank" externalLinkRel="noopener noreferrer"
      className="mx-auto flex w-fit flex-col gap-4">
      {Array.from({ length: pages }, (_, i) => (
        <Page key={i} pageNumber={i + 1} width={width} canvasBackground="white"
          className="bg-white text-left text-black" error={error} />
      ))}
    </Document>
  );
}
