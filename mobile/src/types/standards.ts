// Tipos del módulo Normativa (v1.9). Los nombres de campos coinciden con las tablas de Supabase (migración 007).
export type ContentType = 'reference' | 'official_document' | 'original_explanation';
export type RightsStatus = 'reference_only' | 'public_document' | 'original_explanation' | 'licensed';
export type VerificationStatus = 'verified' | 'pending_verification' | 'unverifiable';

export interface StdOrganization {
  id: string;
  name: string;
  acronym: string;
  description: string | null;
  official_url: string | null;
}
export interface Standard {
  id: string;
  organization_id: string;
  standard_code: string;
  name: string;
  description: string | null;
  jurisdiction: string | null;
  official_url: string | null;
}
export interface StdEdition {
  id: string;
  standard_id: string;
  edition_year: number;
  publication_date: string | null;
  effective_date: string | null;
  status: string;
  source_url: string | null;
}
export interface StdCategory {
  id: string;
  edition_id: string;
  name: string;
  description: string | null;
  sort_order: number;
}
export interface StdArticle {
  id: string;
  edition_id: string;
  category_id: string | null;
  article_number: string;
  title: string;
  summary: string | null;
  content_type: ContentType;
  rights_status: RightsStatus;
  official_source_url: string | null;
}
export interface StdExplanation {
  id: string;
  article_id: string;
  language: string;
  explanation: string;
  practical_example: string | null;
  technical_notes: string | null;
  reviewed: boolean;
  published: boolean;
}
export interface StdSource {
  id: string;
  article_id: string;
  source_name: string;
  source_url: string | null;
  source_type: string;
  accessed_at: string | null;
  verification_status: VerificationStatus;
}
export interface StdTag {
  article_id: string;
  tag: string;
  tag_type: 'keyword' | 'specialty';
}

export interface StandardsData {
  organizations: StdOrganization[];
  standards: Standard[];
  editions: StdEdition[];
  categories: StdCategory[];
  articles: StdArticle[];
  explanations: StdExplanation[];
  sources: StdSource[];
  tags: StdTag[];
}
