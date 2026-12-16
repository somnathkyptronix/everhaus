import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { BlogPost } from '../types';
import { formatDateShort } from '../utils/formatters';
import { SeoHead } from '../components/common/SeoHead';

export const InsightsPage: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    apiRequest<{ posts: BlogPost[] }>('/public/blog')
      .then((res) => setPosts(res.posts))
      .catch(() => setPosts([]));
  }, []);

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Insights — Architectural Journal"
        description="Articles and guides on Scandinavian modular architecture, cross-laminated timber engineering, land assessment, and sustainable design."
        canonicalPath="/insights"
      />
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-12">
        <div className="pb-10 border-b border-charcoal/15">
          <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
            Editorial Journal
          </p>
          <h1 className="font-heading text-4xl md:text-6xl font-light text-forest">
            Insights &amp; Architecture
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link
              key={post.slug}
              to={`/insights/${post.slug}`}
              className="bg-pure border border-charcoal/15 group hover:border-oak transition-colors flex flex-col"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-oak mb-2">
                    {post.category} · {post.readingTimeMinutes} min read
                  </div>
                  <h2 className="font-heading text-xl font-medium text-forest mb-2">
                    {post.title}
                  </h2>
                  <p className="text-xs text-charcoal/75 leading-relaxed">{post.excerpt}</p>
                </div>
                <div className="text-[11px] text-charcoal/55 pt-3 border-t border-charcoal/10">
                  {post.authorName} · {formatDateShort(post.publishedAt)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
