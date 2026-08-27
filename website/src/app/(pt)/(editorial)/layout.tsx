import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialHeader from "@/components/editorial/EditorialHeader";

export default function EditorialLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <EditorialHeader />
      <main className="flex-1">{children}</main>
      <EditorialFooter />
    </div>
  );
}
