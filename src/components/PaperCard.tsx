'use client';

import { format } from 'date-fns';
import { useState } from 'react';

interface PaperCardProps {
  paper: {
    id?: number;
    arxivId: string;
    title: string;
    authors: string;
    abstract: string;
    published: string | Date;
    pdfUrl: string;
    category: string | null;
  };
  isFavorite?: boolean;
  onFavorite?: (paperId: number) => void;
  onUnfavorite?: (paperId: number) => void;
}

export default function PaperCard({
  paper,
  isFavorite = false,
  onFavorite,
  onUnfavorite,
}: PaperCardProps) {
  const [showAbstract, setShowAbstract] = useState(false);
  const paperId = paper.id || 0;
  const publishedDate = new Date(paper.published);

  const handleFavorite = () => {
    if (isFavorite && onUnfavorite && paperId > 0) {
      onUnfavorite(paperId);
    } else if (onFavorite && paperId > 0) {
      onFavorite(paperId);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm text-blue-600 font-medium">
              {paper.category || 'N/A'}
            </span>
            <span className="text-sm text-gray-500">
              {format(publishedDate, 'yyyy-MM-dd')}
            </span>
          </div>

          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
            {paper.title}
          </h3>

          <p className="text-sm text-gray-600 mb-3">{paper.authors}</p>

          {showAbstract && (
            <p className="text-sm text-gray-700 mb-4 leading-relaxed">
              {paper.abstract}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAbstract(!showAbstract)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {showAbstract ? 'Hide abstract' : 'Show abstract'}
            </button>

            <a
              href={paper.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors"
            >
              PDF
            </a>

            <a
              href={`https://arxiv.org/abs/${paper.arxivId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              arXiv
            </a>

            {paperId > 0 && (
              <button
                onClick={handleFavorite}
                className={`text-sm px-3 py-1 rounded transition-colors ${
                  isFavorite
                    ? 'bg-red-100 text-red-600 hover:bg-red-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {isFavorite ? '♥ Favorited' : '♡ Favorite'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
