export function AdBanner({ className = "" }: { className?: string }) {
  return (
    <div
      className={`mt-6 rounded-xl border border-dashed border-border bg-muted/50 px-4 py-3 text-center text-xs text-muted-foreground ${className}`}
    >
      <span className="font-medium">Iklan</span> · Ruang iklan ringan — tidak mengganggu aktivitas pengguna
    </div>
  );
}