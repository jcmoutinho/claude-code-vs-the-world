export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(103,232,249,0.24),_transparent_34%),linear-gradient(160deg,_rgba(15,23,42,0.04),_rgba(15,118,110,0.10))]">
      {children}
    </div>
  );
}
