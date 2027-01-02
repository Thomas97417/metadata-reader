import { usePathname, useRouter } from "next/navigation";
import { useWorkspace } from "@/context/workspace-context";

export function useOpenImages() {
  const { openFiles } = useWorkspace();
  const router = useRouter();
  const pathname = usePathname();
  const inTools = ["/tools", "/extract", "/clean"].includes(pathname);

  function openImages(files: File[]) {
    openFiles(files);
    if (!inTools) router.push("/tools");
  }

  return { activePath: inTools ? "/tools" : pathname, openImages };
}
