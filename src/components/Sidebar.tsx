'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SidebarProps {
  subscriptions: Array<{
    id: number;
    keyword: string;
    category: string | null;
  }>;
  onDeleteSubscription?: (id: number) => void;
}

export default function Sidebar({
  subscriptions,
  onDeleteSubscription,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-full lg:w-64 bg-white rounded-lg shadow p-4">
      <nav className="space-y-1">
        <Link
          href="/"
          className={`block px-4 py-2 rounded-lg ${
            pathname === '/'
              ? 'bg-blue-100 text-blue-700'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          Dashboard
        </Link>
        <Link
          href="/favorites"
          className={`block px-4 py-2 rounded-lg ${
            pathname === '/favorites'
              ? 'bg-blue-100 text-blue-700'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          Favorites
        </Link>
      </nav>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
          My Subscriptions
        </h3>

        {subscriptions.length === 0 ? (
          <p className="text-sm text-gray-500 px-4">No subscriptions yet</p>
        ) : (
          <ul className="space-y-2">
            {subscriptions.map((sub) => (
              <li
                key={sub.id}
                className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {sub.keyword}
                  </p>
                  {sub.category && (
                    <p className="text-xs text-gray-500">{sub.category}</p>
                  )}
                </div>
                {onDeleteSubscription && (
                  <button
                    onClick={() => onDeleteSubscription(sub.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
