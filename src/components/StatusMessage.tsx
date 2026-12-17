// Reusable loading / error / empty messages so every page looks consistent

export function Loading({ text = 'Loading…' }: { text?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-10 text-gray-500">
      <span className="h-5 w-5 rounded-full border-2 border-teal-600 border-t-transparent animate-spin" aria-hidden="true" />
      {text}
    </div>
  );
}

export function ErrorMessage({ text }: { text: string }) {
  return (
    <p role="alert" className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
      {text}
    </p>
  );
}

export function EmptyState({ text }: { text: string }) {
  return <p className="py-10 text-center text-sm text-gray-500">{text}</p>;
}
