
import { NewsletterSection, ImageKitConfig } from '../types';

const getEmbedVideoHtml = (url: string, aspect: string) => {
  if (!url) return '';
  const style = `width:100%; aspect-ratio:${aspect}; display:block; object-fit: cover; border:0; background:#000;`;
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;
    if (videoId) {
      return `<iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="${style}"></iframe>`;
    }
  }
  return `<video controls style="${style}"><source src="${url}" type="video/mp4">Your browser does not support the video tag.</video>`;
};

export const generateHtmlEmbed = (sections: NewsletterSection[], config: ImageKitConfig): string => {
  const containerId = `newsletter-${Math.random().toString(36).substr(2, 9)}`;
  
  const sectionsHtml = sections.map((section) => {
    const articlesHtml = section.articles.map((art) => {
      const isTwoCol = art.layout === '2-col';
      const colClass = isTwoCol ? 'newsletter-col-6' : 'newsletter-col-12';
      
      const w = art.customDimensions?.width || config.width;
      const h = art.customDimensions?.height || config.height;
      const aspect = `${w}/${h}`;

      let visualSlotHtml = '';

      if (art.galleryMode === 'split-video' && art.layout === '1-col') {
        const swiperId = `swiper-${art.id}`;
        visualSlotHtml = `
          <div class="newsletter-split-wrapper">
            <div id="${swiperId}" class="swiper newsletter-gallery">
              <div class="swiper-wrapper">
                ${art.images.map((img) => `
                  <div class="swiper-slide">
                    <img src="${img}" alt="${art.heading}" style="width:100%; aspect-ratio:${aspect}; display:block; object-fit: cover; border:0;">
                  </div>
                `).join('')}
              </div>
              <div class="swiper-button-next"></div>
              <div class="swiper-button-prev"></div>
            </div>
            <div class="newsletter-video-slot">
              ${getEmbedVideoHtml(art.videoUrl || '', aspect)}
            </div>
          </div>
        `;
      } else {
        const swiperId = `swiper-${art.id}`;
        visualSlotHtml = `
          <div id="${swiperId}" class="swiper newsletter-gallery">
            <div class="swiper-wrapper">
              ${art.images.map((img) => `
                <div class="swiper-slide">
                  <img src="${img}" alt="${art.heading}" style="width:100%; aspect-ratio:${aspect}; display:block; object-fit: cover; border:0;">
                </div>
              `).join('')}
            </div>
            <div class="swiper-button-next"></div>
            <div class="swiper-button-prev"></div>
          </div>
        `;
      }

      return `
        <div class="newsletter-article ${colClass}">
          <div class="newsletter-article-inner">
            <div class="newsletter-visual-area">
              ${visualSlotHtml}
            </div>
            <div class="newsletter-text-area">
              <h3 class="newsletter-heading">${art.heading}</h3>
              <div class="newsletter-body">${art.body.replace(/\n/g, '<br>')}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="newsletter-section">
        <h2 class="newsletter-section-title">${section.title}</h2>
        <div class="newsletter-grid">
          ${articlesHtml}
        </div>
      </div>
    `;
  }).join('');

  const swiperInits = sections.flatMap(s => s.articles).map((art) => `
    new Swiper('#swiper-${art.id}', {
      loop: true,
      spaceBetween: 0,
      navigation: { 
        nextEl: '#swiper-${art.id} .swiper-button-next', 
        prevEl: '#swiper-${art.id} .swiper-button-prev' 
      },
      autoplay: { delay: 4000, disableOnInteraction: false },
    });
  `).join('\n');

  return `
<!-- NL-CMS GENERATED EMBED -->
<div id="${containerId}" class="nl-root-embed">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css" />
  <style>
    .nl-root-embed {
      font-family: 'Inter', Arial, sans-serif;
      max-width: 1200px;
      margin: 0 auto;
      color: #333;
      background: #fff;
      padding: 40px 0;
    }
    .newsletter-section { margin-bottom: 100px; }
    .newsletter-section-title {
      font-size: 26px;
      font-weight: 900;
      color: #000;
      margin-bottom: 50px;
      border-bottom: 3px solid #000;
      padding-bottom: 15px;
      text-transform: uppercase;
      letter-spacing: 0.15em;
    }
    .newsletter-grid {
      display: flex;
      flex-wrap: wrap;
      margin: 0 -30px;
    }
    .newsletter-article {
      padding: 0 30px 60px 30px;
      box-sizing: border-box;
    }
    .newsletter-col-6 { width: 50%; }
    .newsletter-col-12 { width: 100%; }
    
    .newsletter-article-inner {
      height: 100%;
      display: flex;
      flex-direction: column;
      padding-bottom: 20px;
    }

    .newsletter-split-wrapper {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0;
    }

    @media (max-width: 768px) {
      .nl-root-embed { padding: 20px 10px; }
      .newsletter-grid { margin: 0; }
      .newsletter-article { padding: 0 0 50px 0; width: 100%; }
      .newsletter-split-wrapper { grid-template-columns: 1fr; }
      .newsletter-section-title { font-size: 22px; margin-bottom: 30px; }
    }

    .newsletter-text-area { padding: 25px 0 0 0; flex-grow: 1; }
    .newsletter-heading {
      font-size: 22px;
      font-weight: 800;
      margin: 0 0 12px 0;
      color: #000;
      line-height: 1.25;
    }
    .newsletter-body {
      font-size: 16px;
      color: #555;
      line-height: 1.7;
    }

    .newsletter-gallery { width: 100%; position: relative; overflow: hidden; }
    .newsletter-gallery .swiper-button-next,
    .newsletter-gallery .swiper-button-prev {
      color: #fff;
      background: rgba(0,0,0,0.5);
      width: 44px;
      height: 44px;
      opacity: 0;
      transition: opacity 0.2s;
    }
    .newsletter-gallery:hover .swiper-button-next,
    .newsletter-gallery:hover .swiper-button-prev { opacity: 1; }
    .newsletter-gallery .swiper-button-next:after,
    .newsletter-gallery .swiper-button-prev:after { font-size: 18px; font-weight: bold; }
    
    .nl-root-embed * { border-radius: 0 !important; box-shadow: none !important; }
    .nl-root-embed img, .nl-root-embed video, .nl-root-embed iframe { border: 0 !important; outline: none !important; }
  </style>

  ${sectionsHtml}

  <script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>
  <script>
    (function() {
      function startSwipers() {
        if (typeof Swiper === 'undefined') { setTimeout(startSwipers, 100); return; }
        try {
          ${swiperInits}
        } catch(e) { console.error('Swiper failed:', e); }
      }
      if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', startSwipers); }
      else { startSwipers(); }
    })();
  </script>
</div>
  `.trim();
};
