import dynamic from "next/dynamic";

import Test from "./test";

// PDF.js runs only in the browser, so the viewer skips server rendering.
const PDFViewer = dynamic(() => import("./pdfViewer"), { ssr: false });

const Portal = () => {
  return (
    <main className="z-6 relative h-full bg-white font-general duration-150 dark:bg-gray-900">
      <div className="z-5 pattern-opacity-90 pattern-cross absolute h-[100vh] w-[100vw] duration-150 pattern-bg-gray-500 pattern-gray-800 pattern-size-6 dark:pattern-bg-gray-500 dark:pattern-gray-800"></div>
      <div className="grid h-full w-full md:grid-cols-12">
        <PDFViewer />
        <Test />
      </div>
    </main>
  );
};

export default Portal;
