import { paletteFamilies, type ColorFamily } from '../utils/colorUtils';
import { slugify } from '../utils/export';
import type { Mood } from './moods';

export const CATEGORIES = [
  'Minimalist', 'Luxury & Premium', 'Nature & Earth', 'Pastel & Soft', 'Dark & Moody',
  'Retro & Vintage', 'Modern & Tech', 'Warm & Cozy', 'Vibrant & Playful',
  'Professional & Corporate', 'Art & Place',
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Palette {
  id: string;
  name: string;
  colors: string[];
  description: string;
  category: Category | 'Yours';
  moods: Mood[];
  aesthetics: string[];
  /** Derived from the hex values, so filters always agree with what's on screen. */
  colorFamilies: ColorFamily[];
  useCases: string[];
  /** Saved from the playground rather than part of the collection. */
  custom?: boolean;
}

/** name, colors, moods, aesthetics, use cases, description */
type Entry = [string, string, Mood[], string[], string[], string];

const collection: Record<Category, Entry[]> = {
  Minimalist: [
    ['Scandinavian Minimal', '#2F3437 #8C9A9E #C9BFAF #E6E1D8 #F7F5F0', ['Minimal', 'Calm', 'Serene'], ['Scandinavian', 'Clean', 'Nordic'], ['Interior design', 'Furniture brand', 'Portfolio website'], 'Birch, wool and overcast light. Charcoal anchors a run of pale naturals.'],
    ['Warm Minimalism', '#4A3F35 #A68A6D #D3BFA6 #EBDFCE #FAF6EE', ['Minimal', 'Cozy', 'Elegant'], ['Warm minimal', 'Organic', 'Beige'], ['Skincare packaging', 'Minimal website', 'Interior design'], 'Beige with enough brown underneath it to feel lived in rather than blank.'],
    ['Monochrome', '#0D0D0D #404040 #7F7F7F #C4C4C4 #FFFFFF', ['Minimal', 'Bold', 'Professional'], ['Monochrome', 'Swiss', 'Black and white'], ['Portfolio website', 'Typography poster', 'Photography'], 'Five even steps from black to white. Lets type and photography do the talking.'],
    ['Modern Neutral', '#33312E #6F6A64 #A39E93 #D1CDC3 #EFEDE8', ['Minimal', 'Sophisticated', 'Professional'], ['Neutral', 'Contemporary', 'Greige'], ['Architecture studio', 'Website', 'Brand identity'], 'Grays with a drop of earth in them, so nothing on the page reads as cold.'],
    ['Soft Architecture', '#5B6166 #98A0A0 #BDB5AA #DCCFC2 #F0EBE4', ['Minimal', 'Calm', 'Sophisticated'], ['Architectural', 'Concrete', 'Muted'], ['Architecture studio', 'Real estate', 'Exhibition design'], 'Concrete, plaster and travertine on a cloudy afternoon.'],
    ['Editorial White', '#111111 #D33A2C #B8B8B4 #EDEDEA #FFFFFF', ['Minimal', 'Bold', 'Sophisticated'], ['Editorial', 'Magazine', 'Swiss'], ['Magazine layout', 'Portfolio website', 'Book cover'], 'A white page, black type, and one red mark that has to earn its place.'],
    ['Minimal Earth', '#3D3A2E #7D7A5F #B89B7A #DDD0B8 #F4EFE4', ['Minimal', 'Natural', 'Calm'], ['Earthy', 'Organic', 'Muted'], ['Ceramics studio', 'Sustainable brand', 'Minimal website'], 'Clay, dried grass and linen, pared back to the quietest version of each.'],
    ['Rice Paper', '#26241F #5E7161 #B3B89E #E9E2CB #FBF8EC', ['Minimal', 'Serene', 'Natural'], ['Japanese', 'Wabi-sabi', 'Zen'], ['Tea packaging', 'Spa', 'Stationery'], 'Ink and pine on handmade paper. Plenty of room left around everything.'],
    ['Gallery Wall', '#1C1F26 #E8B600 #9AA0A6 #DADCDD #F8F8F7', ['Minimal', 'Bold', 'Professional'], ['Contemporary', 'Clean', 'Gallery'], ['Museum', 'Exhibition design', 'Portfolio website'], 'Cool gallery grays with a single wayfinding yellow.'],
    ['Porcelain', '#28405E #7C98B3 #B9C7D1 #E5E9EA #FBFBF9', ['Minimal', 'Elegant', 'Serene'], ['Clean', 'Ceramic', 'Classic'], ['Tableware brand', 'Skincare packaging', 'Website'], 'Glazed white with brushed cobalt, thinned out until it is nearly gray.'],
    ['Oat Milk', '#5C5148 #C9A98A #E3CFB8 #F1E6D8 #FDFAF5', ['Minimal', 'Cozy', 'Calm'], ['Warm minimal', 'Beige', 'Soft'], ['Lifestyle blog', 'Baby products', 'Cafe'], 'The palest useful beige range, warm from end to end.'],
    ['Blank Page Blue', '#1B1B1F #2F4BD8 #A9B1C6 #E4E7EF #FCFCFD', ['Minimal', 'Professional', 'Futuristic'], ['Clean', 'Swiss', 'Digital'], ['Documentation', 'Website', 'Writing app'], 'White space and one ballpoint blue for anything you can click.'],
  ],
  'Luxury & Premium': [
    ['Royal Burgundy', '#2E0A14 #5E1224 #8E2B3E #C4A06A #F1E4D3', ['Luxurious', 'Dramatic', 'Romantic'], ['Regal', 'Heritage', 'Opulent'], ['Wine label', 'Luxury hotel', 'Wedding'], 'Velvet burgundy trimmed in old gold, with parchment to rest the eye.'],
    ['Champagne Gold', '#4A3B2A #B8934A #DFC27D #F3DDC6 #FFF8EE', ['Luxurious', 'Elegant', 'Romantic'], ['Glamorous', 'Classic', 'Metallic'], ['Wedding', 'Jewelry brand', 'Perfume packaging'], 'Soft metallic golds and a trace of blush. Sparkles without shouting.'],
    ['Midnight Luxury', '#0B1026 #1B2447 #3E4A78 #B89A5E #E9E2D2', ['Luxurious', 'Mysterious', 'Elegant'], ['Premium', 'Nocturnal', 'Art Deco'], ['Watch brand', 'Luxury hotel', 'Perfume packaging'], 'Late-night navy with brass fittings.'],
    ['Emerald Elegance', '#062B22 #0E5A45 #3E8A6E #C9AE70 #F3EEDF', ['Luxurious', 'Elegant', 'Sophisticated'], ['Jewel tone', 'Art Deco', 'Regal'], ['Jewelry brand', 'Boutique hotel', 'Cosmetics'], 'Cut-stone greens set in pale gold.'],
    ['Black and Gold', '#0A0A0A #262320 #8C6A1F #D4A62A #F6E7B8', ['Luxurious', 'Dramatic', 'Bold'], ['Glamorous', 'Art Deco', 'Premium'], ['Luxury packaging', 'Event invitation', 'Nightclub'], 'The obvious classic, kept rich by using a true gold instead of yellow.'],
    ['Deep Wine', '#1F0B12 #47172A #753049 #A96C78 #E2C9C4', ['Romantic', 'Sophisticated', 'Mysterious'], ['Moody', 'Velvet', 'Feminine'], ['Wine label', 'Restaurant', 'Perfume packaging'], 'A cellar of reds, from nearly black to the blush at the rim of the glass.'],
    ['Modern Opulence', '#1E1B2E #5A3A5E #B0705A #DDAE86 #F5E9DF', ['Luxurious', 'Sophisticated', 'Bold'], ['Opulent', 'Contemporary', 'Boutique'], ['Fashion brand', 'Cosmetics', 'Boutique hotel'], 'Aubergine against copper and warm skin tones.'],
    ['Sapphire Salon', '#081A3A #123C7C #4C78B8 #C7B9A2 #F4F0E8', ['Luxurious', 'Elegant', 'Professional'], ['Jewel tone', 'Classic', 'Regal'], ['Jewelry brand', 'Private bank', 'Luxury hotel'], 'Sapphire upholstery, champagne walls.'],
    ['Oud and Amber', '#1A110B #4B2513 #93501C #D08A35 #F0D9AE', ['Luxurious', 'Mysterious', 'Cozy'], ['Woody', 'Smoky', 'Resinous'], ['Perfume packaging', 'Candle brand', 'Cocktail bar'], 'Dark resin held up to the light. Made for scent and spirits.'],
    ['Pearl and Platinum', '#2D2F36 #7A7F8A #B5B5BA #DDD6D3 #F8F4F2', ['Elegant', 'Luxurious', 'Minimal'], ['Metallic', 'Bridal', 'Refined'], ['Jewelry brand', 'Wedding', 'Cosmetics'], 'Cool metal grays softened with the faint pink of real pearl.'],
    ['Cognac Leather', '#1B1210 #5A2A18 #A65A26 #C8A882 #2F4038', ['Luxurious', 'Nostalgic', 'Sophisticated'], ['Heritage', 'Masculine', 'Craft'], ['Leather goods', 'Whisky label', 'Menswear'], 'Saddle leather and aged oak against a bottle-green wall.'],
    ['Peacock Parlor', '#06262D #0B5563 #1C8A8A #B8863B #F0E3C8', ['Luxurious', 'Dramatic', 'Bold'], ['Jewel tone', 'Maximalist', 'Art Deco'], ['Restaurant', 'Cocktail bar', 'Interior design'], 'Iridescent teal and antique brass for rooms that want to be noticed.'],
  ],
  'Nature & Earth': [
    ['Forest Floor', '#26301F #4D5B34 #7C6A42 #A89A6B #DCD3B6', ['Natural', 'Calm', 'Mysterious'], ['Earthy', 'Woodland', 'Organic'], ['Outdoor brand', 'National park', 'Sustainable brand'], 'Leaf litter, bark and lichen in filtered light.'],
    ['Desert Dunes', '#7A4A2B #B97A45 #DDA868 #EDCF9F #F9EDD8', ['Natural', 'Serene', 'Cozy'], ['Desert', 'Earthy', 'Sun-baked'], ['Travel brand', 'Yoga studio', 'Interior design'], 'Sand at every hour, from shadowed ridge to midday glare.'],
    ['Ocean Depths', '#04202E #0A4157 #13708A #4FA6B5 #C6E3E1', ['Calm', 'Mysterious', 'Natural'], ['Nautical', 'Aquatic', 'Deep'], ['Marine conservation', 'Travel brand', 'Wellness app'], 'A dive in five steps: surface shimmer to the point where light gives up.'],
    ['Autumn Leaves', '#5A2216 #A63D1E #D9772B #E8B04A #6B6B35', ['Natural', 'Cozy', 'Nostalgic'], ['Autumn', 'Rustic', 'Earthy'], ['Seasonal campaign', 'Food packaging', 'Illustration'], 'Maple red through to gold, with the last of the green hanging on.'],
    ['Botanical Garden', '#1F3D2B #3F7D4E #8DB580 #F0C7B8 #F8F3E6', ['Natural', 'Elegant', 'Serene'], ['Botanical', 'Fresh', 'Greenhouse'], ['Florist', 'Skincare packaging', 'Stationery'], 'Glasshouse greens with a single blush bloom.'],
    ['Moss and Stone', '#3A4233 #69754F #9AA083 #B4B1A7 #E2E0D8', ['Natural', 'Calm', 'Sophisticated'], ['Earthy', 'Muted', 'Organic'], ['Landscape architect', 'Interior design', 'Outdoor brand'], 'Damp moss on gray granite. Quiet enough for large surfaces.'],
    ['Coastal Morning', '#2F5D73 #7FAEBB #BBD5D4 #EAD9BD #FAF6EC', ['Serene', 'Calm', 'Dreamy'], ['Coastal', 'Airy', 'Beach'], ['Beach resort', 'Wellness app', 'Interior design'], 'Sea mist lifting off pale sand before anyone else is up.'],
    ['Mountain Mist', '#2C3A47 #54697A #8C9FAB #BECAD0 #E9EDEE', ['Calm', 'Melancholic', 'Natural'], ['Misty', 'Alpine', 'Muted'], ['Travel brand', 'Outdoor brand', 'Photography'], 'Ridge behind ridge, each one a little fainter than the last.'],
    ['Terracotta Dreams', '#6E2F1F #B4532F #D9825B #EBB797 #F7E7D9', ['Natural', 'Cozy', 'Romantic'], ['Mediterranean', 'Earthy', 'Clay'], ['Ceramics studio', 'Interior design', 'Restaurant'], 'Fired clay and sun-warmed plaster.'],
    ['Alpine Meadow', '#2B4A7A #5E8F4A #A9C45C #F3D34A #F5F3E4', ['Natural', 'Energetic', 'Playful'], ['Alpine', 'Fresh', 'Springtime'], ['Outdoor brand', 'Dairy packaging', "Children's book"], 'Buttercups and new grass under a very clear sky.'],
    ['Rainforest Canopy', '#0B2A1C #12553A #2F8F4E #A4C639 #F2A93B', ['Natural', 'Vibrant', 'Energetic'], ['Tropical', 'Lush', 'Jungle'], ['Conservation campaign', 'Juice packaging', 'Travel brand'], 'Layered greens with one flash of toucan orange.'],
    ['Lichen and Rust', '#3B2A25 #8F4425 #C58B5A #A9B89A #E6E8D6', ['Natural', 'Nostalgic', 'Melancholic'], ['Weathered', 'Industrial', 'Organic'], ['Craft brewery', 'Illustration', 'Interior design'], 'An old gate in a wet field: oxidized iron and gray-green growth.'],
    ['Glacier Melt', '#12394F #2E7D9C #79BBD0 #BFE3E8 #F2FAF9', ['Serene', 'Calm', 'Natural'], ['Arctic', 'Fresh', 'Icy'], ['Water brand', 'Healthcare', 'Skiwear'], 'Cold, clean blues with a hint of green trapped in the ice.'],
    ['Prairie Wheat', '#54452B #94793E #CDAA55 #E7D397 #A9BCC4', ['Natural', 'Nostalgic', 'Calm'], ['Rural', 'Harvest', 'Earthy'], ['Bakery', 'Farm brand', 'Food packaging'], 'A field ready for harvest and the thin blue sky over it.'],
    ['Wild Orchid', '#2D1F33 #6E3A6B #B66CA0 #7B8F5A #ECE3DC', ['Natural', 'Mysterious', 'Romantic'], ['Botanical', 'Exotic', 'Floral'], ['Florist', 'Cosmetics', 'Book cover'], 'Orchid purples grounded by the green of their own stems.'],
    ['Volcanic Shore', '#15171A #3A3F45 #7B7F80 #C0492B #E6DDD0', ['Dramatic', 'Natural', 'Bold'], ['Volcanic', 'Raw', 'Icelandic'], ['Travel brand', 'Outdoor brand', 'Photography'], 'Black sand and basalt with one seam of live lava.'],
  ],
  'Pastel & Soft': [
    ['Cotton Candy', '#F7A8C9 #FBC8DC #D5C6F0 #A9D8F0 #FFF3F7', ['Playful', 'Dreamy', 'Romantic'], ['Pastel', 'Sweet', 'Kawaii'], ['Confectionery packaging', "Children's book", 'Social media'], 'Spun-sugar pink and blue, sweet on purpose.'],
    ['Lavender Fields', '#5E548E #9F86C0 #C7B5DD #E3DAEE #C8D3A8', ['Calm', 'Dreamy', 'Romantic'], ['Floral', 'Pastel', 'Provence'], ['Skincare packaging', 'Spa', 'Wedding'], 'Rows of lavender with the pale green of their stems between.'],
    ['Peach Sorbet', '#F08A6C #F7AE8E #FBCDB0 #FDE5D2 #FFF8F0', ['Playful', 'Cozy', 'Romantic'], ['Pastel', 'Fresh', 'Summery'], ['Dessert shop', 'Cosmetics', 'Social media'], 'Ripe peach fading to cream. Friendly without being loud.'],
    ['Soft Sakura', '#8A5A66 #DB9AAA #F1C3CC #FAE3E6 #DDE3D0', ['Romantic', 'Dreamy', 'Serene'], ['Japanese', 'Floral', 'Pastel'], ['Wedding', 'Stationery', 'Tea packaging'], 'Cherry blossom against bark, at the moment petals start to fall.'],
    ['Baby Blue', '#6F9CC4 #9DC3E2 #C4DEF1 #E5F1F9 #FDF7E8', ['Calm', 'Serene', 'Dreamy'], ['Pastel', 'Gentle', 'Airy'], ['Baby products', 'Healthcare', 'Stationery'], 'Gentle sky blues and a little warm milk.'],
    ['Pastel Sunrise', '#F6A6A1 #FBC99D #FCE7A8 #CFE3C8 #B9CFE8', ['Dreamy', 'Playful', 'Serene'], ['Pastel', 'Rainbow', 'Hazy'], ['Nursery decor', 'Mobile app', 'Illustration'], 'The whole sky at once, from coral horizon to cool blue overhead.'],
    ['Powder Room', '#9C6B74 #D8A7A7 #EBCFC8 #F5E6DF #B7C4BB', ['Romantic', 'Elegant', 'Nostalgic'], ['Vintage', 'Feminine', 'Powdery'], ['Cosmetics', 'Boutique', 'Interior design'], 'Compact-mirror pinks with a cool sage tile.'],
    ['Mint Macaron', '#4F8A78 #9BD0BC #CDEBDD #F8D9DC #FFFBF2', ['Playful', 'Dreamy', 'Elegant'], ['Pastel', 'Parisian', 'Sweet'], ['Patisserie', 'Dessert shop', 'Stationery'], 'Pistachio shell, rose filling, paper box.'],
    ['Lilac Haze', '#7B6D9B #B3A3D1 #D9CCE8 #F0E4F0 #F9EFD9', ['Dreamy', 'Melancholic', 'Romantic'], ['Pastel', 'Hazy', 'Ethereal'], ['Music cover', 'Cosmetics', 'Social media'], 'Dusk in late spring, slightly out of focus.'],
    ['Lemon Chiffon', '#C9A93A #F2DB6E #FAEDA9 #FDF8DD #BFD8D2', ['Playful', 'Calm', 'Serene'], ['Pastel', 'Fresh', 'Citrus'], ['Bakery', 'Nursery decor', 'Food packaging'], 'Light lemon with a cool aqua to keep it from turning sugary.'],
    ['Sea Glass', '#5A8C8A #94C1B8 #C3DDD0 #E6EFE2 #E9CDBB', ['Serene', 'Calm', 'Nostalgic'], ['Coastal', 'Soft', 'Weathered'], ['Spa', 'Jewelry brand', 'Interior design'], 'Bottle greens tumbled smooth, found next to one pink shell.'],
    ['Ballet Slipper', '#4B4248 #C48B93 #E8BDBB #F6DEDA #FCF5F2', ['Romantic', 'Elegant', 'Dreamy'], ['Feminine', 'Graceful', 'Soft'], ['Fashion brand', 'Dance studio', 'Wedding'], 'Satin pinks with a charcoal wrap for definition.'],
  ],
  'Dark & Moody': [
    ['Dark Academia', '#1E1812 #3F2D1F #6B4A2D #59604A #CDB892', ['Nostalgic', 'Mysterious', 'Sophisticated'], ['Dark academia', 'Literary', 'Scholarly'], ['Book cover', 'Library', 'Stationery'], 'Walnut shelves, green lamp glass and foxed pages.'],
    ['Gothic Romance', '#120C10 #3B0D1B #7A1630 #5F4B5C #D3BFC0', ['Romantic', 'Dramatic', 'Mysterious'], ['Gothic', 'Victorian', 'Moody'], ['Book cover', 'Music cover', 'Fashion brand'], 'Dark colors with a deep red heart. Velvet, lace and candle smoke.'],
    ['Midnight City', '#0A0E1A #1C2740 #3F5378 #F2A541 #E8E4DA', ['Mysterious', 'Sophisticated', 'Dramatic'], ['Urban', 'Nocturnal', 'Cinematic'], ['Film poster', 'Dashboard', 'Music cover'], 'Rooftop blues and a few windows still lit.'],
    ['Dark Forest', '#0C140F #1B2C20 #33503A #5F7757 #A9AE8C', ['Mysterious', 'Natural', 'Melancholic'], ['Woodland', 'Moody', 'Folklore'], ['Game art', 'Book cover', 'Outdoor brand'], 'Pines so dense that the green barely registers.'],
    ['Vintage Noir', '#111111 #2E2B2A #6A6460 #A6302B #D9D0C1', ['Dramatic', 'Nostalgic', 'Mysterious'], ['Film noir', 'Cinematic', 'Vintage'], ['Film poster', 'Book cover', 'Cocktail bar'], 'Silver-screen grays and a little red lipstick.'],
    ['Cyberpunk Night', '#0B0618 #2A0F4A #F0147A #12D6E8 #F7E733', ['Futuristic', 'Energetic', 'Dramatic'], ['Cyberpunk', 'Neon', 'Dystopian'], ['Game interface', 'Music cover', 'Streetwear'], 'Wet pavement under magenta and cyan signage.'],
    ['Obsidian', '#08090B #16181D #2A2D35 #4C515C #9DA3AE', ['Minimal', 'Mysterious', 'Sophisticated'], ['Dark mode', 'Sleek', 'Volcanic glass'], ['Dark mode interface', 'Automotive', 'Dashboard'], 'Layered near-blacks with a cool edge. A ready-made dark mode.'],
    ['Deep Ocean', '#020B1C #051F3F #0A3A6B #1E6FA8 #66D0D8', ['Mysterious', 'Calm', 'Dramatic'], ['Aquatic', 'Abyssal', 'Bioluminescent'], ['Dashboard', 'Documentary', 'Game interface'], 'Pressure-dark blue with a glow of something alive in it.'],
    ['Raven Feather', '#0E0D14 #23243A #3A3560 #2F6A73 #B8BBC9', ['Mysterious', 'Elegant', 'Melancholic'], ['Gothic', 'Iridescent', 'Moody'], ['Book cover', 'Fashion brand', 'Music cover'], 'Black, until the light shifts and it turns violet and teal.'],
    ['Smoke and Ember', '#151211 #35302E #6C625D #D2491B #F4B266', ['Dramatic', 'Cozy', 'Bold'], ['Smoky', 'Industrial', 'Rugged'], ['Barbecue restaurant', 'Film poster', 'Spirits label'], 'Ash on top, heat underneath.'],
    ['Plum Velvet', '#190F1E #3A1D44 #64356E #9A6A9C #DCC7D8', ['Luxurious', 'Mysterious', 'Romantic'], ['Velvet', 'Theatrical', 'Moody'], ['Theater', 'Cosmetics', 'Music cover'], 'Stage curtains just before the house lights drop.'],
    ['Storm Warning', '#1A2126 #3C4A52 #6F7F86 #B4BDBE #D8B23C', ['Melancholic', 'Dramatic', 'Bold'], ['Stormy', 'Maritime', 'Moody'], ['Editorial', 'Workwear', 'Film poster'], 'Heavy slate skies and a raincoat you can see from the pier.'],
  ],
  'Retro & Vintage': [
    ['70s Retro', '#5B3216 #C2571A #E89B2C #F3DCA2 #6F7F3A', ['Nostalgic', 'Cozy', 'Playful'], ['Retro', '1970s', 'Groovy'], ['Poster', 'Record cover', 'Cafe'], 'Shag-carpet orange, avocado appliances, wood panelling.'],
    ['80s Synthwave', '#1A0B3B #5B1A8B #E6228C #FF8A3D #2DD9E6', ['Energetic', 'Nostalgic', 'Futuristic'], ['Retro', '1980s', 'Synthwave'], ['Music cover', 'Game art', 'Event poster'], 'A chrome sunset over a wireframe horizon.'],
    ['Vintage Posters', '#1F3A4D #C8402F #E3A53A #7FA69A #F2E4C4', ['Nostalgic', 'Bold', 'Energetic'], ['Vintage', 'Travel poster', 'Lithograph'], ['Poster', 'Travel brand', 'Illustration'], 'Flat lithograph inks from the golden age of railway travel.'],
    ['Retro Diner', '#B8202A #F26B5E #8FD0C8 #F8F1E1 #2A2A2C', ['Playful', 'Nostalgic', 'Energetic'], ['Retro', '1950s', 'Americana'], ['Restaurant', 'Food packaging', 'Signage'], 'Cherry vinyl booths, mint tiles and a checkered floor.'],
    ['Old Film', '#2B2521 #6B5B4C #A3907A #CDBFA6 #EDE4D0', ['Nostalgic', 'Melancholic', 'Elegant'], ['Sepia', 'Vintage', 'Cinematic'], ['Photography', 'Documentary', 'Wedding'], 'Sepia the way it really looks: brown-gray, slightly green, never orange.'],
    ['Analog Memories', '#3F4E5A #7D8F85 #D9A25F #E27D60 #F1DFC3', ['Nostalgic', 'Cozy', 'Dreamy'], ['Film photography', 'Faded', 'Vintage'], ['Photography', 'Music cover', 'Lifestyle blog'], 'Expired film stock: lifted blacks, orange drift, soft teal shadows.'],
    ['Vintage Newspaper', '#1F2428 #3A5570 #8E8F89 #C6C1AE #ECE7D2', ['Nostalgic', 'Professional', 'Sophisticated'], ['Vintage', 'Editorial', 'Letterpress'], ['Newsletter', 'Editorial', 'Coffee packaging'], 'Newsprint and a faded blue spot ink, after years in an attic.'],
    ['Mid-Century Modern', '#23404A #D2691E #E3B23C #8BA888 #EFE6D5', ['Nostalgic', 'Sophisticated', 'Playful'], ['Mid-century', '1960s', 'Atomic'], ['Furniture brand', 'Interior design', 'Illustration'], 'Teak, mustard upholstery and a teal feature wall.'],
    ['Arcade Cabinet', '#101024 #2B3FBF #E8312F #FFC400 #35B44A', ['Playful', 'Nostalgic', 'Energetic'], ['Retro', '8-bit', 'Gaming'], ['Game interface', 'Streetwear', 'Event poster'], 'Primary pixels glowing in a dark room that smells of carpet.'],
    ['Polaroid Summer', '#4E7C8C #9CC3BF #F4D9A0 #EE9C77 #FAF4E6', ['Nostalgic', 'Dreamy', 'Playful'], ['Retro', 'Faded', 'Beach'], ['Lifestyle blog', 'Travel brand', 'Social media'], 'Washed-out pool blue and sunburnt shoulders.'],
    ['Cassette Tape', '#2D2A32 #7C4D8B #E0607E #F0A35E #E9DFCF', ['Nostalgic', 'Playful', 'Bold'], ['Retro', '1980s', 'Mixtape'], ['Music cover', 'Podcast', 'Merchandise'], 'The stripes on a blank tape, with a handwritten label.'],
    ['Art Nouveau', '#3C3A2A #7E6B2F #B58F4C #6E9183 #EBDDBD', ['Elegant', 'Nostalgic', 'Romantic'], ['Art Nouveau', 'Ornamental', 'Vintage'], ['Poster', 'Spirits label', 'Book cover'], 'Gilded olive and verdigris, all curves and lilies.'],
  ],
  'Modern & Tech': [
    ['Digital Future', '#070B1A #14246B #3D5AFE #00D1C7 #EAF0FF', ['Futuristic', 'Professional', 'Energetic'], ['Tech', 'Digital', 'Sleek'], ['Startup', 'SaaS product', 'Conference'], 'Deep indigo space, electric blue, and teal where the data lives.'],
    ['Electric Blue', '#001B44 #0047FF #3E8BFF #A8CBFF #F3F7FF', ['Energetic', 'Bold', 'Futuristic'], ['Tech', 'Digital', 'Electric'], ['Startup', 'Mobile app', 'Sports brand'], 'One blue at full voltage, with lighter steps to support it.'],
    ['Neon Interface', '#0E0F12 #1F2228 #B6FF2E #00E5A0 #F2F5F0', ['Futuristic', 'Energetic', 'Bold'], ['Neon', 'Dark mode', 'Tech'], ['Dark mode interface', 'Fitness app', 'Trading app'], 'Acid lime on graphite. Use the neon for the one thing that matters.'],
    ['Modern SaaS', '#1C2333 #3366E0 #17B890 #FFB648 #F5F7FA', ['Professional', 'Minimal', 'Energetic'], ['Tech', 'Clean', 'Product'], ['SaaS product', 'Dashboard', 'Startup'], 'A working interface set: action blue, success green, warning amber.'],
    ['Cybernetic', '#0D1214 #22343A #4E6E73 #FF4F2E #D6E4E3', ['Futuristic', 'Dramatic', 'Mysterious'], ['Industrial', 'Sci-fi', 'Tech'], ['Game interface', 'Robotics', 'Automotive'], 'Brushed machine grays with a single warning light.'],
    ['Tech Minimal', '#18191B #5B5F66 #A7ACB3 #E3E5E8 #FF5C35', ['Minimal', 'Futuristic', 'Professional'], ['Tech', 'Clean', 'Industrial design'], ['Hardware brand', 'Product page', 'Documentation'], 'Anodised aluminum and one orange button.'],
    ['Digital Lavender', '#2B2640 #6F5FD0 #A99BF0 #D8D2FA #F7F5FF', ['Futuristic', 'Dreamy', 'Calm'], ['Digital', 'Gen Z', 'Soft tech'], ['Wellness app', 'Mobile app', 'Startup'], 'Screen-native lavender that stays calm at any brightness.'],
    ['Terminal Green', '#07100A #0F2A18 #1E7A3C #4AF07A #D3F5DC', ['Futuristic', 'Nostalgic', 'Mysterious'], ['Hacker', 'Terminal', 'Tech'], ['Developer tool', 'Game interface', 'Security product'], 'Phosphor glow on old glass.'],
    ['Solar Punk', '#17433B #2E9C6A #BFE05A #FFC93C #F4F7E4', ['Futuristic', 'Natural', 'Energetic'], ['Solarpunk', 'Sustainable', 'Optimistic'], ['Climate startup', 'Sustainable brand', 'Conference'], 'A hopeful future with leaves on the rooftops and sun in the grid.'],
    ['Infrared', '#12060F #4A0D3C #C2185B #FF6D3A #FFD58A', ['Futuristic', 'Dramatic', 'Energetic'], ['Thermal', 'Data', 'Sci-fi'], ['Data visualization', 'Music cover', 'Conference'], 'A heat map from cold to hottest. Works as a sequential scale too.'],
    ['Quantum Ice', '#1F2A37 #4C6A85 #8FD3E8 #D5F1F5 #F0E9FF', ['Futuristic', 'Serene', 'Minimal'], ['Tech', 'Icy', 'Clean'], ['Research lab', 'AI product', 'Healthcare'], 'Cryogenic blues with the faintest violet refraction.'],
  ],
  'Warm & Cozy': [
    ['Autumn Coffee', '#2C1B12 #5E3A24 #96633C #C99B6A #EFE0CB', ['Cozy', 'Nostalgic', 'Natural'], ['Autumn', 'Rustic', 'Cafe'], ['Coffee shop', 'Cafe', 'Packaging'], 'From espresso to flat white, on a wooden counter.'],
    ['Cinnamon Latte', '#5B2A1C #B0623A #DDA878 #F7E6D2 #8C9EA3', ['Cozy', 'Calm', 'Playful'], ['Spiced', 'Cafe', 'Warm'], ['Coffee shop', 'Bakery', 'Lifestyle blog'], 'Steamed milk with a generous dusting on top, served in a blue-gray mug.'],
    ['Warm Sunset', '#5C2A3E #B3434A #E8744F #F6A95B #FCE0A6', ['Cozy', 'Romantic', 'Energetic'], ['Sunset', 'Glowing', 'Summery'], ['Travel brand', 'Event poster', 'Mobile app'], 'The ten good minutes before the sun goes under.'],
    ['Rustic Kitchen', '#4A3628 #8C3B2A #C98B4B #8A9270 #F0E4CE', ['Cozy', 'Nostalgic', 'Natural'], ['Rustic', 'Farmhouse', 'Homemade'], ['Restaurant', 'Food packaging', 'Cookbook'], 'Copper pans, dried herbs, and a pot of something red.'],
    ['Fireside', '#1F1412 #5B1F16 #B23A1A #E98A2D #F8D28B', ['Cozy', 'Dramatic', 'Romantic'], ['Glowing', 'Winter', 'Cabin'], ['Candle brand', 'Seasonal campaign', 'Spirits label'], 'Firelight in a dark room, from the coals outward.'],
    ['Honey and Cream', '#8A5A12 #D1931F #EDBE55 #F8E3AE #FFF9EA', ['Cozy', 'Playful', 'Calm'], ['Golden', 'Sweet', 'Homemade'], ['Food packaging', 'Bakery', 'Skincare packaging'], 'Golden honey over thick cream.'],
    ['Earthy Interior', '#52483D #8A6A54 #B99A80 #9AA38B #ECE3D6', ['Cozy', 'Natural', 'Calm'], ['Earthy', 'Japandi', 'Muted'], ['Interior design', 'Furniture brand', 'Real estate'], 'Limewash, linen and an olive tree in the corner.'],
    ['Knitted Wool', '#3B3F4E #8B4A4F #C98F7E #D9C8B4 #F3ECE1', ['Cozy', 'Nostalgic', 'Romantic'], ['Handmade', 'Winter', 'Hygge'], ['Knitwear', 'Lifestyle blog', 'Stationery'], 'A drawer of good sweaters: navy, heather red, undyed.'],
    ['Spice Market', '#6A1F1B #B5411C #DB8A1E #7A6A1F #F1D9A7', ['Energetic', 'Cozy', 'Bold'], ['Moroccan', 'Spiced', 'Global'], ['Restaurant', 'Food packaging', 'Travel brand'], 'Paprika, turmeric and cumin, heaped in the open.'],
    ['Maple Porch', '#3A2A2A #7D4B3A #BF7B4F #D9B98E #7F98A0', ['Cozy', 'Calm', 'Nostalgic'], ['Autumn', 'Cabin', 'Americana'], ['Furniture brand', 'Podcast', 'Seasonal campaign'], 'Worn timber steps and a cool October sky.'],
    ['Mulled Cider', '#431722 #7F2A2E #BC5B34 #E1A15A #F5E3C7', ['Cozy', 'Romantic', 'Nostalgic'], ['Winter', 'Festive', 'Spiced'], ['Seasonal campaign', 'Cafe', 'Event invitation'], 'Orchard fruit, clove and a long evening.'],
  ],
  'Vibrant & Playful': [
    ['Tropical Punch', '#E6315B #FF7A45 #FFC53D #16B39A #0B6E8A', ['Vibrant', 'Energetic', 'Playful'], ['Tropical', 'Summery', 'Fruity'], ['Juice packaging', 'Beach resort', 'Event poster'], 'Hibiscus, papaya and lagoon in a tall glass.'],
    ['Festival', '#3B1C8C #E5258C #FF7B1C #FFD426 #1FB8A6', ['Vibrant', 'Energetic', 'Bold'], ['Festival', 'Colorful', 'Party'], ['Event poster', 'Music festival', 'Merchandise'], 'Flags, powder paint and a main stage at dusk.'],
    ['Pop Art', '#E4002B #FFD500 #0057B8 #111111 #FFFFFF', ['Bold', 'Playful', 'Vibrant'], ['Pop art', 'Comic', 'Graphic'], ['Poster', 'Streetwear', 'Merchandise'], 'Comic-press primaries with a hard black outline.'],
    ['Electric Summer', '#FF3D68 #FF9F1C #F9F871 #2EC4B6 #2B59C3', ['Energetic', 'Vibrant', 'Playful'], ['Summery', 'Colorful', 'Sporty'], ['Sports brand', 'Social media', 'Swimwear'], 'Beach towels, all of them, side by side.'],
    ['Candy Shop', '#D81E5B #F76C9B #FFC2D9 #7FDBDA #FFF1B8', ['Playful', 'Vibrant', 'Dreamy'], ['Sweet', 'Kawaii', 'Colorful'], ['Confectionery packaging', 'Toy brand', 'Social media'], 'Gumballs behind glass, at exactly child height.'],
    ['Neon Playground', '#1B1B3A #FF2E93 #FF8E00 #C6FF00 #00C2FF', ['Vibrant', 'Energetic', 'Futuristic'], ['Neon', 'Y2K', 'Rave'], ['Nightclub', 'Streetwear', 'Game art'], 'Every highlighter in the pack, on a midnight backdrop.'],
    ['Color Explosion', '#7B2CBF #F72585 #FF6B00 #FFD60A #06D67B', ['Vibrant', 'Bold', 'Energetic'], ['Maximalist', 'Colorful', 'Dopamine'], ['Creative agency', 'Event poster', 'Toy brand'], 'Five colors all trying to win. Give one the floor at a time.'],
    ['Fruit Stand', '#A4161A #F0592A #F9C22E #7CB518 #FBF3DC', ['Playful', 'Vibrant', 'Natural'], ['Fruity', 'Market', 'Fresh'], ['Food packaging', 'Juice packaging', "Children's book"], 'Cherries, oranges, lemons, limes and the paper they come in.'],
    ['Building Blocks', '#D7352B #F3B61F #2F6DB5 #3C9D5B #F6F1E6', ['Playful', 'Bold', 'Energetic'], ['Primary colors', 'Childlike', 'Geometric'], ['Toy brand', 'Education', "Children's book"], 'Painted wooden primaries, slightly softened by use.'],
    ['Bubblegum Pop', '#FF4FA3 #FF9ACB #8C52FF #5CE1E6 #FFF7FB', ['Playful', 'Vibrant', 'Energetic'], ['Y2K', 'Pop', 'Kawaii'], ['Music cover', 'Cosmetics', 'Social media'], 'Glossy pink with a violet crush.'],
    ['Lemonade Stand', '#F25F4C #FFB3A7 #FFE156 #B8E0D2 #2F4858', ['Playful', 'Energetic', 'Nostalgic'], ['Summery', 'Citrus', 'Fresh'], ['Juice packaging', 'Cafe', 'Illustration'], 'Pink lemonade, a hand-painted sign and plenty of ice.'],
    ['Parrot Party', '#007F4E #72B01D #F8D210 #F0372E #1447A6', ['Vibrant', 'Bold', 'Playful'], ['Tropical', 'Colorful', 'Maximalist'], ['Toy brand', 'Travel brand', 'Illustration'], 'Macaw feathers: loud, glossy and completely natural.'],
  ],
  'Professional & Corporate': [
    ['Corporate Blue', '#0F2A47 #1F5A94 #6B9BC7 #D3DFEA #F7F9FB', ['Professional', 'Calm', 'Minimal'], ['Corporate', 'Trustworthy', 'Classic'], ['Corporate website', 'Presentation', 'Insurance'], 'The dependable blue ramp, tuned so every step has a use.'],
    ['Fintech Modern', '#0B1F1A #0F7B5F #37D39B #D5F3E6 #F8FAF7', ['Professional', 'Futuristic', 'Energetic'], ['Fintech', 'Clean', 'Tech'], ['Banking app', 'Startup', 'Dashboard'], 'Money green, modernized with a bright mint for positive numbers.'],
    ['Creative Agency', '#1A1A1A #FF4B3E #FFC9BD #3A4FF0 #F4F1EC', ['Bold', 'Energetic', 'Professional'], ['Contemporary', 'Graphic', 'Editorial'], ['Creative agency', 'Portfolio website', 'Presentation'], 'Confident coral and ultramarine on warm off-white.'],
    ['Healthcare Calm', '#1D4E5F #3D8E9B #9FD0CF #E0F0EE #F7D9C4', ['Calm', 'Professional', 'Serene'], ['Clinical', 'Gentle', 'Trustworthy'], ['Healthcare', 'Wellness app', 'Pharmacy'], 'Reassuring teal, with a skin-warm peach so it never feels sterile.'],
    ['Consulting Premium', '#1B1F2A #3C4660 #8A6F4E #CFC6B8 #F5F3EE', ['Professional', 'Sophisticated', 'Elegant'], ['Corporate', 'Premium', 'Refined'], ['Consulting firm', 'Presentation', 'Law firm'], 'Ink navy and bronze on heavy paper stock.'],
    ['Modern Finance', '#14213D #2D5D7C #F0A202 #C9D1D9 #FFFFFF', ['Professional', 'Bold', 'Minimal'], ['Corporate', 'Clean', 'Fintech'], ['Banking app', 'Annual report', 'Data visualization'], 'Navy structure with an amber that pulls the eye to the key figure.'],
    ['Editorial Business', '#1F1D1B #7A1F2B #B08D6A #E8D9C7 #FBF5EC', ['Professional', 'Sophisticated', 'Elegant'], ['Editorial', 'Journalistic', 'Classic'], ['Newsletter', 'Annual report', 'Editorial'], 'Salmon-paper warmth and a serious oxblood for headlines.'],
    ['Legal Pad', '#1E2B3A #3F6B52 #B8C9A9 #F2E6A0 #FBF9EC', ['Professional', 'Nostalgic', 'Calm'], ['Stationery', 'Classic', 'Practical'], ['Productivity app', 'Law firm', 'Education'], 'Yellow ruled paper, green desk lamp, blue-black ink.'],
    ['Civic Trust', '#14324A #A33A3A #5F7C8F #C8D2D6 #F3F1EA', ['Professional', 'Bold', 'Calm'], ['Institutional', 'Trustworthy', 'Public'], ['Government', 'Nonprofit', 'Education'], 'Institutional navy and brick, without the flag-waving.'],
    ['Human Resources', '#37355A #7A6FB0 #F2937B #FAD7C4 #F8F6F4', ['Professional', 'Playful', 'Calm'], ['Friendly', 'Contemporary', 'Approachable'], ['HR software', 'Education', 'Nonprofit'], 'Approachable violet and apricot for products about people.'],
    ['Green Energy', '#12372A #436850 #ADBC9F #FBFADA #E58F2A', ['Professional', 'Natural', 'Energetic'], ['Sustainable', 'Clean', 'Corporate'], ['Energy company', 'Climate startup', 'Annual report'], 'Pine and sage for credibility, with a spark of solar orange.'],
    ['Logistics', '#20262B #F2C811 #5C6870 #AEB8BD #F4F5F5', ['Professional', 'Bold', 'Energetic'], ['Industrial', 'Practical', 'High visibility'], ['Logistics', 'Construction', 'Workwear'], 'Safety yellow, asphalt and steel. Readable from across a yard.'],
  ],
  'Art & Place': [
    ['Aegean Village', '#0B4F9E #3F8FD2 #A7D3EE #F6F3EA #E27A53', ['Serene', 'Bold', 'Energetic'], ['Mediterranean', 'Greek', 'Coastal'], ['Travel brand', 'Beach resort', 'Restaurant'], 'Painted domes, whitewash and one clay pot.'],
    ['Kyoto Dusk', '#2A2438 #5C4A72 #B5657A #E9A178 #F5E1C8', ['Serene', 'Romantic', 'Mysterious'], ['Japanese', 'Twilight', 'Lantern-lit'], ['Illustration', 'Travel brand', 'Tea packaging'], 'Lanterns coming on along the river as the sky turns plum.'],
    ['Marrakech Riad', '#123E5C #1C7C7D #C4512D #E9A93C #F4E3CB', ['Bold', 'Vibrant', 'Sophisticated'], ['Moroccan', 'Tilework', 'Global'], ['Boutique hotel', 'Interior design', 'Restaurant'], 'Zellige tile blues inside terracotta walls.'],
    ['Havana Facade', '#1E6F78 #F2A7A0 #F6D06F #D9573F #F7EFDF', ['Nostalgic', 'Vibrant', 'Playful'], ['Caribbean', 'Retro', 'Sun-faded'], ['Travel brand', 'Spirits label', 'Illustration'], 'Peeling pastel stucco and a well-kept old car.'],
    ['Jaipur Pink', '#7A1F4B #D4497A #F19A8E #F3B94D #2E7F7B', ['Vibrant', 'Romantic', 'Energetic'], ['Indian', 'Textile', 'Festive'], ['Wedding', 'Textile brand', 'Event invitation'], 'Block-printed cotton hung out against pink sandstone.'],
    ['Bauhaus', '#1D1D1B #BE1E2D #E9B000 #21409A #ECE5D8', ['Bold', 'Playful', 'Sophisticated'], ['Bauhaus', 'Geometric', 'Modernist'], ['Poster', 'Exhibition design', 'Furniture brand'], 'Workshop red, yellow and blue, toned down by the paper they sit on.'],
    ['Water Lilies', '#3E4C7C #6F8FB3 #7FA58A #C9B3CF #EFE6DA', ['Dreamy', 'Serene', 'Calm'], ['Impressionist', 'Painterly', 'Floral'], ['Museum', 'Stationery', 'Spa'], 'Pond reflections where the sky and the leaves stop being separate.'],
    ['Desert Modern', '#3E3B5B #C56B6B #E8A087 #F3D9B8 #7C9A92', ['Serene', 'Sophisticated', 'Dreamy'], ['Southwestern', 'Desert', 'Mid-century'], ['Boutique hotel', 'Interior design', 'Real estate'], 'Low houses, pink hills and agave at twilight.'],
    ['Lisbon Tiles', '#1B3F8B #5F8FCB #F4C95D #E6ECF2 #B5562F', ['Nostalgic', 'Energetic', 'Elegant'], ['Mediterranean', 'Tilework', 'Ceramic'], ['Travel brand', 'Tableware brand', 'Food packaging'], 'Azulejo blue, tram yellow, roof-tile rust.'],
    ['Delft Blue', '#142C5F #3658A7 #8DA9D9 #DCE5F2 #F8F6F0', ['Elegant', 'Nostalgic', 'Calm'], ['Dutch', 'Ceramic', 'Heritage'], ['Tableware brand', 'Stationery', 'Gift packaging'], 'Brushwork cobalt at four dilutions on tin glaze.'],
    ['Nordic Winter', '#1C2B33 #7D2E2E #6E8791 #C5D0D1 #F5F4F0', ['Cozy', 'Melancholic', 'Serene'], ['Nordic', 'Winter', 'Folk'], ['Knitwear', 'Seasonal campaign', 'Book cover'], 'A red barn in the snow with three hours of daylight left.'],
    ['Oaxaca Market', '#5B1A59 #D72672 #F58A1F #1C9A8E #F7E6C4', ['Vibrant', 'Playful', 'Bold'], ['Mexican', 'Folk', 'Festive'], ['Restaurant', 'Textile brand', 'Event poster'], 'Papel picado overhead and marigolds by the armful.'],
    ['Rainy London', '#22282C #47525A #7B868C #A9372F #D5D3CB', ['Melancholic', 'Sophisticated', 'Nostalgic'], ['British', 'Urban', 'Overcast'], ['Menswear', 'Book cover', 'Photography'], 'Wet slate, Portland stone, and a bus going past.'],
    ['Aurora', '#0B132B #1C4E5E #2FB58B #A3F0B5 #8A6FD1', ['Dreamy', 'Mysterious', 'Serene'], ['Nordic', 'Celestial', 'Glowing'], ['Travel brand', 'Music cover', 'Wellness app'], 'Green curtains over black water, with violet at the hem.'],
  ],
};

export const PALETTES: Palette[] = CATEGORIES.flatMap((category) =>
  collection[category].map(([name, hexes, moods, aesthetics, useCases, description]) => {
    const colors = hexes.split(' ');
    return {
      id: slugify(name), name, colors, description, category, moods, aesthetics, useCases,
      colorFamilies: paletteFamilies(colors),
    };
  }),
);

export const PALETTE_BY_ID = new Map(PALETTES.map((p) => [p.id, p]));

/** Shown on the homepage, and first when browsing by "Featured". */
export const FEATURED_IDS = [
  'aegean-village', 'dark-academia', 'terracotta-dreams', 'bauhaus', 'emerald-elegance', 'coastal-morning',
  'kyoto-dusk', 'creative-agency', 'soft-sakura', 'mid-century-modern', 'neon-interface', 'rice-paper',
];

export const categoryId = (c: string) => slugify(c);
