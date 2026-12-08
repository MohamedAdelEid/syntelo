import { HomePage } from "@/features/home";
import { createPageMetadata } from "@/shared/lib/metadata";

export const metadata = createPageMetadata({ path: "/" });

export default function Page() {
  return <HomePage />;
}
