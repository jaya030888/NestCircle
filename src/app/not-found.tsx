import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#faf8f4] px-4 py-16">
      <Card className="max-w-md w-full p-8 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#e6eff7] text-[#226192]">
          <Compass className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#226192]">
            404 Error
          </p>
          <h1 className="text-2xl font-semibold text-[#16222f]">
            Page not found
          </h1>
          <p className="text-sm text-[#5a6672]">
            The page or listing you requested could not be found. It may have been
            removed or the link may be incorrect.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/">
            <Button size="md">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <Link href="/properties">
            <Button size="md" variant="outline">
              <Search className="h-4 w-4" />
              Browse Properties
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
