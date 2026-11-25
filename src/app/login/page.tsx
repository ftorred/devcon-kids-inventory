import { LoginButton } from "./login-button";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm space-y-6 rounded-xl bg-white p-8 shadow-lg">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">🐴 DEVCON Kids</h1>
          <p className="mt-1 text-sm text-gray-500">Inventory Hub</p>
        </div>
        <LoginButton />
      </div>
    </div>
  );
}
