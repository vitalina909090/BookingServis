import { Button } from "@/shared/ui/Button";
import { DeadLink } from "@/shared/ui/DeadLink";
import { Logo } from "@/shared/ui/Logo";

const columns = [
  {
    title: "Travel",
    links: ["Explore stays", "Wishlists", "Trips", "Messages", "Help center"],
  },
  {
    title: "Host",
    links: ["Become a host", "Earnings calculator", "Host dashboard", "Create a listing"],
  },
  {
    title: "Rumi",
    links: ["About", "Careers", "Terms", "Privacy", "Your account"],
  },
];

const linkClass = "text-base text-ink-muted transition-colors duration-200 hover:text-hover";

export function Footer() {
  return (
    <footer className="overflow-hidden bg-footer pt-20">
      <div className="page-container">
        <div className="grid grid-cols-5 gap-x-10">
          <div className="col-span-2 max-w-sm">
            <Logo />
            <p className="mt-5 text-base leading-relaxed text-ink-muted">
              Homes, flats and hotels for trips across Europe and beyond. Book in a minute, host
              on your terms.
            </p>
            <div className="mt-6 flex gap-2">
              <input
                type="email"
                aria-label="Email for trip ideas"
                placeholder="Email for trip ideas"
                className="h-11 min-w-0 flex-1 rounded-control border border-line bg-surface px-4 text-sm text-ink placeholder:text-ink-muted focus:border-hover focus:outline-none"
              />
              <Button size="md">Subscribe</Button>
            </div>
            <div className="mt-6 space-y-1 text-base font-medium text-ink">
              <p>+1 (415) 555-0136</p>
              <p>+44 20 7946 0321</p>
              <p>help@rumi.travel</p>
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-sans text-base font-extrabold text-ink">{col.title}</h2>
              <ul className="mt-4 space-y-3">
                {col.links.map((label) => (
                  <li key={label}>
                    <DeadLink className={linkClass}>{label}</DeadLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div
          aria-hidden
          className="select-none text-center font-brand text-wordmark font-bold leading-none tracking-tighter text-line"
        >
          rumi
        </div>

        <div className="flex items-center justify-between border-t border-line py-6 text-sm text-ink-muted">
          <p>© 2026 Rumi Travel Ltd. All rights reserved.</p>
          <p className="flex gap-3">
            <DeadLink className="hover:text-hover">Privacy</DeadLink>
            <span aria-hidden>·</span>
            <DeadLink className="hover:text-hover">Terms</DeadLink>
            <span aria-hidden>·</span>
            <DeadLink className="hover:text-hover">Help</DeadLink>
          </p>
        </div>
      </div>
    </footer>
  );
}
