export const metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-dvh cursor-auto bg-white text-black"
      style={{ fontFamily: "var(--font-sans-face), system-ui, sans-serif" }}
    >
      {children}
    </div>
  );
}
