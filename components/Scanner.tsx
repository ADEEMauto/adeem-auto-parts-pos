
import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    Html5Qrcode: any;
  }
}

interface ScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onClose: () => void;
}

const Scanner: React.FC<ScannerProps> = ({ onScanSuccess, onClose }) => {
  const scannerRef = useRef<any>(null);

  useEffect(() => {
    const qrCodeScanner = new window.Html5Qrcode("reader");
    scannerRef.current = qrCodeScanner;
    const config = { fps: 10, qrbox: { width: 250, height: 250 } };

    const startScanner = async () => {
      try {
        await qrCodeScanner.start(
          { facingMode: "environment" },
          config,
          (decodedText: string) => {
            onScanSuccess(decodedText);
            qrCodeScanner.stop().catch(console.error);
            onClose();
          },
          (errorMessage: string) => {
            // handle scan error
          }
        );
      } catch (err) {
        console.error("Error starting scanner:", err);
        alert("Could not start camera. Please grant permission and try again.");
        onClose();
      }
    };
    
    startScanner();

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch((err: any) => console.error("Error stopping scanner:", err));
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50">
      <div id="reader" className="w-full max-w-md bg-white rounded-lg overflow-hidden"></div>
      <button
        onClick={onClose}
        className="mt-4 bg-red-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-red-700 transition-colors"
      >
        Cancel
      </button>
    </div>
  );
};

export default Scanner;
