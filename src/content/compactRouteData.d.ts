export const COMPACT_BASE_PATH: string;
export function compactAppStoreUrl(appStoreUrl: string, country?: string): string;
export function compactJsonLd(input: {
  app: { name: string; applicationCategory: string; operatingSystem: string; icon: string };
  content: { faqs: Array<{ question: string; answer: string }> };
  seo: { title: string; description: string };
  path: string;
  siteUrl: string;
  appStoreUrl: string;
  appStoreName: string;
  inLanguage: string;
  currency?: string;
}): object[];
