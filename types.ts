
export type LayoutType = '1-col' | '2-col';
export type GalleryMode = '1-gallery' | 'split-video';

export interface Article {
  id: string;
  heading: string;
  body: string;
  images: string[];
  videoUrl?: string; // For split-video mode
  layout: LayoutType;
  galleryMode: GalleryMode;
  section: string;
  customDimensions?: {
    width: number;
    height: number;
  };
}

export interface ImageKitConfig {
  width: number;
  height: number;
}

export interface NewsletterSection {
  title: string;
  articles: Article[];
}
