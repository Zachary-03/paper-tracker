import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { searchArxivPapers, ArxivPaper } from '@/lib/arxiv';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || undefined;
  const source = searchParams.get('source') || 'arxiv';

  try {
    if (source === 'arxiv') {
      if (!keyword) {
        return NextResponse.json(
          { error: 'Keyword is required for arXiv search' },
          { status: 400 }
        );
      }

      const papers = await searchArxivPapers(keyword, category);
      return NextResponse.json({ papers });
    } else {
      // Get papers from database
      const subscriptions = await prisma.subscription.findMany();

      const papers = await prisma.paper.findMany({
        orderBy: { published: 'desc' },
        take: 50,
      });

      return NextResponse.json({ papers, subscriptions });
    }
  } catch (error) {
    console.error('Error fetching papers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch papers' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keyword, category } = body;

    if (!keyword) {
      return NextResponse.json(
        { error: 'Keyword is required' },
        { status: 400 }
      );
    }

    // Search on arXiv first
    const papers = await searchArxivPapers(keyword, category);

    // Save papers to database
    const savedPapers = await Promise.all(
      papers.map(async (paper: ArxivPaper) => {
        return prisma.paper.upsert({
          where: { arxivId: paper.arxivId },
          update: {
            title: paper.title,
            authors: paper.authors,
            abstract: paper.abstract,
            published: paper.published,
            pdfUrl: paper.pdfUrl,
            category: paper.category,
          },
          create: {
            arxivId: paper.arxivId,
            title: paper.title,
            authors: paper.authors,
            abstract: paper.abstract,
            published: paper.published,
            pdfUrl: paper.pdfUrl,
            category: paper.category,
          },
        });
      })
    );

    // Save subscription if keyword is new
    const subscription = await prisma.subscription.upsert({
      where: { id: 0 },
      update: {},
      create: {
        keyword,
        category: category || null,
      },
    }).catch(() => null);

    // Check if subscription already exists
    const existingSubscription = await prisma.subscription.findFirst({
      where: { keyword, category: category || null },
    });

    return NextResponse.json({
      papers: savedPapers,
      subscription: subscription || existingSubscription,
    });
  } catch (error) {
    console.error('Error saving papers:', error);
    return NextResponse.json(
      { error: 'Failed to save papers' },
      { status: 500 }
    );
  }
}
