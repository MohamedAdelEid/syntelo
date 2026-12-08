import Image from "next/image";

import { selectedWork } from "@/shared/config/selected-work";
import { WorkHeading } from "./work-heading";

export function WorkPage() {
  return (
    <main className="container min-h-dvh py-12 sm:py-20">
      <WorkHeading />
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {selectedWork.map((project) => (
          <li key={project.name}>
            <figure>
              <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted">
                {project.kind === "image" ? (
                  <Image
                    src={project.src}
                    fill
                    unoptimized
                    alt=""
                    className="object-cover"
                  />
                ) : (
                  <video
                    aria-label={project.name}
                    src={project.src}
                    poster={project.poster}
                    controls
                    muted
                    loop
                    playsInline
                    preload="none"
                    className="absolute inset-0 size-full object-cover"
                  />
                )}
              </div>
              <figcaption className="mt-3 text-lg font-semibold">
                {project.name}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </main>
  );
}
