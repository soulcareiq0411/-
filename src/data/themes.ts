import type { SeasonalThemeId } from '../types/store';

export interface SeasonalThemeDefinition {
  id: SeasonalThemeId;
  label: string;
  subtitle: string;
  greeting: string;
  /** CSS background layered inside hero */
  heroBgCss: string;
  /** CSS background layered inside the Heritage / Story dark section */
  storyBgCss: string;
  /** Header background when scrolled */
  headerBg: string;
  /** Footer solid background */
  footerBg: string;
  /** Main catalog & page ivory/tinted paper background */
  pageBg: string;
  /** Trust strip & subtle surface background */
  surfaceBg: string;
  /** Divider & card subtle border color */
  borderColor: string;
  /** Heading / primary ink on light surface */
  inkPrimary: string;
  /** Body / secondary ink on light surface */
  inkMuted: string;
  /** Announcement banner colors */
  bannerBg: string;
  bannerText: string;
  bannerBorder: string;
  /** Accent swatch shown in admin theme selector cards */
  swatchGradient: string;
  /** Subtle badge colors shown in hero */
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  /** Primary decorative & CTA accent */
  accent: string;
  /** Secondary highlight accent */
  accentSoft: string;
  /** Primary button surface */
  buttonBg: string;
  buttonBgHover: string;
  buttonText: string;
  buttonShadow: string;
  /** Secondary outline button on dark hero */
  buttonSecondaryBorder: string;
  buttonSecondaryText: string;
  /** Quick-add & compact pill button style on catalog cards */
  quickBtnBg: string;
  quickBtnText: string;
  quickBtnBorder: string;
  /** Price & active tab accent on light surfaces */
  priceColor: string;
  tabActiveBg: string;
  tabActiveText: string;
  trustIconBg: string;
  trustIconColor: string;
  /** Arched hero frame border */
  heroFrameBorder: string;
  /** Catalog card border hover & frame glow */
  cardBorder: string;
  /** Colors used in interactive button click particle bursts */
  burstColors: string[];
  /** Friendly Arabic micro-label describing the button interaction */
  buttonEffectLabel: string;
}

export const SEASONAL_THEMES: SeasonalThemeDefinition[] = [
  {
    id: 'default',
    label: 'بابونج الكلاسيكي',
    subtitle: 'الهوية الرسمية الأصلية للمتجر',
    greeting: '',
    heroBgCss:
      'radial-gradient(circle at 18% 22%, rgba(221, 215, 152, 0.08) 0%, transparent 48%), radial-gradient(circle at 82% 78%, rgba(14, 23, 54, 0.45) 0%, transparent 55%)',
    storyBgCss:
      'radial-gradient(circle at 18% 22%, rgba(221, 215, 152, 0.08) 0%, transparent 48%), linear-gradient(155deg, #22367B 0%, #162354 100%)',
    headerBg: 'rgba(34, 54, 123, 0.95)',
    footerBg: '#0E1736',
    pageBg: '#F9F8F4',
    surfaceBg: '#F1EFE8',
    borderColor: '#E4E1D6',
    inkPrimary: '#111936',
    inkMuted: '#4B5368',
    bannerBg: '#DDD798',
    bannerText: '#111936',
    bannerBorder: '#C8C17F',
    swatchGradient: 'linear-gradient(135deg, #22367B 0%, #162354 62%, #DDD798 100%)',
    badgeBg: 'rgba(221,215,152,0.14)',
    badgeText: '#DDD798',
    badgeBorder: 'rgba(221,215,152,0.35)',
    accent: '#DDD798',
    accentSoft: '#F9F8F4',
    buttonBg: '#DDD798',
    buttonBgHover: '#E9E4A9',
    buttonText: '#111936',
    buttonShadow: '0 8px 24px rgba(14, 23, 54, 0.22)',
    buttonSecondaryBorder: 'rgba(221, 215, 152, 0.42)',
    buttonSecondaryText: '#F9F8F4',
    quickBtnBg: '#FDFCF9',
    quickBtnText: '#111936',
    quickBtnBorder: 'rgba(221, 215, 152, 0.35)',
    priceColor: '#22367B',
    tabActiveBg: 'rgba(34, 54, 123, 0.09)',
    tabActiveText: '#22367B',
    trustIconBg: 'rgba(34, 54, 123, 0.09)',
    trustIconColor: '#22367B',
    heroFrameBorder: 'rgba(221, 215, 152, 0.34)',
    cardBorder: 'rgba(34, 54, 123, 0.10)',
    burstColors: ['#DDD798', '#F9F8F4', '#E9E4A9'],
    buttonEffectLabel: 'أزرار كلاسيكية فاخرة',
  },
  {
    id: 'new_year',
    label: 'رأس السنة الميلادية',
    subtitle: 'ثلج فوق الأزرار يتساقط عند الضغط، أضواء احتفالية وشجرة صنوبر',
    greeting: 'كل عام وأنتم بخير — تشكيلة رأس السنة',
    heroBgCss:
      'radial-gradient(circle at 14% 18%, rgba(221, 215, 152, 0.2) 0%, transparent 46%), radial-gradient(circle at 86% 24%, rgba(21, 90, 72, 0.56) 0%, transparent 52%), linear-gradient(158deg, #102447 0%, #103932 54%, #0B192E 100%)',
    storyBgCss:
      'radial-gradient(circle at 82% 20%, rgba(221, 215, 152, 0.15) 0%, transparent 46%), linear-gradient(155deg, #0E2B26 0%, #102242 62%, #091324 100%)',
    headerBg: 'rgba(13, 38, 37, 0.94)',
    footerBg: '#081817',
    pageBg: '#F4F7FA',
    surfaceBg: '#E7EFF2',
    borderColor: '#CFDDE3',
    inkPrimary: '#0E2228',
    inkMuted: '#415960',
    bannerBg: '#123D34',
    bannerText: '#FAF3C4',
    bannerBorder: 'rgba(221, 215, 152, 0.48)',
    swatchGradient: 'linear-gradient(135deg, #0E332C 0%, #174D40 48%, #C43B4B 78%, #FFFFFF 100%)',
    badgeBg: 'rgba(255,255,255,0.14)',
    badgeText: '#FFF8D6',
    badgeBorder: 'rgba(255,255,255,0.45)',
    accent: '#E8D98C',
    accentSoft: '#FFFFFF',
    buttonBg: 'linear-gradient(180deg, #9F1D2C 0%, #7C1520 100%)',
    buttonBgHover: '#B32435',
    buttonText: '#FFFFFF',
    buttonShadow: '0 10px 26px rgba(124, 21, 32, 0.34)',
    buttonSecondaryBorder: 'rgba(255, 255, 255, 0.58)',
    buttonSecondaryText: '#F8FBFF',
    quickBtnBg: '#133F36',
    quickBtnText: '#FAF3C4',
    quickBtnBorder: 'rgba(255, 255, 255, 0.72)',
    priceColor: '#12463A',
    tabActiveBg: 'rgba(19, 63, 54, 0.12)',
    tabActiveText: '#12463A',
    trustIconBg: 'rgba(19, 63, 54, 0.12)',
    trustIconColor: '#12463A',
    heroFrameBorder: 'rgba(255, 255, 255, 0.55)',
    cardBorder: 'rgba(19, 63, 54, 0.14)',
    burstColors: ['#FFFFFF', '#E6F4FF', '#F5EFC2', '#D8EEF8'],
    buttonEffectLabel: 'ثلج فوق الأزرار يتساقط عند الضغط',
  },
  {
    id: 'valentine',
    label: 'عيد الحب (الفالنتاين)',
    subtitle: 'بتلات جوري قرمزية وقلوب متناثرة تتطاير من الأزرار عند اللمس',
    greeting: 'موسم الحب — أهدِ من تحب لغة الورد',
    heroBgCss:
      'radial-gradient(circle at 16% 20%, rgba(232, 74, 98, 0.34) 0%, transparent 48%), radial-gradient(circle at 85% 75%, rgba(124, 21, 32, 0.62) 0%, transparent 56%), linear-gradient(155deg, #2D1128 0%, #591124 54%, #1B0E22 100%)',
    storyBgCss:
      'radial-gradient(circle at 18% 24%, rgba(232, 74, 98, 0.22) 0%, transparent 45%), linear-gradient(155deg, #420E1D 0%, #270F22 65%, #1A0A17 100%)',
    headerBg: 'rgba(62, 14, 29, 0.94)',
    footerBg: '#220914',
    pageBg: '#FDF5F7',
    surfaceBg: '#F9E8EC',
    borderColor: '#EFCFD7',
    inkPrimary: '#360F1D',
    inkMuted: '#6A4150',
    bannerBg: '#8A1628',
    bannerText: '#FFF0F3',
    bannerBorder: 'rgba(249, 188, 200, 0.45)',
    swatchGradient: 'linear-gradient(135deg, #4A1120 0%, #A61C34 55%, #F7B7C4 100%)',
    badgeBg: 'rgba(244, 114, 134, 0.2)',
    badgeText: '#FFE4EA',
    badgeBorder: 'rgba(255, 198, 210, 0.5)',
    accent: '#F17C92',
    accentSoft: '#FFE0E7',
    buttonBg: 'linear-gradient(180deg, #C72643 0%, #8E152B 100%)',
    buttonBgHover: '#D82E4C',
    buttonText: '#FFF7F9',
    buttonShadow: '0 10px 28px rgba(142, 21, 43, 0.36)',
    buttonSecondaryBorder: 'rgba(252, 204, 214, 0.6)',
    buttonSecondaryText: '#FFF5F7',
    quickBtnBg: '#8E152B',
    quickBtnText: '#FFF5F7',
    quickBtnBorder: 'rgba(255, 205, 216, 0.55)',
    priceColor: '#8E152B',
    tabActiveBg: 'rgba(142, 21, 43, 0.12)',
    tabActiveText: '#8E152B',
    trustIconBg: 'rgba(199, 38, 67, 0.1)',
    trustIconColor: '#991B32',
    heroFrameBorder: 'rgba(255, 198, 210, 0.52)',
    cardBorder: 'rgba(142, 21, 43, 0.14)',
    burstColors: ['#E84A62', '#F8A9B8', '#FFF0F3', '#991B29'],
    buttonEffectLabel: 'قلوب وبتلات تتطاير عند الضغط',
  },
  {
    id: 'ramadan',
    label: 'رمضان المبارك',
    subtitle: 'فوانيس ذهبية متأرجحة وهلال وزخارف عربية وبريق نجوم على الأزرار',
    greeting: 'رمضان كريم — أجواء مباركة وتنسيقات هادئة',
    heroBgCss:
      'radial-gradient(circle at 22% 16%, rgba(239, 205, 118, 0.28) 0%, transparent 44%), radial-gradient(circle at 80% 80%, rgba(12, 20, 56, 0.78) 0%, transparent 60%), linear-gradient(160deg, #0D1840 0%, #192B68 54%, #090F2A 100%)',
    storyBgCss:
      'radial-gradient(circle at 75% 18%, rgba(239, 205, 118, 0.2) 0%, transparent 46%), linear-gradient(160deg, #121F50 0%, #0A1130 100%)',
    headerBg: 'rgba(13, 24, 64, 0.95)',
    footerBg: '#070C22',
    pageBg: '#F9F6EE',
    surfaceBg: '#F1EAD8',
    borderColor: '#E1D4B0',
    inkPrimary: '#141B38',
    inkMuted: '#56556B',
    bannerBg: '#122052',
    bannerText: '#F7DF90',
    bannerBorder: 'rgba(239, 205, 118, 0.5)',
    swatchGradient: 'linear-gradient(135deg, #0B1438 0%, #1E3275 56%, #F0CB6B 100%)',
    badgeBg: 'rgba(239,205,118,0.18)',
    badgeText: '#FFF0B8',
    badgeBorder: 'rgba(239,205,118,0.52)',
    accent: '#F0CB6B',
    accentSoft: '#FFF8DA',
    buttonBg: 'linear-gradient(180deg, #F3D37E 0%, #D4A943 100%)',
    buttonBgHover: '#F6DC92',
    buttonText: '#111A3A',
    buttonShadow: '0 10px 28px rgba(212, 169, 67, 0.34)',
    buttonSecondaryBorder: 'rgba(240, 203, 107, 0.6)',
    buttonSecondaryText: '#FFF7DA',
    quickBtnBg: '#122052',
    quickBtnText: '#F7DF90',
    quickBtnBorder: 'rgba(240, 203, 107, 0.6)',
    priceColor: '#8B6816',
    tabActiveBg: 'rgba(212, 169, 67, 0.16)',
    tabActiveText: '#182658',
    trustIconBg: 'rgba(212, 169, 67, 0.18)',
    trustIconColor: '#8B6816',
    heroFrameBorder: 'rgba(240, 203, 107, 0.58)',
    cardBorder: 'rgba(212, 169, 67, 0.24)',
    burstColors: ['#F7DF90', '#FFF6CC', '#D4A943', '#FFFFFF'],
    buttonEffectLabel: 'نجوم وهلال ذهبي يتلألأ عند الضغط',
  },
  {
    id: 'eid',
    label: 'عيد الفطر والأضحى',
    subtitle: 'ألوان زمردية وذهبية فخمة مع نجوم احتفالية تتفجر من الأزرار',
    greeting: 'عيدكم مبارك — أزهار تعبّر عن فرحة العيد',
    heroBgCss:
      'radial-gradient(circle at 18% 20%, rgba(235, 209, 126, 0.3) 0%, transparent 46%), radial-gradient(circle at 82% 76%, rgba(16, 78, 72, 0.58) 0%, transparent 56%), linear-gradient(155deg, #163362 0%, #104843 56%, #0D1E3B 100%)',
    storyBgCss:
      'radial-gradient(circle at 20% 20%, rgba(235, 209, 126, 0.2) 0%, transparent 48%), linear-gradient(155deg, #0E3F3B 0%, #11244A 100%)',
    headerBg: 'rgba(16, 62, 62, 0.94)',
    footerBg: '#092323',
    pageBg: '#F4F8F6',
    surfaceBg: '#E6F0EC',
    borderColor: '#C9DBD4',
    inkPrimary: '#0E2927',
    inkMuted: '#41615D',
    bannerBg: '#EBD684',
    bannerText: '#0E2927',
    bannerBorder: '#CBB35E',
    swatchGradient: 'linear-gradient(135deg, #0F4742 0%, #1B3A6E 50%, #F0DF93 100%)',
    badgeBg: 'rgba(240,223,147,0.22)',
    badgeText: '#FFF6C8',
    badgeBorder: 'rgba(240,223,147,0.55)',
    accent: '#F0DF93',
    accentSoft: '#FFFCE6',
    buttonBg: 'linear-gradient(180deg, #F1DE8A 0%, #D4BC5D 100%)',
    buttonBgHover: '#F5E59F',
    buttonText: '#0E2927',
    buttonShadow: '0 10px 26px rgba(15, 71, 66, 0.28)',
    buttonSecondaryBorder: 'rgba(240, 223, 147, 0.58)',
    buttonSecondaryText: '#FFFBE6',
    quickBtnBg: '#104843',
    quickBtnText: '#F4E399',
    quickBtnBorder: 'rgba(240, 223, 147, 0.65)',
    priceColor: '#104843',
    tabActiveBg: 'rgba(16, 72, 67, 0.12)',
    tabActiveText: '#104843',
    trustIconBg: 'rgba(16, 72, 67, 0.12)',
    trustIconColor: '#104843',
    heroFrameBorder: 'rgba(240, 223, 147, 0.58)',
    cardBorder: 'rgba(16, 72, 67, 0.15)',
    burstColors: ['#F4E399', '#FFFCE0', '#2E8B7D', '#D4BC5D'],
    buttonEffectLabel: 'نجوم العيد الذهبية تتفجر عند الضغط',
  },
  {
    id: 'mothers_day',
    label: 'عيد الأم',
    subtitle: 'بتلات زهرية لؤلؤية وحريرية ناعمة تزين كل زر وتتناثر بلطف',
    greeting: 'لستّ الحبايب — باقات تليق بجمال الأم',
    heroBgCss:
      'radial-gradient(circle at 20% 18%, rgba(246, 188, 206, 0.3) 0%, transparent 46%), radial-gradient(circle at 82% 80%, rgba(114, 48, 86, 0.48) 0%, transparent 55%), linear-gradient(155deg, #32245E 0%, #64315B 58%, #241C47 100%)',
    storyBgCss:
      'radial-gradient(circle at 80% 22%, rgba(246, 188, 206, 0.2) 0%, transparent 46%), linear-gradient(155deg, #54284E 0%, #261C47 100%)',
    headerBg: 'rgba(72, 36, 72, 0.94)',
    footerBg: '#24142B',
    pageBg: '#FCF6F8',
    surfaceBg: '#F6EBF0',
    borderColor: '#E9D3DD',
    inkPrimary: '#361B31',
    inkMuted: '#6A4C63',
    bannerBg: '#F7D7E2',
    bannerText: '#421931',
    bannerBorder: '#E5B4C5',
    swatchGradient: 'linear-gradient(135deg, #562B52 0%, #BA6989 58%, #FFF0F4 100%)',
    badgeBg: 'rgba(255,220,232,0.2)',
    badgeText: '#FFF0F5',
    badgeBorder: 'rgba(255,220,232,0.52)',
    accent: '#F4A9C2',
    accentSoft: '#FFF5F8',
    buttonBg: 'linear-gradient(180deg, #F9DDE7 0%, #E7AEC2 100%)',
    buttonBgHover: '#FCE8EF',
    buttonText: '#3A152B',
    buttonShadow: '0 10px 26px rgba(100, 49, 91, 0.26)',
    buttonSecondaryBorder: 'rgba(252, 218, 230, 0.6)',
    buttonSecondaryText: '#FFF5F8',
    quickBtnBg: '#64315B',
    quickBtnText: '#FCE7EE',
    quickBtnBorder: 'rgba(244, 169, 194, 0.55)',
    priceColor: '#7B2F5E',
    tabActiveBg: 'rgba(100, 49, 91, 0.11)',
    tabActiveText: '#64315B',
    trustIconBg: 'rgba(186, 105, 137, 0.16)',
    trustIconColor: '#7B2F5E',
    heroFrameBorder: 'rgba(252, 218, 230, 0.52)',
    cardBorder: 'rgba(186, 105, 137, 0.2)',
    burstColors: ['#F4A9C2', '#FFF5F8', '#E085A6', '#FBD2E0'],
    buttonEffectLabel: 'بتلات زهرية تتناثر بلطف عند الضغط',
  },
  {
    id: 'iraqi_national',
    label: 'اليوم الوطني والأعياد العراقية',
    subtitle: 'شريط العلم العراقي الحريري فوق الأزرار ونجوم خضراء وحمراء وذهبية',
    greeting: 'دام العراق شامخاً مزدهراً بأجمل الورود',
    heroBgCss:
      'radial-gradient(circle at 12% 16%, rgba(206, 17, 38, 0.3) 0%, transparent 44%), radial-gradient(circle at 88% 22%, rgba(0, 122, 61, 0.34) 0%, transparent 46%), linear-gradient(155deg, #101A36 0%, #16243D 56%, #0B111C 100%)',
    storyBgCss:
      'radial-gradient(circle at 16% 18%, rgba(0, 122, 61, 0.22) 0%, transparent 45%), radial-gradient(circle at 84% 80%, rgba(206, 17, 38, 0.18) 0%, transparent 45%), linear-gradient(155deg, #101926 0%, #132826 100%)',
    headerBg: 'rgba(15, 22, 34, 0.95)',
    footerBg: '#090D14',
    pageBg: '#F7F7F4',
    surfaceBg: '#ECECE6',
    borderColor: '#D6D8D2',
    inkPrimary: '#111822',
    inkMuted: '#4A545E',
    bannerBg: '#101620',
    bannerText: '#F9F8F4',
    bannerBorder: '#CE1126',
    swatchGradient: 'linear-gradient(135deg, #CE1126 0%, #FFFFFF 40%, #007A3D 72%, #111827 100%)',
    badgeBg: 'rgba(0,122,61,0.28)',
    badgeText: '#FFFFFF',
    badgeBorder: 'rgba(221,215,152,0.52)',
    accent: '#009E4E',
    accentSoft: '#CE1126',
    buttonBg: 'linear-gradient(180deg, #008A45 0%, #006633 100%)',
    buttonBgHover: '#009E4E',
    buttonText: '#FFFFFF',
    buttonShadow: '0 10px 26px rgba(0, 102, 51, 0.34)',
    buttonSecondaryBorder: 'rgba(255, 255, 255, 0.55)',
    buttonSecondaryText: '#F9F8F4',
    quickBtnBg: '#111822',
    quickBtnText: '#F9F8F4',
    quickBtnBorder: 'rgba(221, 215, 152, 0.5)',
    priceColor: '#006E37',
    tabActiveBg: 'rgba(0, 122, 61, 0.11)',
    tabActiveText: '#006633',
    trustIconBg: 'rgba(0, 122, 61, 0.12)',
    trustIconColor: '#006E37',
    heroFrameBorder: 'rgba(221, 215, 152, 0.48)',
    cardBorder: 'rgba(0, 122, 61, 0.16)',
    burstColors: ['#CE1126', '#FFFFFF', '#009E4E', '#DDD798'],
    buttonEffectLabel: 'شريط العلم العراقي مع تناثر النجوم',
  },
  {
    id: 'graduation',
    label: 'موسم التخرج',
    subtitle: 'شرابة ذهبية متدلية من الأزرار مع قصاصات احتفالية عند الضغط',
    greeting: 'ألف مبروك التخرج — شاركهم فرحة الإنجاز',
    heroBgCss:
      'radial-gradient(circle at 20% 20%, rgba(235, 209, 126, 0.3) 0%, transparent 46%), radial-gradient(circle at 82% 76%, rgba(12, 19, 44, 0.78) 0%, transparent 56%), linear-gradient(155deg, #0D1533 0%, #1C2E6B 56%, #080E22 100%)',
    storyBgCss:
      'radial-gradient(circle at 80% 18%, rgba(235, 209, 126, 0.18) 0%, transparent 46%), linear-gradient(155deg, #0C1430 0%, #172758 100%)',
    headerBg: 'rgba(13, 21, 51, 0.95)',
    footerBg: '#070B1C',
    pageBg: '#F8F7F2',
    surfaceBg: '#EFECE2',
    borderColor: '#DDD8C4',
    inkPrimary: '#111834',
    inkMuted: '#4C5368',
    bannerBg: '#0E1736',
    bannerText: '#F0E196',
    bannerBorder: 'rgba(233, 220, 148, 0.5)',
    swatchGradient: 'linear-gradient(135deg, #0E1736 0%, #22367B 55%, #F0E196 100%)',
    badgeBg: 'rgba(233,220,148,0.2)',
    badgeText: '#FFF1B2',
    badgeBorder: 'rgba(233,220,148,0.52)',
    accent: '#EEDB87',
    accentSoft: '#FFF9DE',
    buttonBg: 'linear-gradient(180deg, #F2E194 0%, #D4B95E 100%)',
    buttonBgHover: '#F6E8A6',
    buttonText: '#0E1736',
    buttonShadow: '0 10px 28px rgba(14, 23, 54, 0.34)',
    buttonSecondaryBorder: 'rgba(238, 219, 135, 0.58)',
    buttonSecondaryText: '#FFF9DE',
    quickBtnBg: '#121E47',
    quickBtnText: '#F2E194',
    quickBtnBorder: 'rgba(238, 219, 135, 0.6)',
    priceColor: '#1B2D6B',
    tabActiveBg: 'rgba(27, 45, 107, 0.11)',
    tabActiveText: '#1B2D6B',
    trustIconBg: 'rgba(212, 185, 94, 0.2)',
    trustIconColor: '#7A6217',
    heroFrameBorder: 'rgba(238, 219, 135, 0.55)',
    cardBorder: 'rgba(212, 185, 94, 0.26)',
    burstColors: ['#F2E194', '#FFFFFF', '#D4B95E', '#3E5BB8'],
    buttonEffectLabel: 'شرابة تخرج وقصاصات ذهبية عند الضغط',
  },
  {
    id: 'halloween',
    label: 'هالوين',
    subtitle: 'أجواء خريفية فخمة بشبكات عنكبوت ووهج عنبري وخفافيش تنطلق من الأزرار',
    greeting: 'إصدار الخريف والهالوين الخاص',
    heroBgCss:
      'radial-gradient(circle at 84% 18%, rgba(245, 140, 53, 0.32) 0%, transparent 44%), radial-gradient(circle at 18% 82%, rgba(108, 44, 130, 0.42) 0%, transparent 56%), linear-gradient(160deg, #1B0F28 0%, #2C182D 52%, #110A17 100%)',
    storyBgCss:
      'radial-gradient(circle at 18% 20%, rgba(245, 140, 53, 0.22) 0%, transparent 44%), linear-gradient(160deg, #21102B 0%, #110A17 100%)',
    headerBg: 'rgba(27, 15, 40, 0.95)',
    footerBg: '#0E0714',
    pageBg: '#F9F3EC',
    surfaceBg: '#F1E5D8',
    borderColor: '#DFC9B4',
    inkPrimary: '#23132B',
    inkMuted: '#634A5E',
    bannerBg: '#23122B',
    bannerText: '#FDBA74',
    bannerBorder: 'rgba(249, 115, 22, 0.55)',
    swatchGradient: 'linear-gradient(135deg, #1C1329 0%, #52224E 52%, #F58C35 100%)',
    badgeBg: 'rgba(245,140,53,0.22)',
    badgeText: '#FFE1BF',
    badgeBorder: 'rgba(245,140,53,0.55)',
    accent: '#F58C35',
    accentSoft: '#FCD39D',
    buttonBg: 'linear-gradient(180deg, #F97316 0%, #C2410C 100%)',
    buttonBgHover: '#FB923C',
    buttonText: '#FFF8F0',
    buttonShadow: '0 10px 28px rgba(194, 65, 12, 0.38)',
    buttonSecondaryBorder: 'rgba(253, 186, 116, 0.6)',
    buttonSecondaryText: '#FFF3E6',
    quickBtnBg: '#24132C',
    quickBtnText: '#FDBA74',
    quickBtnBorder: 'rgba(245, 140, 53, 0.55)',
    priceColor: '#B44517',
    tabActiveBg: 'rgba(245, 140, 53, 0.14)',
    tabActiveText: '#9A3412',
    trustIconBg: 'rgba(245, 140, 53, 0.16)',
    trustIconColor: '#B44517',
    heroFrameBorder: 'rgba(245, 140, 53, 0.52)',
    cardBorder: 'rgba(245, 140, 53, 0.22)',
    burstColors: ['#F58C35', '#FCD39D', '#2C182D', '#F97316'],
    buttonEffectLabel: 'وهج عنبري وخفافيش وأوراق عند الضغط',
  },
  {
    id: 'birthday',
    label: 'أعياد الميلاد والمناسبات',
    subtitle: 'بالونات ناعمة وشريط احتفال على الأزرار يتفجر قصاصات ملوّنة',
    greeting: 'كل عام والابتسامة تزين أيامكم',
    heroBgCss:
      'radial-gradient(circle at 18% 22%, rgba(244, 198, 132, 0.26) 0%, transparent 46%), radial-gradient(circle at 84% 72%, rgba(124, 92, 178, 0.44) 0%, transparent 54%), linear-gradient(155deg, #1E2C6D 0%, #3E337B 56%, #141C47 100%)',
    storyBgCss:
      'radial-gradient(circle at 82% 20%, rgba(247, 198, 208, 0.2) 0%, transparent 46%), linear-gradient(155deg, #2B2562 0%, #151C47 100%)',
    headerBg: 'rgba(38, 34, 96, 0.94)',
    footerBg: '#11153A',
    pageBg: '#F9F7FD',
    surfaceBg: '#EFEBF8',
    borderColor: '#DDD5EE',
    inkPrimary: '#1A1C42',
    inkMuted: '#535174',
    bannerBg: '#ECD996',
    bannerText: '#1A1C42',
    bannerBorder: '#CEBA70',
    swatchGradient: 'linear-gradient(135deg, #22367B 0%, #6D5D96 52%, #F3C4CE 82%, #F4E093 100%)',
    badgeBg: 'rgba(244,224,147,0.22)',
    badgeText: '#FFF6CC',
    badgeBorder: 'rgba(244,224,147,0.52)',
    accent: '#F4E093',
    accentSoft: '#F7C6D0',
    buttonBg: 'linear-gradient(180deg, #F6E299 0%, #E7C36A 100%)',
    buttonBgHover: '#F9EAB2',
    buttonText: '#1A1C42',
    buttonShadow: '0 10px 26px rgba(62, 51, 123, 0.3)',
    buttonSecondaryBorder: 'rgba(247, 198, 208, 0.62)',
    buttonSecondaryText: '#FFF7FA',
    quickBtnBg: '#3A3077',
    quickBtnText: '#F9EAB2',
    quickBtnBorder: 'rgba(247, 198, 208, 0.58)',
    priceColor: '#3A3077',
    tabActiveBg: 'rgba(58, 48, 119, 0.12)',
    tabActiveText: '#3A3077',
    trustIconBg: 'rgba(124, 92, 178, 0.13)',
    trustIconColor: '#4A3A8C',
    heroFrameBorder: 'rgba(247, 198, 208, 0.55)',
    cardBorder: 'rgba(124, 92, 178, 0.18)',
    burstColors: ['#F4E093', '#F7A8BA', '#A9BCEB', '#FFFFFF'],
    buttonEffectLabel: 'قصاصات احتفالية ملوّنة تتفجر عند الضغط',
  },
];

export const SEASONAL_THEME_MAP: Record<SeasonalThemeId, SeasonalThemeDefinition> =
  SEASONAL_THEMES.reduce(
    (acc, theme) => {
      acc[theme.id] = theme;
      return acc;
    },
    {} as Record<SeasonalThemeId, SeasonalThemeDefinition>
  );

export function getSeasonalTheme(id?: string): SeasonalThemeDefinition {
  if (id && id in SEASONAL_THEME_MAP) {
    return SEASONAL_THEME_MAP[id as SeasonalThemeId];
  }
  return SEASONAL_THEME_MAP.default;
}

export function isValidSeasonalThemeId(value: unknown): value is SeasonalThemeId {
  return typeof value === 'string' && value in SEASONAL_THEME_MAP;
}
