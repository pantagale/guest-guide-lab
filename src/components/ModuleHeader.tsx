interface ModuleHeaderProps {
  title: string;
  intro: string;
}

export function ModuleHeader({ title, intro }: ModuleHeaderProps) {
  return (
    <div className="mb-5 space-y-2 border-b border-[#e5e5e5] pb-4">
      <h1 className="text-2xl font-bold tracking-tight text-[#111111]">{title}</h1>
      <p className="text-[15px] leading-relaxed text-[#4a4a4a]">{intro}</p>
    </div>
  );
}
