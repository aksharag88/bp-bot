import Navbar from "@/components/Navbar";

export const metadata = {
  icons: {
    icon: "/icon.png",
  },
};

export default function AppLayout({ children }) {
  return (
    <div className="relative min-h-screen">

      {/* Background Image */}
      <div
        className="fixed inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/app-bg.jpg')" }}
      />

      {/* Light overlay for readability */}
      <div className="fixed inset-0 -z-10 bg-white/60 backdrop-blur-[2px]" />

      <Navbar />

      <main className="relative z-10 p-6">
        {children}
      </main>
    </div>
  );
}