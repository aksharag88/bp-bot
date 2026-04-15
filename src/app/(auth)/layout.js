export default function AuthLayout({ children }) {
    return (
      <div className="relative min-h-screen flex items-center justify-center">
  
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/login-bg.jpg')" }}
        />
  
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
  
        {/* Page Content */}
        <div className="relative z-10 w-full px-4">
          {children}
        </div>
      </div>
    );
  }