import React from 'react';
import { blogPosts } from '../lib/blogs';
import Navigation from '../components/Navigation';
import PageHeader from '../components/PageHeader';
import EntryList from '../components/EntryList';
import Footer from '../components/Footer';

export const metadata = {
  title: 'Writings',
  description: 'Deep technical explorations of the architectures that power modern AI — seq2seq, attention mechanisms, and Transformers.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'Writings | Eunice Labs',
    description: 'Deep technical explorations of the architectures that power modern AI.',
    url: '/blog',
    images: ['/opengraph-image.png'],
  },
};

// "Jan 2026" -> sortable timestamp; falls back to the series order
function publishedAt(date: string) {
  const parsed = new Date(`1 ${date}`);
  return isNaN(parsed.getTime()) ? 0 : parsed.getTime();
}

export default function BlogPage() {
  const posts = [...blogPosts].sort(
    (a, b) => publishedAt(b.date) - publishedAt(a.date) || b.order - a.order
  );

  return (
    <div className="min-h-screen text-lab-text">
      <Navigation />

      <main className="max-w-4xl mx-auto px-6 pt-7 pb-16 md:pt-36 md:pb-24">
        <PageHeader
          title="Writings"
          art={{ src: '/hero/issus.webp', focusX: 0.55, focusY: 0.4 }}
        />

        <EntryList
          entries={posts.map((post) => ({
            key: post.slug,
            title: post.title,
            description: post.description,
            meta: post.date,
            href: `/blog/${post.slug}`,
          }))}
        />
      </main>

      <Footer />
    </div>
  );
}
