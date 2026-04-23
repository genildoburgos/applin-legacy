export default function CurriculosLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="dark min-h-screen bg-[#0A0F14] text-slate-100">{children}</div>;
}
