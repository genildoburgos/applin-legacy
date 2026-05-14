export interface TemplateEntry {
  id: string;
  displayName: string;
  description: string;
  thumbnailPath: string;
  largePath: string;
  tags?: string[];
}

export const TEMPLATE_REGISTRY: TemplateEntry[] = [
  {
    id: 'harvard',
    displayName: 'Harvard',
    description: 'Clássico, elegante e tradicional',
    thumbnailPath: '/images/templates/harvard-thumb.webp',
    largePath: '/images/templates/harvard-large.webp',
    tags: ['clássico', 'formal', 'ATS'],
  },
  {
    id: 'minimalist',
    displayName: 'Minimalist',
    description: 'Limpo, direto e ideal para ATS',
    thumbnailPath: '/images/templates/minimalist-thumb.webp',
    largePath: '/images/templates/minimalist-large.webp',
    tags: ['limpo', 'ATS', 'moderno'],
  },
  {
    id: 'professional',
    displayName: 'Professional',
    description: 'Estruturado para perfis corporativos',
    thumbnailPath: '/images/templates/professional-thumb.webp',
    largePath: '/images/templates/professional-large.webp',
    tags: ['corporativo', 'sidebar', 'estruturado'],
  },
  {
    id: 'linkedin',
    displayName: 'LinkedIn',
    description: 'Visual moderno com destaque lateral',
    thumbnailPath: '/images/templates/linkedin-thumb.webp',
    largePath: '/images/templates/linkedin-large.webp',
    tags: ['moderno', 'destaque', 'visual'],
  },
  {
    id: 'modern',
    displayName: 'Modern',
    description: 'Design atual com mais presença visual',
    thumbnailPath: '/images/templates/modern-thumb.webp',
    largePath: '/images/templates/modern-large.webp',
    tags: ['contemporâneo', 'colorido', 'visual'],
  },
];
