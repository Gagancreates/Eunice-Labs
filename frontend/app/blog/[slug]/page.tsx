import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { blogPosts } from '../../lib/blogs';
import BlogContent from '../../components/BlogContent';
import Navigation from '../../components/Navigation';
import Footer from '../../components/Footer';
import fs from 'fs';
import path from 'path';

// This tells Next.js to generate static pages for all blog posts
export async function generateStaticParams() {
  return blogPosts.map((post) => ({
    slug: post.slug,
  }));
}

// Metadata for each blog post
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: `${post.title} | Eunice Labs`,
      description: post.description,
      url: `/blog/${post.slug}`,
      tags: post.tags,
      images: [post.ogImage ?? '/opengraph-image.png'],
    },
    twitter: {
      card: 'summary_large_image',
      images: [post.ogImage ?? '/opengraph-image.png'],
    },
  };
}

// "Jan 2025" -> "2025-01-01"
function toIsoDate(date: string) {
  const parsed = new Date(`1 ${date}`);
  return isNaN(parsed.getTime()) ? undefined : parsed.toISOString().slice(0, 10);
}

async function getBlogPost(slug: string) {
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return null;
  }

  // Read markdown file
  const filePath = path.join(process.cwd(), 'content', 'blogs', `${slug}.md`);

  try {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    return {
      ...post,
      content: fileContent,
    };
  } catch (error) {
    console.error('Error reading blog post:', error);
    return null;
  }
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: toIsoDate(post.date),
    keywords: post.tags.join(', '),
    url: `https://eunicelabs.com/blog/${post.slug}`,
    author: { '@type': 'Organization', name: 'Eunice Labs', url: 'https://eunicelabs.com' },
    publisher: { '@type': 'Organization', name: 'Eunice Labs', url: 'https://eunicelabs.com' },
  };

  const prev = blogPosts.find((p) => p.order === post.order - 1);
  const next = blogPosts.find((p) => p.order === post.order + 1);

  return (
    <div className="min-h-screen text-lab-text">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <Navigation />

      <article className="max-w-[48rem] mx-auto px-6 pt-7 pb-16 md:pt-32">
        <header className="mb-6">
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2 font-sans text-xs uppercase tracking-[0.2em] text-lab-text/60 hover:text-lab-accent transition-colors mb-6"
          >
            <ArrowLeft size={13} className="group-hover:-translate-x-1 transition-transform" /> Writings
          </Link>
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-lab-accent">
            {post.date} · {post.readTime}
            {post.tags.length > 0 && <span className="text-lab-text/40"> · {post.tags.slice(0, 3).join(' · ')}</span>}
          </p>
        </header>

        {/* The markdown supplies the H1 title */}
        <BlogContent content={post.content} />

        <nav
          aria-label="More writings"
          className="mt-16 grid sm:grid-cols-2 border-y border-lab-accent/20 divide-y sm:divide-y-0 sm:divide-x divide-lab-accent/20"
        >
          {prev ? (
            <Link href={`/blog/${prev.slug}`} className="group block py-5 sm:pr-6">
              <span className="flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] text-lab-text/45 mb-1">
                <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" /> Previous
              </span>
              <span className="font-serif text-lg leading-snug text-lab-text group-hover:text-lab-accent transition-colors">
                {prev.title}
              </span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next && (
            <Link href={`/blog/${next.slug}`} className="group block py-5 sm:pl-6 sm:text-right">
              <span className="flex sm:justify-end items-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] text-lab-text/45 mb-1">
                Next <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
              </span>
              <span className="font-serif text-lg leading-snug text-lab-text group-hover:text-lab-accent transition-colors">
                {next.title}
              </span>
            </Link>
          )}
        </nav>
      </article>

      <Footer />
    </div>
  );
}
