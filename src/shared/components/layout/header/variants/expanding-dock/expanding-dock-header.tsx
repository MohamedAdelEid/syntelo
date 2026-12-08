import { Logo } from "@/shared/components/brand/logo";
import { AnnouncementBar } from "../../components/announcement-bar";
import { ExpandingDockClient } from "./expanding-dock-client";

const showAnnouncement = true;

export function ExpandingDockHeader() {
  return (
    <>
      {showAnnouncement && <AnnouncementBar />}
      <ExpandingDockClient logo={<Logo height={26} />} />
    </>
  );
}
