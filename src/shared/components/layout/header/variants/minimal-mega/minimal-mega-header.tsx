import { Logo } from "@/shared/components/brand/logo";
import { AnnouncementBar } from "../../components/announcement-bar";
import { MegaNavigation } from "./mega-navigation";

export function MinimalMegaHeader() {
  return (
    <>
      {/* <AnnouncementBar /> */}
      <MegaNavigation logo={<Logo height={27} />} />
    </>
  );
}
