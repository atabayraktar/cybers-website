import SiteLayout from "./(site)/layout";
import NotFound from "./(site)/not-found";

export { metadata } from "./(site)/not-found";

/** Becomes 404.html in the static export, where the (site) catch-all route does not exist. */
export default function RootNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
