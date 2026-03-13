'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import PaperCard from '@/components/PaperCard';

interface Paper {
  id: number;
  arxivId: string;
  title: string;
  authors: string;
  abstract: string;
  published: string | Date;
  pdfUrl: string;
  category: string | null;
}

interface Favorite {
  paperId: number;
  paper: Paper;
}

interface Subscription {
  id: number;
  keyword: string;
  category: string | null;
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFavorites = useCallback(async () => {
    try {
      const response = await fetch('/api/favorites');
      const data = await response.json();
      setFavorites(data.favorites || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchSubscriptions = useCallback(async () => {
    try {
      const response = await fetch('/api/subscriptions');
      const data = await response.json();
      setSubscriptions(data.subscriptions || []);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
    fetchSubscriptions();
  }, [fetchFavorites, fetchSubscriptions]);

  const handleDeleteSubscription = async (id: number) => {
    try {
      await fetch(`/api/subscriptions/${id}`, {
        method: 'DELETE',
      });
      await fetchSubscriptions();
    } catch (error) {
      console.error('Error deleting subscription:', error);
    }
  };

  const handleUnfavorite = async (paperId: number) => {
    try {
      await fetch(`/api/favorites/${paperId}`, {
        method: 'DELETE',
      });
      setFavorites((prev) =>
        prev.filter((f) => f.paperId !== paperId)
      );
    } catch (error) {
      console.error('Error unfavoriting paper:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-gray-600 hover:text-gray-900"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              Favorites
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <Sidebar
            subscriptions={subscriptions}
            onDeleteSubscription={handleDeleteSubscription}
          />

          <div className="flex-1">
            {isLoading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
              </div>
            )}

            {!isLoading && favorites.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <p className="text-gray-500 mb-4">No favorites yet.</p>
                <Link
                  href="/"
                  className="text-blue-600 hover:text-blue-800"
                >
                  Search for papers to add favorites
                </Link>
              </div>
            )}

            {!isLoading && favorites.length > 0 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600 mb-4">
                  You have {favorites.length} favorite{favorites.length !== 1 ? 's' : ''}
                </p>
                {favorites.map((fav) => (
                  <PaperCard
                    key={fav.paperId}
                    paper={fav.paper}
                    isFavorite={true}
                    onUnfavorite={handleUnfavorite}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
