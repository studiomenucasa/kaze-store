import type { LocalizedText } from '../types';

export interface City {
  /** Saved with the order. */
  id: string;
  label: LocalizedText;
}

const city = (id: string, en: string, ar: string): City => ({ id, label: { en, fr: id, ar } });

export const CITIES: City[] = [
  city('Casablanca', 'Casablanca', 'الدار البيضاء'),
  city('Rabat', 'Rabat', 'الرباط'),
  city('Marrakech', 'Marrakech', 'مراكش'),
  city('Tanger', 'Tangier', 'طنجة'),
  city('Fès', 'Fes', 'فاس'),
  city('Agadir', 'Agadir', 'أكادير'),
  city('Meknès', 'Meknes', 'مكناس'),
  city('Oujda', 'Oujda', 'وجدة'),
  city('Kénitra', 'Kenitra', 'القنيطرة'),
  city('Tétouan', 'Tetouan', 'تطوان'),
  city('Salé', 'Sale', 'سلا'),
  city('Mohammedia', 'Mohammedia', 'المحمدية'),
];

export const OTHER_CITY = 'other';
