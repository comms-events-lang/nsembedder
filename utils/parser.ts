
import { Article, LayoutType } from '../types';

export const parsePastedData = (text: string): Article[] => {
  if (!text || text.trim() === '') return [];
  
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 1) return [];

  const firstLine = lines[0].toLowerCase();
  const hasHeader = firstLine.includes('heading') || firstLine.includes('section') || firstLine.includes('body') || firstLine.includes('images');
  const dataLines = hasHeader ? lines.slice(1) : lines;

  return dataLines.map((line, index) => {
    let cells = line.split('\t');
    
    if (cells.length === 1 && line.includes(',')) {
      cells = line.split(',');
    }

    const section = cells[0]?.trim() || 'Event Highlights';
    const heading = cells[1]?.trim() || 'New Article';
    const body = cells[2]?.trim() || '';
    const imagesRaw = cells[3]?.trim() || '';
    const layoutRaw = cells[4]?.trim().toLowerCase() || '2-col';

    const images = imagesRaw
      .split(',')
      .map(url => url.trim())
      .filter(url => url.startsWith('http'));

    const layout: LayoutType = layoutRaw === '1-col' ? '1-col' : '2-col';

    return {
      id: `art-${index}-${Date.now()}`,
      section: ['Event Highlights', 'Announcements', 'Others'].includes(section) ? section : 'Event Highlights',
      heading,
      body,
      images: images.length > 0 ? images : [''],
      layout,
      galleryMode: '1-gallery'
    };
  });
};
