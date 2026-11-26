"use client";

import { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

export default function QrCodeGeneratorPage() {
  const [value, setValue] = useState("");

  function downloadQrCode() {
    const canvas = document.querySelector<HTMLCanvasElement>("#student-qr-code");
    if (!canvas) return;
    const downloadLink = document.createElement("a");
    downloadLink.href = canvas.toDataURL("image/png");
    downloadLink.download = "eduverse-qr-code.png";
    downloadLink.click();
  }

  return (
    <div className="mx-auto max-w-2xl p-6 md:p-8">
      <h1 className="mb-2 text-3xl font-bold text-slate-900">QR Code Generator</h1>
      <p className="mb-8 text-slate-600">Turn text or a link into a QR code. Generation happens on your device.</p>

      <section className="rounded-2xl border border-indigo-100 bg-white shadow-sm p-5 md:p-6">
        <label htmlFor="qr-content" className="block text-sm font-medium text-slate-700">
          Text or URL
        </label>
        <textarea id="qr-content" rows={4} maxLength={500} value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="https://example.com"
          className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none" />
        <p className="mt-1 text-right text-xs text-slate-500">{value.length}/500</p>

        <div className="mt-6 flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-indigo-100 bg-slate-50 p-5">
          {value.trim() ? (
            <>
              <div className="rounded-lg bg-white p-3">
                <QRCodeCanvas id="student-qr-code" value={value} size={220} level="L" marginSize={2} />
              </div>
              <button type="button" onClick={downloadQrCode}
                className="rounded-lg bg-violet-600 px-4 py-2 font-medium text-white transition hover:bg-violet-500">
                Download PNG
              </button>
            </>
          ) : (
            <p className="text-center text-sm text-slate-500">Enter some text or a URL to generate your QR code.</p>
          )}
        </div>
      </section>
    </div>
  );
}
