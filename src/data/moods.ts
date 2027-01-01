export const MOODS = [
  'Calm', 'Energetic', 'Romantic', 'Mysterious', 'Luxurious', 'Playful', 'Nostalgic',
  'Minimal', 'Professional', 'Futuristic', 'Natural', 'Dramatic', 'Cozy', 'Elegant',
  'Vibrant', 'Melancholic', 'Dreamy', 'Bold', 'Serene', 'Sophisticated',
] as const;
export type Mood = (typeof MOODS)[number];

/** Four colors per mood, from the outer square to the inner one. */
export const MOOD_INFO: Record<Mood, { note: string; colors: [string, string, string, string] }> = {
  Calm: { note: 'Low contrast, cool and unhurried', colors: ['#A9C0BE', '#C0D2CE', '#D7E2DD', '#EEF2EC'] },
  Energetic: { note: 'Hot hues that push forward', colors: ['#FF5A1F', '#FF8A00', '#FFC21A', '#FFF04D'] },
  Romantic: { note: 'Roses, blush and soft wine', colors: ['#8E3B4F', '#BF6B7B', '#E0A3A8', '#F6D9D5'] },
  Mysterious: { note: 'Deep tones that hold something back', colors: ['#14121F', '#27223D', '#413A63', '#7C6A9C'] },
  Luxurious: { note: 'Dark grounds with a glint of metal', colors: ['#121212', '#2C2118', '#7A5C2E', '#CDA557'] },
  Playful: { note: 'Bright, unlikely neighbors', colors: ['#FFCB2E', '#FF6F91', '#38B6C9', '#FFF4D6'] },
  Nostalgic: { note: 'Sun-faded and a little dusty', colors: ['#B5623B', '#D99A4E', '#E8CB94', '#7C9A8E'] },
  Minimal: { note: 'Almost nothing, placed with care', colors: ['#E9E9E6', '#F2F2F0', '#FAFAF9', '#1E1E1E'] },
  Professional: { note: 'Steady blues and clear neutrals', colors: ['#1D3550', '#35597D', '#8AA6C0', '#E9EEF3'] },
  Futuristic: { note: 'Screen light against the dark', colors: ['#0A0F1E', '#14305C', '#1E7FE0', '#4DF3E8'] },
  Natural: { note: 'Leaf, bark, stone and soil', colors: ['#3C4F33', '#6E7F4E', '#A9A577', '#DDD3B4'] },
  Dramatic: { note: 'High contrast, one loud voice', colors: ['#0E0E10', '#5A0F16', '#B5121B', '#F1ECE6'] },
  Cozy: { note: 'Wool, wood and warm lamplight', colors: ['#6B3E2A', '#A5653E', '#D9A36B', '#F3DEC0'] },
  Elegant: { note: 'Restrained, polished, composed', colors: ['#2B2A33', '#6D6470', '#B9A9A6', '#EFE7E0'] },
  Vibrant: { note: 'Full saturation, nothing held back', colors: ['#E5194B', '#FF8C1A', '#00A88F', '#2447E0'] },
  Melancholic: { note: 'Rain-gray blues, late in the day', colors: ['#3E4A59', '#5C6B7A', '#8693A0', '#B9BFC6'] },
  Dreamy: { note: 'Hazy pastels that drift together', colors: ['#B9B4E4', '#DDBFE4', '#F6CFD9', '#FCEBDD'] },
  Bold: { note: 'Simple shapes, maximum presence', colors: ['#F5C400', '#E3241B', '#1A1A1A', '#FFFFFF'] },
  Serene: { note: 'Still water and early light', colors: ['#5F8FA3', '#8FB6C0', '#C4DAD9', '#F3EFE2'] },
  Sophisticated: { note: 'Complex tones that reward a second look', colors: ['#3B2F3E', '#6A4B54', '#A17F6E', '#D8C6AE'] },
};
