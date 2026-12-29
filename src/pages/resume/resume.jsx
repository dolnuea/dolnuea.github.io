import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { FiDownload, FiMinus, FiPlus, FiMaximize } from "react-icons/fi";

import "./resume-controls.css";

const Viewer = lazy(() => import("./PdfViewer"));
const file = "/assets/documents/Dolunay_Dagci_Resume.pdf";
const control = "inline-flex items-center justify-center gap-2 rounded-lg p-2.5 text-white hover:bg-indigo-400/20 focus-visible:outline-2 disabled:opacity-40";

export default function Resume() {
  const viewport = useRef(null);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    document.title = "Resume | Dolunay Dagci";
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-indigo-950 to-black px-3 py-5 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div role="group" aria-label="Resume controls"
          className="resume-controls mx-auto mb-4 flex w-fit max-w-full items-center gap-1 rounded-2xl border border-indigo-300/25 bg-indigo-950/80 p-1.5 shadow-lg sm:gap-3">
          <button className={control} aria-label="Zoom out" title="Zoom out" disabled={zoom <= 50}
            onClick={() => setZoom(zoom - 25)}><FiMinus size={20} aria-hidden="true" /></button>
          <output className="w-14 shrink-0 text-sm tabular-nums" aria-label="Zoom level">{zoom}%</output>
          <button className={control} aria-label="Zoom in" title="Zoom in" disabled={zoom >= 250}
            onClick={() => setZoom(zoom + 25)}><FiPlus size={20} aria-hidden="true" /></button>
          <button className={control} aria-label="Fit to width" title="Fit to width"
            onClick={() => setZoom(100)}><FiMaximize size={20} aria-hidden="true" /></button>
          <span className="h-5 w-px bg-indigo-300/30" />
          <a href={file} download="Dolunay_Dagci_Resume.pdf" aria-label="Download resume PDF"
            className={control} style={{ fontSize: 16, padding: 8, margin: 0 }}><FiDownload size={18} /><span className="hidden sm:inline">Download</span></a>
        </div>
        <div ref={viewport} tabIndex={0} role="region" aria-label="Resume document"
          className="max-h-[76dvh] overflow-auto rounded-lg">
          <Suspense fallback={<p>Loading resume…</p>}>
            {width > 0 && <Viewer file={file} width={Math.round(width * zoom / 100)} />}
          </Suspense>
        </div>
      </div>
    </main>
  );
}
