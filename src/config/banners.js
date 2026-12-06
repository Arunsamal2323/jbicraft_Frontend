/**
 * Home-page hero banner IMAGES (stored in this project, like the About-page photos).
 *
 * The hero keeps its normal design and text; a banner only replaces the BACKGROUND IMAGE of a slide
 * (slide 1 = first banner, slide 2 = second, …).
 *
 * 1. Put the image files in  public/images/banners/
 *      - desktop: 1920 x 800 px, JPG/WebP, under ~400 KB
 *      - mobile (optional): 900 x 1200 px portrait
 * 2. Add one entry per banner below (they show in this order).
 * 3. Rebuild / redeploy.
 *
 * Optional: badge, line1, line2, caption, cta, to — only fill these if you want to REPLACE the standard
 * text / button / link of that slide. Leave them out to keep the standard hero text.
 * A banner whose image file is missing is skipped. If none is available, the hero uses your collection images.
 */
export const BANNERS = [
  {
    image: '/images/banners/1.jpg',
    mobile: '/images/banners/1-mobile.jpg', // optional – remove the line if you have no mobile image
    alt: 'Handcrafted heritage collection',
  },
  {
    image: '/images/banners/2.jpg',
    mobile: '/images/banners/2-mobile.jpg',
    alt: 'Handloom and textiles',
  },
  {
    image: '/images/banners/3.jpg',
    alt: 'Festival offers',
    // Optional overrides (delete these lines to keep the standard slide text):
    // badge: 'Limited time', line1: 'Festive Offers', line2: 'On Handmade Gifts', cta: 'Explore offers', to: '/products?sort=discount',
  },
]
