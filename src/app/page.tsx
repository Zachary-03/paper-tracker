'use client';

import { useState, useEffect, useCallback } from 'react';
import SearchBar from '@/components/SearchBar';
import Sidebar from '@/components/Sidebar';
import PaperCard from '@/components/PaperCard';

interface Paper {
  id?: number;
  arxivId: string;
  title: string;
  authors: string;
  abstract: string;
  published: string | Date;
  pdfUrl: string;
  category: string | null;
}

interface Subscription {
  id: number;
  keyword: string;
  category: string | null;
}

export default function Home() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [currentKeyword, setCurrentKeyword] = useState('');

  const fetchSubscriptions = useCallback(async () => {
    try {
      const response = await fetch('/api/subscriptions');
      const data = await response.json();
      setSubscriptions(data.subscriptions || []);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    }
  }, []);

  const fetchFavorites = useCallback(async () => {
    try {
      const response = await fetch('/api/favorites');
      const data = await response.json();
      const favoriteIds: Set<number> = new Set(
        (data.favorites || []).map((f: { paperId: number }) => f.paperId)
      );
      setFavorites(favoriteIds);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptions();
    fetchFavorites();
  }, [fetchSubscriptions, fetchFavorites]);

  const handleSearch = async (keyword: string, category?: string) => {
    setIsLoading(true);
    setCurrentKeyword(keyword);

    try {
      const params = new URLSearchParams({
        keyword,
        source: 'arxiv',
      });
      if (category) {
        params.append('category', category);
      }

      const response = await fetch(`/api/papers?${params}`);
      const data = await response.json();

      if (data.papers) {
        setPapers(data.papers);
      }

      // Refresh subscriptions
      await fetchSubscriptions();
    } catch (error) {
      console.error('Error searching papers:', error);
    } finally {
      setIsLoading(false);
    }
  };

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

  const handleFavorite = async (paperId: number) => {
    try {
      await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paperId }),
      });
      setFavorites((prev) => new Set([...prev, paperId]));
    } catch (error) {
      console.error('Error favoriting paper:', error);
    }
  };

  const handleUnfavorite = async (paperId: number) => {
    try {
      await fetch(`/api/favorites/${paperId}`, {
        method: 'DELETE',
      });
      setFavorites((prev) => {
        const newSet = new Set(prev);
        newSet.delete(paperId);
        return newSet;
      });
    } catch (error) {
      console.error('Error unfavoriting paper:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Paper Tracker
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <Sidebar
            subscriptions={subscriptions}
            onDeleteSubscription={handleDeleteSubscription}
          />

          <div className="flex-1">
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <SearchBar onSearch={handleSearch} isLoading={isLoading} />
            </div>

            {isLoading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
                <p className="mt-2 text-gray-600">Searching arXiv...</p>
              </div>
            )}

            {!isLoading && papers.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <p className="text-gray-500">
                  {currentKeyword
                    ? 'No papers found. Try a different keyword.'
                    : 'Search for papers to get started.'}
                </p>
              </div>
            )}

            {!isLoading && papers.length > 0 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600 mb-4">
                  Found {papers.length} papers for &quot;{currentKeyword}&quot;
                </p>
                {papers.map((paper) => (
                  <PaperCard
                    key={paper.arxivId}
                    paper={paper}
                    isFavorite={favorites.has(paper.id || 0)}
                    onFavorite={handleFavorite}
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
