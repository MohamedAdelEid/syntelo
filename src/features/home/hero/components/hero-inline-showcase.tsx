import Image from "next/image";

import { selectedWork } from "@/shared/config/selected-work";
import { ShowcaseLink } from "./showcase-link";

export function HeroInlineShowcase() {
  return (
    <ShowcaseLink>
      {selectedWork.map((project, index) => (
        <span
          key={project.name}
          aria-hidden="true"
          data-showcase-slide
          data-position={index}
          className="group/card pointer-events-none absolute inset-x-0 top-0 h-[0.74em] origin-top overflow-hidden rounded-[0.065em] bg-muted data-[position=0]:z-30 data-[position=1]:z-20 data-[position=1]:transform-(--showcase-middle) data-[position=2]:z-10 data-[position=2]:transform-(--showcase-rear) motion-safe:data-[motion=cycle]:animate-showcase-cycle motion-safe:data-[motion=lift]:animate-showcase-lift motion-safe:data-[motion=promote]:animate-showcase-promote"
        >
          <span
            data-showcase-media
            className="absolute -inset-px transition-[filter] duration-400 ease-out group-data-[motion=lift]/card:blur-(--showcase-middle-blur)! group-data-[motion=promote]/card:blur-none! group-data-[position=1]/card:blur-(--showcase-middle-blur) group-data-[position=2]/card:blur-(--showcase-rear-blur) motion-safe:group-data-[motion=cycle]/card:animate-showcase-recede motion-reduce:transition-none"
          >
            {project.kind === "image" ? (
              <Image
                src={project.src}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <video
                src={project.src}
                poster={project.poster}
                muted
                loop
                playsInline
                preload="none"
                className="absolute inset-0 size-full object-cover"
              />
            )}
          </span>
        </span>
      ))}
    </ShowcaseLink>
  );
}
