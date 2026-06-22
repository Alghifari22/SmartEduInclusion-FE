import AppPageLayout from "./AppPageLayout";

export default function StaffPageLayout({ title, description, action, children }) {
  return (
    <AppPageLayout role="Staff TU">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-slate-600">{description}</p>
        </div>
        {action}
      </div>
      <div className="mt-8">{children}</div>
    </AppPageLayout>
  );
}
