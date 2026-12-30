/* eslint-disable @next/next/no-img-element */

interface MediaContainerProps {
  src: string;
  alt?: string;
  type?: "image" | "video";
  poster?: string;
  fit?: "cover" | "natural";
  className?: string;
}

export function MediaContainer({
  src,
  alt = "",
  type = "image",
  poster,
  fit = "cover",
  className = "",
}: MediaContainerProps) {
  if (type === "video") {
    return (
      <div
        className={`ring-4 ring-muted mx-auto my-6 w-full max-w-[17.5rem] overflow-hidden rounded-lg ${className}`}
      >
        <video
          src={src}
          poster={poster}
          controls
          playsInline
          preload="none"
          width={720}
          height={1280}
          className="aspect-[9/16] h-auto w-full bg-black"
          aria-label={alt}
        />
      </div>
    );
  }

  if (fit === "natural") {
    return (
      <div className={`ring-4 ring-muted mx-auto my-6 w-full overflow-hidden rounded-lg ${className}`}>
        <img src={src} alt={alt} className="h-auto w-full" />
      </div>
    );
  }

  return (
    <div className={`ring-4 ring-muted w-full h-[300px] rounded-lg overflow-hidden flex items-center justify-center ${className}`}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover object-center max-w-full max-h-full"
      />
    </div>
  );
}

