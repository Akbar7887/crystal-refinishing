import React from 'react';
import { Star, ExternalLink, MessageSquarePlus } from 'lucide-react';
import { GOOGLE_REVIEWS_URL } from '../data/content';

// Real customer reviews live on Google. To show some on this page, copy them
// from the Google Business profile into REVIEWS below (name, rating, text as written).
interface Review {
  name: string;
  rating: number;
  text: string;
}

const REVIEWS: Review[] = [];

export const TestimonialsSection: React.FC = () => {
  return (
    <section id="testimonials" className="py-16 sm:py-24 bg-[#FAF7F2] border-b border-[#E6DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6EFE2] border border-[#E2CFAF] text-[#8A652E] text-xs font-bold uppercase tracking-wider mb-3">
            <div className="flex text-[#C49E62]">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-[#C49E62] text-[#C49E62]" />
              ))}
            </div>
            <span>Customer Reviews</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2B1D16] tracking-tight">
            What Our{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8E6932] via-[#B48A4E] to-[#5C3D2E]">
              Customers Say
            </span>
          </h2>

          <p className="mt-3 text-[#5A4639] text-sm sm:text-base leading-relaxed">
            Our reviews come straight from customers on Google. Read them there, or share your own experience after your project.
          </p>
        </div>

        {/* Reviews copied from Google, when added */}
        {REVIEWS.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {REVIEWS.map((rev, idx) => (
              <div
                key={idx}
                className="rounded-3xl p-6 sm:p-7 bg-[#FFFDF9] border border-[#EAE1D3] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 text-[#C49E62] mb-4">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#C49E62]" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-[#5A4639] leading-relaxed italic mb-6">"{rev.text}"</p>
                </div>
                <div className="pt-4 border-t border-[#EAE1D3] flex items-center justify-between">
                  <div className="text-sm font-bold text-[#2B1D16]">{rev.name}</div>
                  <span className="text-[10px] font-bold text-[#8A652E]">Google review</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Google review actions */}
        <div className="max-w-2xl mx-auto rounded-3xl bg-[#FFFDF9] border border-[#EAE1D3] p-8 text-center shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#2B1D16] text-[#FAF7F2] font-bold text-sm hover:bg-[#3D2A20] transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Read Our Reviews on Google</span>
            </a>
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F6EFE2] border border-[#E2CFAF] text-[#6E4F26] font-bold text-sm hover:bg-[#EFE3CF] transition-colors"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Leave a Review</span>
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
