"use client"
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

function LogViewerButton({ logPath }: { logPath: string }) {
    return (

        <Button
            onClick={() => window.open(logPath!, '_blank')}
            className="flex items-center gap-2"
        >
            <FileText className="w-4 h-4" />
            View Logs
        </Button>

    );
}

export default LogViewerButton;