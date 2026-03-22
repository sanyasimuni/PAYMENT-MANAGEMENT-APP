import Image from "next/image";

export default function Logo({ className }: { className?: string }) {
  return (
    <div className={`group relative flex items-center gap-3 ${className}`}>
      <div className="relative h-9 w-9 overflow-hidden transition-transform group-hover:scale-105">
        <Image
          src="/logo.png"
          alt="UNITRAPAY Logo"
          width={36}
          height={36}
          className="h-full w-full object-contain"
          priority
        />
      </div>
      <div className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
      </div>
    </div>
  );
}
