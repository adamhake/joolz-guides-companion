import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMobileDetection } from "@/hooks/useMobileDetection";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Smartphone, Monitor } from "lucide-react";

interface MobileDetectorProps {
  tourId: string;
}

export function MobileDetector({ tourId }: MobileDetectorProps) {
  const isMobile = useMobileDetection();
  const [dismissed, setDismissed] = useState(false);

  if (!isMobile || dismissed) return null;

  return (
    <Dialog open onOpenChange={() => setDismissed(true)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Watching on another screen?
          </DialogTitle>
          <DialogDescription className="text-left">
            For the best mobile experience, try Companion Mode - perfect for
            when you're watching the video on your TV or computer. You'll see
            the tour map and stops without needing video sync.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={() => setDismissed(true)}
            className="w-full sm:w-auto"
          >
            <Monitor className="w-4 h-4 mr-2" />
            Stay Here
          </Button>
          <Link
            to="/tour/$tourId/companion"
            params={{ tourId }}
            className="w-full sm:w-auto"
          >
            <Button className="w-full">
              <Smartphone className="w-4 h-4 mr-2" />
              Switch to Companion Mode
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
