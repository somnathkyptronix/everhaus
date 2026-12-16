import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { BlogPost } from '../types';
import { formatDateShort } from '../utils/formatters';
import { SeoHead } from '../components/common/SeoHead';

export const InsightDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    apiRequest<{ post: BlogPost }>(`/public/blog/${slug}`)
      .then((res) => setPost(res.post))
      .catch(() => setPost(null));
  }, [slug]);

  if (!post) {
    return (
      <div className="pt-36 pb-24 text-center">
        <p className="font-heading text-2xl text-forest mb-4">Article not found</p>
        <Link to="/insights" className="px-5 py-2.5 bg-forest text-ivory text-xs uppercase">
          All Insights
        </Link>
      </div>
    );
  }

  return (
    <article className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead title={post.title} description={post.excerpt} canonicalPath={`/insights/${post.slug}`} />
      <div className="max-w-4xl mx-auto px-5 md:px-10 space-y-8">
        <div>
          <Link to="/insights" className="text-xs uppercase tracking-wider text-oak hover:text-forest">
            ← Back to Insights
          </Link>
          <div className="text-[11px] uppercase tracking-[0.2em] text-oak mt-6 mb-3">
            {post.category} · {post.readingTimeMinutes} min read · {formatDateShort(post.publishedAt)}
          </div>
          <h1 className="font-heading text-3xl md:text-5xl font-light text-forest leading-tight">
            {post.title}
          </h1>
          <p className="text-sm text-charcoal/65 mt-3">{post.authorName}</p>
        </div>

        <div className="aspect-[16/9] overflow-hidden border border-charcoal/15">
          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
        </div>

        <div className="space-y-5 text-base leading-relaxed text-charcoal/85 whitespace-pre-line">
          {post.content}
        </div>
      </div>
    </article>
  );
};
