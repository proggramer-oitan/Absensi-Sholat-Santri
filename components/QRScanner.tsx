
import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode';
import { Camera, RefreshCw, AlertCircle } from 'lucide-react';

interface QRScannerProps {
  onResult: (result: string) => void;
  onError?: (error: string) => void;
}

const QRScanner: React.FC<QRScannerProps> = ({ onResult, onError }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Only initialize if we want to scan and the element exists
    if (isScanning) {
      const scanner = new Html5QrcodeScanner(
        "reader",
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
          rememberLastUsedCamera: true
        },
        /* verbose= */ false
      );

      scanner.render(
        (decodedText) => {
          onResult(decodedText);
          stopScanning();
        },
        (errorMessage) => {
          // Generally safe to ignore frame-by-frame errors
          console.debug(errorMessage);
        }
      );

      scannerRef.current = scanner;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
      }
    };
  }, [isScanning]);

  const startScanning = () => {
    setError(null);
    setIsScanning(true);
  };

  const stopScanning = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().then(() => {
        setIsScanning(false);
        scannerRef.current = null;
      }).catch(err => {
        console.error("Failed to clear", err);
        setIsScanning(false);
      });
    } else {
      setIsScanning(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {!isScanning ? (
        <div className="flex flex-col items-center py-8">
          <div className="w-64 h-64 bg-slate-100 rounded-[2rem] border-4 border-dashed border-emerald-800/30 flex flex-col items-center justify-center mb-6">
            <Camera size={64} className="text-emerald-800/20 mb-4" />
            <p className="text-sm text-slate-400 font-medium">Kamera Belum Aktif</p>
          </div>
          <button
            onClick={startScanning}
            className="bg-emerald-800 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-emerald-800/20 flex items-center gap-2 active:scale-95 transform transition-all"
          >
            <Camera size={20} /> Mulai Scan QR
          </button>
        </div>
      ) : (
        <div className="w-full max-w-sm space-y-4">
          <div className="relative">
            <div id="reader" className="overflow-hidden rounded-[2rem] shadow-2xl border-4 border-emerald-800/10"></div>
            <div className="absolute top-4 right-4 z-10">
              <button 
                onClick={stopScanning}
                className="bg-white/80 backdrop-blur-md p-2 rounded-full text-slate-600 shadow-sm"
              >
                <RefreshCw size={20} className="rotate-45" />
              </button>
            </div>
          </div>
          <p className="text-center text-sm text-slate-500 italic">
            Arahkan kamera ke Kode QR di dinding Masjid.
          </p>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-xl border border-red-100 text-sm">
          <AlertCircle size={16} />
          {error}
        </div>
      )}
    </div>
  );
};

export default QRScanner;
