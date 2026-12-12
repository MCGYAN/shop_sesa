'use client';

import Image from 'next/image';
import Link from 'next/link';

type Props = {
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image?: string;
  tagline?: string;
  href?: string;
  slug?: string;
  priority?: boolean;
};

export default function MockProductCard({
  name,
  category,
  price,
  originalPrice,
  image = '',
  tagline,
  href,
  slug,
  priority = false,
}: Props) {
  const productHref = href || (slug ? `/product/${slug}` : '/shop');
  const onSale = originalPrice != null && originalPrice > price;
  const hasImage = Boolean(image?.trim());
  const formatPrice = (val: number) => `GH\u20B5${val.toFixed(0)}`;

  return (
    <article className="group flex flex-col h-full">
      <Link
        href={productHref}
        className="relative block aspect-[3/4] overflow-hidden bg-brand-latte mb-4"
      >
        {hasImage ? (
          <Image
            src={image}
            alt={name}
            fill
            priority={priority}
            quality={68}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-top transition-transform duration-700 ease-boutique group-hover:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 bg-gradient-to-b from-brand-cream to-brand-latte">
            <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-brand-gold">{category}</span>
            <span className="font-serif text-lg text-brand-plum text-center leading-snug">{name}</span>
          </div>
        )}

        {onSale && (
          <span className="absolute top-3 left-3 z-[2] px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] bg-brand-burgundy text-brand-cream">
            Sale
          </span>
        )}
      </Link>

      <div className="flex flex-col flex-grow px-0.5">
        <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-brand-burgundy/55 mb-1.5">
          {category}
        </p>
        <Link href={productHref} className="block">
          <h3 className="font-serif text-[15px] md:text-lg leading-snug text-brand-burgundy mb-1 transition-colors duration-300 line-clamp-2 group-hover:text-[#6E2538]">
            {name}
          </h3>
        </Link>
        {tagline && (
          <p className="hidden md:block text-[11px] text-brand-plum/45 mb-3 leading-relaxed font-light line-clamp-2">
            {tagline}
          </p>
        )}
        <div className="flex items-baseline gap-2 mt-auto pt-1">
          <span className="text-[13px] md:text-sm text-brand-burgundy tracking-wide font-medium">
            {formatPrice(price)}
          </span>
          {onSale && (
            <span className="text-[11px] text-brand-plum/35 line-through">
              {formatPrice(originalPrice!)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
