import Footer from "@/components/layout/Footer";
import RootHeader from "@/components/layout/RootHeader";

export default function EditorialLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <RootHeader variant="blog" />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
