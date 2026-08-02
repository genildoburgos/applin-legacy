export default function AssistantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="
      flex h-[100dvh] sm:h-screen sm:overflow-hidden flex-col 
      bg-background sm:bg-gradient-to-tr sm:from-[#fdfcfb] sm:to-[#f7f3eb] dark:sm:from-[#151518] dark:sm:to-[#09090b] 
      font-sans
    ">
      <main className="flex-1 flex flex-col justify-center items-center p-0 sm:py-6 sm:px-4 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
