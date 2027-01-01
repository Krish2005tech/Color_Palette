import type { Mood } from './moods';

/** Measured from the hex values themselves. See toneStrength in utils/search.ts. */
export type Tone = 'dark' | 'light' | 'warm' | 'cool' | 'muted' | 'vivid';

export interface Concept {
  /** Words people type that mean this. The key itself always counts. */
  words: string[];
  moods?: Mood[];
  /** Tag or use-case words to look for. */
  tags?: string[];
  tone?: Tone;
}

/** Maps everyday language onto the tags and measurements the collection uses. */
export const CONCEPTS: Record<string, Concept> = {
  luxury: { words: ['luxurious', 'premium', 'opulent', 'opulence', 'lavish', 'expensive', 'rich', 'glamorous', 'glam', 'upscale', 'deluxe'], moods: ['Luxurious', 'Elegant', 'Sophisticated'], tags: ['premium', 'opulent'] },
  elegant: { words: ['elegance', 'classy', 'refined', 'graceful', 'chic', 'timeless'], moods: ['Elegant', 'Sophisticated'], tags: ['refined', 'classic'] },
  sophisticated: { words: ['mature', 'tasteful', 'cultured'], moods: ['Sophisticated', 'Elegant'] },
  calm: { words: ['calming', 'peaceful', 'peace', 'relaxing', 'relaxed', 'quiet', 'tranquil', 'soothing', 'gentle', 'restful'], moods: ['Calm', 'Serene'] },
  serene: { words: ['serenity', 'zen', 'still', 'meditative', 'meditation'], moods: ['Serene', 'Calm'], tags: ['zen'] },
  soft: { words: ['delicate', 'subtle', 'light', 'pale', 'airy'], moods: ['Dreamy', 'Romantic'], tags: ['pastel', 'soft'], tone: 'light' },
  pastel: { words: ['pastels', 'powdery'], moods: ['Dreamy'], tags: ['pastel'], tone: 'light' },
  warm: { words: ['warmth', 'toasty', 'sunny', 'glowing'], moods: ['Cozy'], tags: ['autumn', 'sunset'], tone: 'warm' },
  cozy: { words: ['cosy', 'snug', 'hygge', 'homely', 'comfort', 'comfortable', 'inviting'], moods: ['Cozy'], tags: ['rustic'] },
  cool: { words: ['cold', 'icy', 'frosty', 'chilly'], tags: ['icy', 'arctic'], tone: 'cool' },
  dark: { words: ['moody', 'night', 'shadowy', 'black', 'deep', 'darkness'], moods: ['Mysterious', 'Dramatic'], tags: ['moody'], tone: 'dark' },
  gothic: { words: ['goth', 'vampire', 'halloween', 'witchy', 'spooky'], moods: ['Mysterious', 'Dramatic'], tags: ['gothic', 'victorian'] },
  mysterious: { words: ['mystery', 'enigmatic', 'mystical', 'magical', 'magic'], moods: ['Mysterious'] },
  dramatic: { words: ['intense', 'theatrical', 'striking', 'cinematic'], moods: ['Dramatic', 'Bold'] },
  playful: { words: ['fun', 'cheerful', 'happy', 'joyful', 'joy', 'cute', 'whimsical', 'silly', 'quirky'], moods: ['Playful', 'Energetic'], tags: ['colorful'] },
  kids: { words: ['children', 'child', 'childrens', 'baby', 'nursery', 'toddler', 'toy', 'school'], moods: ['Playful'], tags: ['baby', 'nursery', 'toy', "children's"] },
  vibrant: { words: ['colorful', 'colourful', 'bright', 'saturated', 'vivid', 'lively', 'rainbow', 'multicolor'], moods: ['Vibrant', 'Energetic'], tags: ['colorful'], tone: 'vivid' },
  energetic: { words: ['energy', 'dynamic', 'active', 'exciting', 'sporty', 'sport', 'sports', 'gym', 'fitness'], moods: ['Energetic', 'Vibrant'], tags: ['sports', 'fitness'] },
  bold: { words: ['strong', 'loud', 'powerful', 'confident', 'graphic'], moods: ['Bold'], tags: ['graphic'] },
  romantic: { words: ['romance', 'love', 'valentine', 'valentines', 'intimate'], moods: ['Romantic'] },
  wedding: { words: ['bridal', 'bride', 'marriage', 'engagement'], moods: ['Romantic', 'Elegant'], tags: ['wedding', 'bridal'] },
  feminine: { words: ['girly', 'womens'], moods: ['Romantic'], tags: ['feminine'] },
  masculine: { words: ['manly', 'mens', 'menswear'], tags: ['masculine', 'menswear'] },
  dreamy: { words: ['dream', 'dreams', 'ethereal', 'hazy', 'fantasy', 'fairytale'], moods: ['Dreamy'], tags: ['ethereal', 'hazy'] },
  melancholic: { words: ['melancholy', 'sad', 'gloomy', 'lonely', 'somber', 'rainy', 'wistful'], moods: ['Melancholic'], tone: 'muted' },
  nostalgic: { words: ['nostalgia', 'memories', 'memory', 'oldschool'], moods: ['Nostalgic'], tags: ['vintage', 'retro'] },
  retro: { words: ['throwback', 'groovy', 'funky'], moods: ['Nostalgic'], tags: ['retro', 'vintage'] },
  vintage: { words: ['antique', 'old', 'aged', 'faded'], moods: ['Nostalgic'], tags: ['vintage', 'retro', 'heritage'] },
  '1980s': { words: ['80s', '80', 'eighties', 'synthwave', 'vaporwave', 'outrun'], tags: ['1980s', 'synthwave'] },
  '1970s': { words: ['70s', '70', 'seventies', 'disco'], tags: ['1970s', 'groovy'] },
  '1960s': { words: ['60s', 'sixties', 'midcentury'], tags: ['1960s', 'mid-century'] },
  '1950s': { words: ['50s', 'fifties'], tags: ['1950s', 'americana'] },
  y2k: { words: ['90s', 'nineties', '2000s'], tags: ['y2k', 'pop'] },
  minimal: { words: ['minimalist', 'minimalism', 'clean', 'simple', 'simplicity', 'uncluttered', 'understated', 'sparse'], moods: ['Minimal'], tags: ['clean'] },
  neutral: { words: ['neutrals', 'nude', 'natural tones'], moods: ['Minimal'], tags: ['neutral', 'muted', 'beige'], tone: 'muted' },
  muted: { words: ['desaturated', 'dusty', 'faint', 'understated'], tags: ['muted'], tone: 'muted' },
  scandinavian: { words: ['scandi', 'nordic', 'swedish', 'danish', 'norwegian'], tags: ['scandinavian', 'nordic'] },
  japanese: { words: ['japan', 'wabi', 'sabi', 'sakura', 'tokyo', 'kyoto'], tags: ['japanese', 'japandi'] },
  professional: { words: ['business', 'corporate', 'office', 'formal', 'serious', 'trust', 'trustworthy', 'reliable'], moods: ['Professional'], tags: ['corporate', 'trustworthy'] },
  finance: { words: ['financial', 'bank', 'banking', 'fintech', 'money', 'investment', 'insurance', 'crypto', 'trading'], moods: ['Professional'], tags: ['banking', 'fintech', 'bank', 'insurance'] },
  tech: { words: ['technology', 'software', 'digital', 'app', 'ai', 'saas', 'developer', 'computer'], moods: ['Futuristic', 'Professional'], tags: ['tech', 'digital', 'saas', 'startup'] },
  startup: { words: ['startups'], tags: ['startup', 'saas', 'tech'] },
  dashboard: { words: ['ui', 'interface', 'admin', 'analytics'], tags: ['dashboard', 'interface', 'saas'] },
  futuristic: { words: ['future', 'scifi', 'space', 'galaxy', 'robot'], moods: ['Futuristic'], tags: ['sci-fi', 'tech'] },
  cyberpunk: { words: ['cyber', 'dystopian', 'hacker', 'blade'], moods: ['Futuristic'], tags: ['cyberpunk', 'neon'] },
  neon: { words: ['fluorescent', 'glow', 'rave', 'electric'], tags: ['neon', 'electric'], tone: 'vivid' },
  natural: { words: ['nature', 'organic', 'eco', 'environment', 'outdoors', 'outdoor', 'wild'], moods: ['Natural'], tags: ['organic', 'botanical', 'outdoor'] },
  earthy: { words: ['earth', 'earthen', 'soil', 'ground', 'clay', 'terracotta'], moods: ['Natural'], tags: ['earthy', 'clay'] },
  sustainable: { words: ['sustainability', 'green energy', 'climate', 'vegan', 'ecofriendly'], moods: ['Natural'], tags: ['sustainable', 'climate'] },
  forest: { words: ['woods', 'woodland', 'jungle', 'trees', 'tree', 'pine', 'moss'], moods: ['Natural'], tags: ['woodland', 'jungle'] },
  floral: { words: ['flower', 'flowers', 'botanical', 'garden', 'bloom', 'blossom', 'rose', 'spring'], tags: ['floral', 'botanical', 'florist', 'springtime'] },
  ocean: { words: ['sea', 'water', 'marine', 'aquatic', 'underwater', 'nautical', 'wave', 'waves'], tags: ['aquatic', 'nautical', 'coastal', 'marine'] },
  beach: { words: ['coastal', 'coast', 'seaside', 'shore', 'island', 'vacation', 'holiday'], tags: ['beach', 'coastal', 'tropical'] },
  tropical: { words: ['exotic', 'hawaii', 'paradise', 'caribbean'], tags: ['tropical', 'caribbean', 'fruity'] },
  summer: { words: ['summery', 'sunshine', 'pool'], tags: ['summery', 'beach', 'tropical'] },
  autumn: { words: ['fall', 'october', 'harvest', 'thanksgiving'], tags: ['autumn', 'harvest', 'spiced'] },
  winter: { words: ['snow', 'snowy', 'christmas', 'xmas', 'arctic'], tags: ['winter', 'icy', 'arctic', 'festive'] },
  sunset: { words: ['dusk', 'sunrise', 'dawn', 'twilight', 'golden hour'], tags: ['sunset', 'twilight', 'glowing'] },
  desert: { words: ['sand', 'sandy', 'dune', 'sahara'], tags: ['desert', 'southwestern', 'sun-baked'] },
  mediterranean: { words: ['greek', 'greece', 'italian', 'italy', 'spanish', 'portuguese'], tags: ['mediterranean', 'greek'] },
  rustic: { words: ['farmhouse', 'countryside', 'rural', 'country', 'wooden', 'wood', 'cabin'], moods: ['Cozy'], tags: ['rustic', 'farmhouse', 'cabin', 'rural'] },
  coffee: { words: ['cafe', 'café', 'espresso', 'latte', 'cappuccino', 'mocha', 'barista'], moods: ['Cozy'], tags: ['coffee', 'cafe'] },
  food: { words: ['restaurant', 'menu', 'cooking', 'kitchen', 'bakery', 'dessert', 'snack'], tags: ['restaurant', 'food', 'bakery', 'dessert', 'cookbook'] },
  perfume: { words: ['fragrance', 'scent', 'candle', 'cologne'], tags: ['perfume', 'candle', 'cosmetics'] },
  beauty: { words: ['cosmetic', 'cosmetics', 'makeup', 'skincare', 'salon', 'nail'], tags: ['cosmetics', 'skincare'] },
  jewelry: { words: ['jewellery', 'jewel', 'diamond', 'gem'], tags: ['jewelry', 'jewel'] },
  fashion: { words: ['clothing', 'apparel', 'boutique', 'clothes', 'streetwear'], tags: ['fashion', 'boutique', 'streetwear', 'knitwear'] },
  wellness: { words: ['spa', 'yoga', 'selfcare', 'mindfulness', 'therapy', 'mental'], moods: ['Calm', 'Serene'], tags: ['wellness', 'spa', 'yoga'] },
  healthcare: { words: ['health', 'medical', 'hospital', 'clinic', 'doctor', 'dental', 'pharmacy'], moods: ['Calm', 'Professional'], tags: ['healthcare', 'pharmacy', 'clinical'] },
  home: { words: ['interior', 'interiors', 'furniture', 'decor', 'house', 'room', 'bedroom', 'living'], tags: ['interior', 'furniture', 'decor'] },
  travel: { words: ['tourism', 'hotel', 'resort', 'trip', 'adventure'], tags: ['travel', 'hotel', 'resort'] },
  music: { words: ['album', 'band', 'concert', 'dj', 'festival', 'party', 'club'], tags: ['music', 'record', 'festival', 'nightclub'] },
  gaming: { words: ['game', 'games', 'esports', 'arcade', 'pixel'], tags: ['game', 'gaming', '8-bit'] },
  book: { words: ['books', 'novel', 'literary', 'library', 'academia', 'reading', 'bookstore'], tags: ['book', 'literary', 'library'] },
  magazine: { words: ['editorial', 'newspaper', 'journal', 'print', 'publishing'], tags: ['editorial', 'magazine', 'newsletter'] },
  website: { words: ['web', 'site', 'landing', 'homepage', 'portfolio'], tags: ['website', 'portfolio'] },
  packaging: { words: ['package', 'box', 'product', 'label'], tags: ['packaging', 'label'] },
  candy: { words: ['sweet', 'sweets', 'sugar', 'sugary', 'bubblegum', 'icecream'], moods: ['Playful'], tags: ['sweet', 'confectionery', 'kawaii'] },
};

/** Specific color names, matched by perceptual distance to the colors in each palette. */
export const COLOR_WORDS: Record<string, string> = {
  beige: '#E3D3B8', tan: '#CDA883', cream: '#FAF3E3', ivory: '#FBF8EC', taupe: '#8C7B6B', khaki: '#B4A77A',
  navy: '#12264A', cobalt: '#1F4FBF', indigo: '#35308F', turquoise: '#3CC4BE', teal: '#14808A', cyan: '#17D3E6',
  aqua: '#6FD3D3', sky: '#9CCBEA', mint: '#A8DDC8', sage: '#A3AF94', olive: '#6E7038', emerald: '#0E6B50',
  lime: '#B8EE3A', gold: '#CFA24A', golden: '#CFA24A', mustard: '#DDAA30', amber: '#F0A52E', peach: '#F9C4A4', apricot: '#F3A77F',
  coral: '#F4785F', salmon: '#F0998A', blush: '#F2D2CD', magenta: '#E0218A', fuchsia: '#E5258C', rose: '#D0717F',
  burgundy: '#5E1428', maroon: '#5E1A1E', wine: '#5A1A2E', crimson: '#B5182F', scarlet: '#D92B20', rust: '#A8481F',
  copper: '#B4683C', bronze: '#8C6A3F', chocolate: '#4B2C1B', lavender: '#C3B3E0', lilac: '#CDB6DA',
  violet: '#7A52C0', plum: '#5C2C5E', charcoal: '#33363A', silver: '#BFC2C7', slate: '#5B6975',
};
