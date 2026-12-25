import type { SeasonalThemeId } from '../types/store';

export interface SeasonalThemeDefinition {
  id: SeasonalThemeId;
  label: string;
  subtitle: string;
  greeting: string;
  /** Optional CSS background layered subtly inside the Babylon hero */
  heroBgCss: string;
  /** Announcement banner background & text colors */
  bannerBg: string;
  bannerText: string;
  bannerBorder: string;
  /** Accent swatch shown in admin theme selector cards */
  swatchGradient: string;
  /** Subtle badge border/bg/text shown in hero */
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  /** Primary decorative color */
  accent: string;
  /** Secondary decorative color */
  accentSoft: string;
}

export const SEASONAL_THEMES: SeasonalThemeDefinition[] = [
  {
    id: 'default',
    label: 'بابونج الكلاسيكي',
    subtitle: 'الهوية الرسمية الأصلية للمتجر',
    greeting: '',
    heroBgCss:
      'radial-gradient(circle at 18% 22%, rgba(221, 215, 152, 0.08) 0%, transparent 48%), radial-gradient(circle at 82% 78%, rgba(14, 23, 54, 0.45) 0%, transparent 55%)',
    bannerBg: '#DDD798',
    bannerText: '#111936',
    bannerBorder: '#C8C17F',
    swatchGradient: 'linear-gradient(135deg, #22367B 0%, #162354 62%, #DDD798 100%)',
    badgeBg: 'rgba(221,215,152,0.14)',
    badgeText: '#DDD798',
    badgeBorder: 'rgba(221,215,152,0.35)',
    accent: '#DDD798',
    accentSoft: '#F9F8F4',
  },
  {
    id: 'new_year',
    label: 'رأس السنة الميلادية',
    subtitle: 'ثلج متساقط، شجرة صنوبر ذهبية، ولمعان شتوي',
    greeting: 'كل عام وأنتم بخير — تشكيلة رأس السنة',
    heroBgCss:
      'radial-gradient(circle at 14% 18%, rgba(221, 215, 152, 0.16) 0%, transparent 45%), radial-gradient(circle at 86% 24%, rgba(25, 79, 64, 0.48) 0%, transparent 50%), linear-gradient(160deg, #162958 0%, #143632 58%, #0F203D 100%)',
    bannerBg: '#163B34',
    bannerText: '#F5EFC2',
    bannerBorder: 'rgba(221, 215, 152, 0.35)',
    swatchGradient: 'linear-gradient(135deg, #143632 0%, #1B4B41 48%, #DDD798 85%, #FFFFFF 100%)',
    badgeBg: 'rgba(221,215,152,0.18)',
    badgeText: '#F5EFC2',
    badgeBorder: 'rgba(221,215,152,0.45)',
    accent: '#DDD798',
    accentSoft: '#FFFFFF',
  },
  {
    id: 'valentine',
    label: 'عيد الحب (الفالنتاين)',
    subtitle: 'بتلات جوري قرمزية متساقطة ولمسات حب دافئة',
    greeting: 'موسم الحب — أهدِ من تحب لغة الورد',
    heroBgCss:
      'radial-gradient(circle at 16% 20%, rgba(214, 70, 88, 0.28) 0%, transparent 46%), radial-gradient(circle at 85% 75%, rgba(124, 21, 32, 0.55) 0%, transparent 56%), linear-gradient(155deg, #2B1739 0%, #4A1120 55%, #1E132E 100%)',
    bannerBg: '#7C1520',
    bannerText: '#FDF2F4',
    bannerBorder: 'rgba(244, 180, 190, 0.35)',
    swatchGradient: 'linear-gradient(135deg, #4A1120 0%, #8E1B2B 55%, #F2B5BE 100%)',
    badgeBg: 'rgba(244, 114, 134, 0.16)',
    badgeText: '#FFDCE2',
    badgeBorder: 'rgba(244, 180, 190, 0.42)',
    accent: '#E85A71',
    accentSoft: '#FCD5DC',
  },
  {
    id: 'ramadan',
    label: 'رمضان المبارك',
    subtitle: 'فوانيس ذهبية متأرجحة وهلال ونجوم ليلية',
    greeting: 'رمضان كريم — أجواء مباركة وتنسيقات هادئة',
    heroBgCss:
      'radial-gradient(circle at 22% 16%, rgba(235, 204, 121, 0.22) 0%, transparent 44%), radial-gradient(circle at 80% 80%, rgba(12, 20, 56, 0.72) 0%, transparent 60%), linear-gradient(160deg, #101B47 0%, #192B68 55%, #0B1230 100%)',
    bannerBg: '#162354',
    bannerText: '#F4DF95',
    bannerBorder: 'rgba(235, 204, 121, 0.4)',
    swatchGradient: 'linear-gradient(135deg, #0D1638 0%, #22367B 58%, #EBC870 100%)',
    badgeBg: 'rgba(235,204,121,0.16)',
    badgeText: '#F5E199',
    badgeBorder: 'rgba(235,204,121,0.45)',
    accent: '#EBC870',
    accentSoft: '#FFF6D6',
  },
  {
    id: 'eid',
    label: 'عيد الفطر والأضحى',
    subtitle: 'نجوم وأهلة ذهبية متألقة ومظهر احتفالي فخم',
    greeting: 'عيدكم مبارك — أزهار تعبّر عن فرحة العيد',
    heroBgCss:
      'radial-gradient(circle at 18% 20%, rgba(230, 203, 120, 0.24) 0%, transparent 46%), radial-gradient(circle at 82% 76%, rgba(24, 62, 68, 0.5) 0%, transparent 56%), linear-gradient(155deg, #1B326B 0%, #174046 58%, #12214A 100%)',
    bannerBg: '#E4D48D',
    bannerText: '#111936',
    bannerBorder: '#C7B668',
    swatchGradient: 'linear-gradient(135deg, #174046 0%, #22367B 50%, #EAD98F 100%)',
    badgeBg: 'rgba(234,217,143,0.2)',
    badgeText: '#FAF0BE',
    badgeBorder: 'rgba(234,217,143,0.48)',
    accent: '#EAD98F',
    accentSoft: '#FFFBE6',
  },
  {
    id: 'mothers_day',
    label: 'عيد الأم',
    subtitle: 'أزهار وردية وعاجية متناثرة بأسلوب رقيق',
    greeting: 'لستّ الحبايب — باقات تليق بجمال الأم',
    heroBgCss:
      'radial-gradient(circle at 20% 18%, rgba(240, 184, 198, 0.25) 0%, transparent 46%), radial-gradient(circle at 82% 80%, rgba(92, 42, 76, 0.42) 0%, transparent 55%), linear-gradient(155deg, #272E69 0%, #4E2F5A 60%, #1E2452 100%)',
    bannerBg: '#F6DCE2',
    bannerText: '#3A192A',
    bannerBorder: '#E5BCC6',
    swatchGradient: 'linear-gradient(135deg, #4E2F5A 0%, #B86B86 58%, #FCE9EE 100%)',
    badgeBg: 'rgba(246,208,218,0.18)',
    badgeText: '#FDE8EE',
    badgeBorder: 'rgba(246,208,218,0.45)',
    accent: '#F2B2C4',
    accentSoft: '#FFF2F6',
  },
  {
    id: 'iraqi_national',
    label: 'اليوم الوطني والأعياد العراقية',
    subtitle: 'شريط ألوان العلم العراقي الفاخر مع نجوم ذهبية',
    greeting: 'دام العراق شامخاً مزدهراً بأجمل الورود',
    heroBgCss:
      'radial-gradient(circle at 12% 16%, rgba(185, 32, 42, 0.26) 0%, transparent 44%), radial-gradient(circle at 88% 22%, rgba(0, 122, 61, 0.28) 0%, transparent 46%), linear-gradient(155deg, #162354 0%, #1A2B4C 58%, #0F172A 100%)',
    bannerBg: '#121826',
    bannerText: '#F9F8F4',
    bannerBorder: '#CE1126',
    swatchGradient: 'linear-gradient(135deg, #CE1126 0%, #FFFFFF 42%, #007A3D 72%, #111827 100%)',
    badgeBg: 'rgba(0,122,61,0.22)',
    badgeText: '#F9F8F4',
    badgeBorder: 'rgba(221,215,152,0.45)',
    accent: '#DDD798',
    accentSoft: '#009E4E',
  },
  {
    id: 'graduation',
    label: 'موسم التخرج',
    subtitle: 'قبعات تخرج وقصاصات ذهبية احتفالية متطايرة',
    greeting: 'ألف مبروك التخرج — شاركهم فرحة الإنجاز',
    heroBgCss:
      'radial-gradient(circle at 20% 20%, rgba(235, 209, 126, 0.24) 0%, transparent 46%), radial-gradient(circle at 82% 76%, rgba(14, 23, 54, 0.65) 0%, transparent 56%), linear-gradient(155deg, #121D45 0%, #22367B 58%, #0C132C 100%)',
    bannerBg: '#111936',
    bannerText: '#E9DC94',
    bannerBorder: 'rgba(233, 220, 148, 0.45)',
    swatchGradient: 'linear-gradient(135deg, #0E1736 0%, #22367B 55%, #E9DC94 100%)',
    badgeBg: 'rgba(233,220,148,0.18)',
    badgeText: '#F3E8AB',
    badgeBorder: 'rgba(233,220,148,0.45)',
    accent: '#E9DC94',
    accentSoft: '#FFF9DE',
  },
  {
    id: 'halloween',
    label: 'هالوين',
    subtitle: 'أجواء خريفية راقية بوهج عنبري وخفافيش وأوراق متطايرة',
    greeting: 'إصدار الخريف والهالوين الخاص',
    heroBgCss:
      'radial-gradient(circle at 84% 18%, rgba(238, 134, 42, 0.26) 0%, transparent 42%), radial-gradient(circle at 18% 82%, rgba(92, 42, 112, 0.34) 0%, transparent 54%), linear-gradient(160deg, #1C1329 0%, #2A192D 52%, #140D1B 100%)',
    bannerBg: '#23132B',
    bannerText: '#FDBA74',
    bannerBorder: 'rgba(249, 115, 22, 0.45)',
    swatchGradient: 'linear-gradient(135deg, #1C1329 0%, #4C2447 52%, #F58C35 100%)',
    badgeBg: 'rgba(245,140,53,0.18)',
    badgeText: '#FED7AA',
    badgeBorder: 'rgba(245,140,53,0.45)',
    accent: '#F58C35',
    accentSoft: '#FCD39D',
  },
  {
    id: 'birthday',
    label: 'أعياد الميلاد والمناسبات',
    subtitle: 'بالونات ناعمة وبريق ذهبي احتفالي يرتفع بلطف',
    greeting: 'كل عام والابتسامة تزين أيامكم',
    heroBgCss:
      'radial-gradient(circle at 18% 22%, rgba(239, 198, 132, 0.22) 0%, transparent 46%), radial-gradient(circle at 84% 72%, rgba(74, 96, 168, 0.38) 0%, transparent 54%), linear-gradient(155deg, #1F2E6B 0%, #2D3878 58%, #16204A 100%)',
    bannerBg: '#E7D59C',
    bannerText: '#111936',
    bannerBorder: '#CDB979',
    swatchGradient: 'linear-gradient(135deg, #22367B 0%, #6D5D96 52%, #F3C4CE 82%, #EEDB92 100%)',
    badgeBg: 'rgba(238,219,146,0.2)',
    badgeText: '#FFF3C4',
    badgeBorder: 'rgba(238,219,146,0.45)',
    accent: '#EEDB92',
    accentSoft: '#F7C6D0',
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
