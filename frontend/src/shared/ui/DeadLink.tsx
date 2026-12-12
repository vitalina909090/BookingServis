import type { AnchorHTMLAttributes } from "react";

export function DeadLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a href="#" onClick={(e) => e.preventDefault()} {...props} />;
}
