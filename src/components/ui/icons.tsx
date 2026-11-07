import type { PropsWithChildren } from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { color, component } from "@/constants/theme";

export type IconProps = { size?: number; tint?: string };

function Icon({ size = component.icon.lg, tint = color.brand, children }: PropsWithChildren<IconProps>) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={tint}
      strokeWidth={component.icon.stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={true}
    >
      {children}
    </Svg>
  );
}

export const HomeIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M3 11.5 12 4l9 7.5" />
    <Path d="M5.5 10v9.5h13V10" />
    <Path d="M10 19.5v-5.5h4v5.5" />
  </Icon>
);

export const SearchIcon = (props: IconProps) => (
  <Icon {...props}>
    <Circle cx={11} cy={11} r={7} />
    <Path d="m20.5 20.5-4.5-4.5" />
  </Icon>
);

export const CalendarIcon = (props: IconProps) => (
  <Icon {...props}>
    <Rect x={3.5} y={5} width={17} height={15.5} rx={2.5} />
    <Path d="M3.5 10h17M8 3v4M16 3v4" />
  </Icon>
);

export const UserIcon = (props: IconProps) => (
  <Icon {...props}>
    <Circle cx={12} cy={8} r={4} />
    <Path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6" />
  </Icon>
);

export const ChevronLeftIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="m15 5-7 7 7 7" />
  </Icon>
);

export const ChevronRightIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="m9 5 7 7-7 7" />
  </Icon>
);

export const ChevronDownIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="m5 9 7 7 7-7" />
  </Icon>
);

export const ArrowLeftIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M20 12H4M10 6l-6 6 6 6" />
  </Icon>
);

export const CheckIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="m4.5 12.5 5 5 10-11" />
  </Icon>
);

export const ClockIcon = (props: IconProps) => (
  <Icon {...props}>
    <Circle cx={12} cy={12} r={8.5} />
    <Path d="M12 7v5l3.5 2" />
  </Icon>
);

export const AlertIcon = (props: IconProps) => (
  <Icon {...props}>
    <Circle cx={12} cy={12} r={8.5} />
    <Path d="M12 7.5v5.5M12 16.5v.01" />
  </Icon>
);

export const WifiOffIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="m3 3 18 18" />
    <Path d="M8.5 16a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 4-2.4M19 12.5a10 10 0 0 0-5.5-2.9M2 9a15 15 0 0 1 3.5-2.4M22 9A15 15 0 0 0 10 5.2" />
    <Path d="M12 19.5v.01" />
  </Icon>
);

export const StarIcon = ({ filled, ...props }: IconProps & { filled?: boolean }) => (
  <Svg
    width={props.size ?? component.icon.lg}
    height={props.size ?? component.icon.lg}
    viewBox="0 0 24 24"
    fill={filled ? (props.tint ?? color.brand) : "none"}
    stroke={props.tint ?? color.brand}
    strokeWidth={component.icon.stroke}
    strokeLinejoin="round"
    aria-hidden={true}
  >
    <Path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.5Z" />
  </Svg>
);

/** Marca de OficioCita: calendario con llave, como en la pantalla de carga de Figma. */
export const BrandMark = (props: IconProps) => (
  <Icon {...props}>
    <Rect x={3} y={5} width={18} height={16} rx={3} />
    <Path d="M3 10h18M8 3v4M16 3v4" />
    <Path d="m8 18 5-5" />
    <Circle cx={14.5} cy={13.5} r={1.8} />
  </Icon>
);
