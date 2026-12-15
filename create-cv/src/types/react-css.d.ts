// Variables CSS propias en `style` (p. ej. style={{ "--link": color }}): React las pasa tal cual.
import "react";

declare module "react" {
  interface CSSProperties {
    [variable: `--${string}`]: string | number | undefined;
  }
}
