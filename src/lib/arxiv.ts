import axios from 'axios';

export interface ArxivPaper {
  arxivId: string;
  title: string;
  authors: string;
  abstract: string;
  published: Date;
  pdfUrl: string;
  category: string | null;
}

interface ArxivEntry {
  id: string;
  title: string;
  author: string[];
  summary: string;
  published: string;
  pdf: string;
  category: string[];
}

function parseArxivId(id: string): string {
  const match = id.match(/(\d+\.\d+)/);
  return match ? match[1] : id;
}

function parseXmlDate(dateStr: string): Date {
  return new Date(dateStr);
}

export async function searchArxivPapers(
  keyword: string,
  category?: string,
  maxResults: number = 20
): Promise<ArxivPaper[]> {
  const searchTerms = [keyword];
  if (category) {
    searchTerms.push(`cat:${category}`);
  }

  const searchQuery = searchTerms.join('+AND+');
  const url = `http://export.arxiv.org/api/query?search_query=${searchQuery}&start=0&max_results=${maxResults}&sortBy=submittedDate&sortOrder=descending`;

  try {
    const response = await axios.get(url, {
      timeout: 30000,
    });

    const xml = response.data;
    const entries = parseXmlEntries(xml);

    return entries.map((entry: ArxivEntry) => ({
      arxivId: parseArxivId(entry.id),
      title: entry.title.replace(/\n/g, ' ').trim(),
      authors: entry.author.join(', '),
      abstract: entry.summary.replace(/\n/g, ' ').trim(),
      published: parseXmlDate(entry.published),
      pdfUrl: entry.pdf,
      category: entry.category[0] || null,
    }));
  } catch (error) {
    console.error('Error fetching from arXiv:', error);
    throw new Error('Failed to fetch papers from arXiv');
  }
}

function parseXmlEntries(xml: string): ArxivEntry[] {
  const entries: ArxivEntry[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;

  while ((match = entryRegex.exec(xml)) !== null) {
    const entryXml = match[1];

    const idMatch = entryXml.match(/<id>(.*?)<\/id>/);
    const titleMatch = entryXml.match(/<title>(.*?)<\/title>/s);
    const summaryMatch = entryXml.match(/<summary>(.*?)<\/summary>/s);
    const publishedMatch = entryXml.match(/<published>(.*?)<\/published>/);

    const authorMatches = entryXml.matchAll(/<name>(.*?)<\/name>/g);
    const authors: string[] = [];
    for (const author of authorMatches) {
      authors.push(author[1]);
    }

    const categoryMatches = entryXml.matchAll(/<term.*?><value>(.*?)<\/value><\/term>/g);
    const categories: string[] = [];
    for (const cat of categoryMatches) {
      categories.push(cat[1]);
    }

    const pdfMatch = entryXml.match(/<link title="pdf" href="(.*?)"/);

    if (idMatch && titleMatch && summaryMatch && publishedMatch) {
      entries.push({
        id: idMatch[1],
        title: titleMatch[1],
        author: authors,
        summary: summaryMatch[1],
        published: publishedMatch[1],
        pdf: pdfMatch ? pdfMatch[1] : '',
        category: categories,
      });
    }
  }

  return entries;
}

export const ARXIV_CATEGORIES = [
  { code: 'cs.AI', name: 'Artificial Intelligence' },
  { code: 'cs.CL', name: 'Computation and Language' },
  { code: 'cs.CV', name: 'Computer Vision and Pattern Recognition' },
  { code: 'cs.LG', name: 'Machine Learning' },
  { code: 'cs.NE', name: 'Neural and Evolutionary Computing' },
  { code: 'cs.RO', name: 'Robotics' },
  { code: 'stat.ML', name: 'Machine Learning (Statistics)' },
  { code: 'math.OC', name: 'Optimization and Control' },
  { code: 'physics.data-an', name: 'Data Analysis, Statistics and Probability' },
];
