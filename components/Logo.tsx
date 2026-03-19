import Image from "next/image";

export default function Logo({ className }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src="/logo.png"
        alt="UNITRAPAY Logo"
        width={48}
        height={48}
        className="h-full w-full object-contain"
        priority
      />
    </div>
  );
}
