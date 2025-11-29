import { Link } from "@tanstack/react-router";
import { Map, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="border-b bg-white shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link
          to="/"
          className="flex items-center gap-2 font-semibold text-gray-900 hover:text-blue-600 transition-colors"
        >
          <Map className="h-5 w-5 text-blue-600" />
          <span className="tracking-tight">London Walking Tours</span>
        </Link>
        <nav className="flex items-center gap-4">
          <Button size="sm" asChild>
            <Link to="/edit">
              <Plus className="h-4 w-4" />
              New Tour
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
