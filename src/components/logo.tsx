import { cn } from "@/lib/utils";
import LogoDark from "@/public/logo_dark.svg";
import LogoLight from "@/public/logo_light.svg";
import Image from "next/image";

interface LogoProps {
  width?: number;
  height?: number;
  className?: string;
}

export function Logo({ width, height, className }: LogoProps) {
  return (
    <>
      <Image src={LogoDark} alt="Logo" width={width} height={height} className={cn("hidden w-auto dark:block", className)} />
      <Image src={LogoLight} alt="Logo" width={width} height={height} className={cn("block w-auto dark:hidden", className)} />
    </>
  );
}
