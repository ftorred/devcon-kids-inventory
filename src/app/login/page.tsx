import { LoginButton } from "./login-button";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen" style={{ background: '#1E3530' }}>
      {/* Left — brand panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#36AD7C] text-white font-bold text-sm" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>
              DK
            </div>
            <span className="text-lg font-bold text-white" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>DEVCON Kids</span>
          </div>
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold text-white leading-tight" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>
            Track every kit.<br />
            <span className="text-[#36AD7C]">Across every chapter.</span>
          </h1>
          <p className="text-base text-white/50 max-w-md leading-relaxed">
            Manage inventory, monitor loans, and keep 10 chapters organized — all from one place.
          </p>
        </div>
        <div className="flex items-center gap-6 text-sm text-white/30">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[#36AD7C]" />
            10 Chapters
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[#36AD7C]" />
            1,100+ Items
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[#36AD7C]" />
            Real-time Alerts
          </div>
        </div>
      </div>

      {/* Right — login form */}
      <div className="flex flex-1 items-center justify-center p-6 lg:p-12" style={{ background: '#f8faf9' }}>
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#36AD7C] text-white font-bold text-sm" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>
              DK
            </div>
            <span className="text-lg font-bold text-[#1E3530]" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>DEVCON Kids</span>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#1E3530]" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>Welcome back</h2>
            <p className="mt-1 text-sm text-[#5a706a]">Sign in to access the inventory hub</p>
          </div>

          <LoginButton />

          <p className="text-center text-xs text-[#8a9e98]">
            Only authorized DEVCON team members can access this system.
          </p>
        </div>
      </div>
    </div>
  );
}
