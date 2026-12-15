export type AxisId =
  | 'thought-identity'
  | 'society-life'
  | 'literature-art'
  | 'science-tech'
  | 'platforms-experiences'
  | 'photography';

export interface AxisDefinition {
  id: AxisId;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  motif: 'fingerprint' | 'arch' | 'ink' | 'circuit' | 'compass' | 'camera';
}

export interface IdeologicalPillar {
  id: string;
  number: string;
  title: string;
  summary: string;
  points: string[];
  linkedAxisId: AxisId;
}

export interface EditorialPrinciple {
  number: string;
  title: string;
  description: string;
}

export interface LiteraryStory {
  id: string;
  axisId: AxisId;
  axisTitle: string;
  title: string;
  author: string;
  coverImage?: string;
  coverAlt?: string;
  excerpt: string;
  pullQuote?: string;
  readMinutes: number;
  paragraphs: string[];
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentKind?: 'pdf' | 'document' | 'text';
  createdAt?: string;
  isDeveloperPublished?: boolean;
}

export interface UserDraft {
  id: string;
  axisId: AxisId;
  axisTitle: string;
  title: string;
  subtitle?: string;
  author: string;
  authorRole?: string;
  location?: string;
  pullQuote?: string;
  bodyText: string;
  whatsappUrl: string;
  formattedMessage: string;
  createdAt: string;
}
