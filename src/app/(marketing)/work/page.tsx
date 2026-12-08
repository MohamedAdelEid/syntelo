import { WorkPage, workMetadataMessages } from "@/features/work";
import { createPageMetadata } from "@/shared/lib/metadata";

export const metadata = createPageMetadata({
  title: workMetadataMessages.heading,
  path: "/work",
});

export default function Page() {
  return <WorkPage />;
}
