// filepath: /src/types/freight.ts
export type Language = 'id' | 'en' | 'zh';
export type ShippingMode = 'ocean' | 'air' | 'inland';

export interface PortEntry {
  name: string;
  port: string;
  code: string;
  country: string;
  region: string;
  gateway: string;
  note: string;
  keywords: string[];
}

export interface ServiceDetail {
  picName?: string;
  picGroupId?: string;
  status?: 'draft' | 'published';
  seoTitle?: string;
  metaDescription?: string;
  seoTitle_en?: string;
  metaDescription_en?: string;
  landingTitle_en?: string;
  landingDescription_en?: string;
  heroSummary_en?: string;
  summary_en?: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  searchIntent?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  relatedServiceIds?: string[];
  canonical?: string;
  imageAlt?: string;
  sections?: Array<{ title: string; body: string }>;
  evidence?: Array<{ title: string; detail: string; source: string; date: string; approved: boolean }>;
  evidenceNotes?: string;
  landingTitle?: string;
  landingDescription?: string;
  heroSummary?: string;
  ctaServiceName?: string;
  whatsappCtaLabel?: string;
  emailCtaLabel?: string;
  whatsappTemplate?: string;
  emailSubject?: string;
  id: string;
  title: string;
  title_en?: string;
  title_zh?: string;
  category: string;
  category_en?: string;
  category_zh?: string;
  tagline: string;
  tagline_en?: string;
  tagline_zh?: string;
  description: string;
  description_en?: string;
  description_zh?: string;
  features: string[];
  equipment: string;
  imageUrl: string;
  commodities: string;
  summary?: string;
  compare?: [string, string, string][];
  faq?: [string, string][];
}

export interface RouteData {
  id: string;
  originName: string;
  originCountry: string;
  destinationPort: 'Jakarta (Tanjung Priok)' | 'Semarang (Tanjung Emas)' | 'Surabaya (Tanjung Perak)';
  seaTransitDays: string;
  airTransitDays: string;
  departureFreq: string;
  commodities: string;
}

export interface DomesticPortRoute {
  id: string;
  portName: string;
  city: string;
  code: string;
  region: string;
  activeRoutes: { destination: string; transit: string; freq: string; liner: string }[];
}

export interface ArticleItem {
  id: string;
  title: string;
  title_en?: string;
  title_zh?: string;
  slug?: string;
  category: string;
  category_en?: string;
  category_zh?: string;
  excerpt: string;
  excerpt_en?: string;
  excerpt_zh?: string;
  content: string;
  content_en?: string;
  content_zh?: string;
  imageUrl: string;
  author?: string;
  publishedDate: string;
  readTime?: string;
  sources?: string[];
  status?: 'draft' | 'published';
  updatedAt?: string;
}

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
  status: 'pending' | 'active' | 'unsubscribed';
  confirmedAt?: string | null;
  unsubscribedAt?: string | null;
}
