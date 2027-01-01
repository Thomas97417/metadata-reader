import { ChatBubbleLeftEllipsisIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/buttons/button";

export default function ContactBubble() {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="ghost" className="px-1 text-muted-foreground sm:px-4">
          <ChatBubbleLeftEllipsisIcon /> Need help?
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-xl p-1.5">
        <DropdownMenuItem asChild>
          <Link href="/faq">Read the FAQ</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="mailto:contact@metadata-reader.com?subject=Feedback%20-%20Metadata%20Reader">
            Send feedback
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
