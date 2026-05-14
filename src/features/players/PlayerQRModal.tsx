import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Dialog } from "@/components/dialog/Dialog";
import { Button } from "@/components/button/Button";
import { Icon } from "@iconify/react";

interface PlayerQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerId: string;
  playerName: string;
}

const PUBLIC_APP_BASE_URL = import.meta.env.VITE_PUBLIC_APP_BASE_URL ?? "";

export function PlayerQRModal({ isOpen, onClose, playerId, playerName }: PlayerQRModalProps) {
  const qrRef = useRef<SVGSVGElement>(null);

  const registrationUrl = `${PUBLIC_APP_BASE_URL}/register/${playerId}`;

  const handleDownload = () => {
    const svg = qrRef.current;
    if (!svg) return;

    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `qr-${playerName.replace(/\s+/g, "-").toLowerCase()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Registration QR Code" className="w-80">
      <div className="flex flex-col items-center gap-4">
        <div className="text-center">
          <p className="font-semibold text-base">{playerName}</p>
          <p className="text-secondary text-sm mt-1">
            Player scans this to register their attendance
          </p>
        </div>

        <div className="rounded-lg border border-default p-4 bg-white">
          <QRCodeSVG ref={qrRef} value={registrationUrl} size={200} marginSize={1} />
        </div>

        <p className="text-tertiary text-xs text-center break-all">{registrationUrl}</p>

        <div className="flex gap-2 w-full">
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:download" className="w-4 h-4" />}
            onClick={handleDownload}
            className="flex-1"
          >
            Download
          </Button>
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:printer" className="w-4 h-4" />}
            onClick={handlePrint}
            className="flex-1"
          >
            Print
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
