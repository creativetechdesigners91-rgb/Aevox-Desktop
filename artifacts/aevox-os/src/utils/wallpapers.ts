export const WALLPAPERS: Record<string, string> = {
  catalina: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  bigsur: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
  monterey: 'linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)',
  ventura: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  sonoma: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  sequoia: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  default: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
  darkglass: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
};

export const getWallpaperCss = (id: string | null | undefined) => {
  return WALLPAPERS[id as keyof typeof WALLPAPERS] || WALLPAPERS.default;
};
