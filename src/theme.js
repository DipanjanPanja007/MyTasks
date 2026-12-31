import { useColorScheme } from 'react-native';

const light = { bg: '#F5F7F7', card: '#FFFFFF', text: '#14201F', muted: '#5B6968', line: '#D5DEDD', accent: '#0F766E', onAccent: '#FFFFFF', p: ['#C62828', '#A45A00', '#1D5FBF'] };
const dark = { bg: '#101615', card: '#1A2221', text: '#EAF1F0', muted: '#9DAEAC', line: '#2E3A39', accent: '#2DD4BF', onAccent: '#05302B', p: ['#FF8A80', '#FFB74D', '#82B1FF'] };

export const PRIORITY = ['High', 'Medium', 'Low'];
export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);
export const prettyTime = (time) => {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
