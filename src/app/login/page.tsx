import { LoginButton } from "./login-button";

function KitCrate() {
  return (
    <svg
      viewBox="0 0 560 420"
      role="img"
      aria-label="An open kit crate holding a small robot, a micro:bit board and a coil of wire"
      className="h-auto w-full max-w-[620px] self-center"
    >
      <ellipse cx="290" cy="392" rx="230" ry="18" fill="#1A1030" />
      <path d="M120 130 L190 60 L470 60 L400 130 Z" fill="#3E2C70" />
      <path d="M96 180 L120 130 L400 130 L376 180 Z" fill="#A98BFA" />
      <g transform="rotate(-14 455 192)">
        <rect x="420" y="170" width="70" height="44" rx="8" fill="#F2B84B" />
        <rect x="432" y="180" width="46" height="24" rx="4" fill="#2A1A4F" />
        <circle cx="448" cy="194" r="4" fill="#FF8A73" />
        <circle cx="464" cy="190" r="4" fill="#FF8A73" />
      </g>
      <g>
        <rect x="190" y="58" width="120" height="96" rx="22" fill="#EEEAF6" />
        <rect x="190" y="58" width="120" height="30" rx="15" fill="#FFFFFF" />
        <rect x="206" y="84" width="88" height="46" rx="12" fill="#2A1A4F" />
        <circle cx="232" cy="106" r="9" fill="#CDB8FF" />
        <circle cx="268" cy="106" r="9" fill="#CDB8FF" />
        <rect x="246" y="26" width="8" height="34" rx="4" fill="#D6CFE5" />
        <circle cx="250" cy="22" r="11" fill="#FF8A73" />
        <rect x="172" y="96" width="20" height="40" rx="10" fill="#D6CFE5" />
        <rect x="308" y="96" width="20" height="40" rx="10" fill="#D6CFE5" />
      </g>
      <path d="M96 180 L376 180 L376 370 L96 370 Z" fill="#6F47C9" />
      <path d="M376 180 L450 118 L450 304 L376 370 Z" fill="#4E2F99" />
      <path d="M376 180 L450 118" stroke="#CDB8FF" strokeWidth="3" />
      <path d="M96 180 L376 180" stroke="#CDB8FF" strokeWidth="3" />
      <rect x="150" y="230" width="172" height="70" rx="10" fill="#2A1A4F" />
      <text x="236" y="274" textAnchor="middle" fill="#fff" fontFamily="Montserrat, system-ui, sans-serif" fontWeight="800" fontSize="21">
        KIT-MB-014
      </text>
      <path
        d="M470 330 c40 -6 60 -40 30 -56 c-30 -16 -58 24 -26 34 c30 10 60 -14 70 -32"
        fill="none" stroke="#F2B84B" strokeWidth="6" strokeLinecap="round"
      />
      <circle cx="60" cy="90" r="5" fill="#CDB8FF" />
      <circle cx="510" cy="60" r="4" fill="#FF8A73" />
      <circle cx="40" cy="300" r="3" fill="#F2B84B" />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-wrap bg-white text-text">
      <section className="flex min-w-0 flex-[1_1_520px] flex-col justify-between gap-8 overflow-hidden bg-ink px-[clamp(16px,5vw,64px)] py-10 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet font-display text-base font-extrabold text-ink-deep">
            DK
          </span>
          <span className="font-display text-[17px] font-bold">DEVCON Kids</span>
        </div>
        <KitCrate />
        <p className="m-0 max-w-[460px] text-[17px] text-white/80">
          Every robot, board and cable our chapters share, and where each one is today.
        </p>
      </section>

      <section className="flex min-w-0 flex-[1_1_400px] items-center justify-center px-[clamp(16px,5vw,72px)] py-12">
        <div className="flex w-full max-w-[380px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="m-0 font-display text-[clamp(34px,4vw,44px)] font-extrabold leading-[1.05]">Inventory hub</h1>
            <p className="m-0 text-text-muted">
              Sign in with your DEVCON Google account to manage kits and loans.
            </p>
          </div>
          <LoginButton />
          <p className="m-0 text-sm text-text-muted">
            Only DEVCON team members can sign in. Ask your chapter lead if you need access.
          </p>
        </div>
      </section>
    </div>
  );
}
