import { Settings as SettingsIcon } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-3 text-gray-400">
          <SettingsIcon className="h-8 w-8" />
          <div>
            <p className="font-medium text-gray-600">Coming soon</p>
            <p className="text-sm">
              Export to CSV, manage chapters, user roles, and more.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
