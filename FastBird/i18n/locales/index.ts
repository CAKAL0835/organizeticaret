import tr, { Dict } from './tr';
import en from './en';
import ar from './ar';
import ru from './ru';
import de from './de';
import fr from './fr';
import zh from './zh';

export const LOCALES: Record<string, Dict> = { tr, en, ar, ru, de, fr, zh };
export type { Dict };
