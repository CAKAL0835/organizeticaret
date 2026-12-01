import React from 'react';
import { Text, TextInput } from 'react-native';
import { ROWS } from '@/lib/translations';
import { EXTRA_ROWS } from '@/lib/translations-extra';
import { DRAW_ROWS } from '@/lib/translations-draw';

// Uygulama metinleri kodda Türkçe yazılıdır; seçilen dile göre çalışma anında çevrilir.
// Çeviri tablosu: lib/translations.ts (anahtar = Türkçe metin; {0}, {1} değişken yerleridir).
export type Lang = 'tr' | 'en' | 'fr' | 'es' | 'pt' | 'de';

export const LANGUAGES: { code: Lang; name: string; locale: string }[] = [
  { code: 'en', name: 'English', locale: 'en-GB' },
  { code: 'fr', name: 'Français', locale: 'fr-FR' },
  { code: 'es', name: 'Español', locale: 'es-ES' },
  { code: 'pt', name: 'Português', locale: 'pt-PT' },
  { code: 'de', name: 'Deutsch', locale: 'de-DE' },
  { code: 'tr', name: 'Türkçe', locale: 'tr-TR' },
];

const INDEX: Record<Lang, number> = { tr: -1, en: 0, fr: 1, es: 2, pt: 3, de: 4 };

let current: Lang = 'tr';
export const getLang = () => current;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
export const setCurrentLang = (lang: Lang) => {
  if (lang === current) return;
  current = lang;
  cache.clear();
  listeners.forEach((fn) => fn());
};
export const currentLocale = () => LANGUAGES.find((l) => l.code === current)?.locale ?? 'tr-TR';
export const isLang = (v: unknown): v is Lang => typeof v === 'string' && LANGUAGES.some((l) => l.code === v);

// Cihaz dilinden desteklenen dili seçer; desteklenmiyorsa İngilizce.
export function detectLang(): Lang {
  try {
    const tag = (Intl.DateTimeFormat().resolvedOptions().locale || 'en').toLowerCase();
    const base = tag.split(/[-_]/)[0];
    if (isLang(base)) return base;
  } catch {
    // yoksay
  }
  return 'en';
}

const exact = new Map<string, string[]>();
const templates: { re: RegExp; tr: string[] }[] = [];
for (const row of [...ROWS, ...EXTRA_ROWS, ...DRAW_ROWS]) {
  const [key, ...tr] = row;
  if (/\{\d\}/.test(key)) {
    const pattern = key
      .split(/\{\d\}/)
      .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('([\\s\\S]+?)');
    templates.push({ re: new RegExp('^' + pattern + '$'), tr });
  } else {
    exact.set(key, tr);
  }
}

// Daha uzun (daha özel) şablonlar önce denenir.
templates.sort((a, b) => b.re.source.length - a.re.source.length);

const cache = new Map<string, string>();
const missing = new Set<string>();
export const missingTranslations = () => [...missing];

// Başındaki/sonundaki boşluklar korunur; yalnızca metnin kendisi çevrilir.
export function translate(src: string): string {
  if (current === 'tr' || !src) return src;
  const hit = cache.get(src);
  if (hit !== undefined) return hit;

  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(src) as RegExpExecArray;
  const core = m[2].replace(/\s+/g, ' ');
  let out = core;
  const idx = INDEX[current];
  const e = exact.get(core);
  if (e && e[idx]) out = e[idx];
  else {
    for (const t of templates) {
      const g = t.re.exec(core);
      if (g && t.tr[idx]) {
        out = t.tr[idx].replace(/\{(\d)\}/g, (_, n) => translateArg(g[Number(n) + 1] ?? ''));
        break;
      }
    }
  }
  if (out === core && /[A-Za-zÇĞİÖŞÜçğıöşü]{3,}/.test(core) && __DEV__) missing.add(core);
  const result = m[1] + out + m[3];
  cache.set(src, result);
  return result;
}

// Şablona giren değişkenler (ör. kategori adı) kendi başlarına çevrilebiliyorsa çevrilir.
function translateArg(a: string): string {
  const e = exact.get(a);
  return e && e[INDEX[current]] ? e[INDEX[current]] : a;
}

function translateChildren(children: React.ReactNode): React.ReactNode {
  if (typeof children === 'string') return translate(children);
  if (!Array.isArray(children)) return children;
  const flat = children as unknown[];
  if (flat.every((c) => typeof c === 'string' || typeof c === 'number')) {
    const joined = flat.join('');
    const whole = translate(joined);
    if (whole !== joined) return whole;
  }
  return flat.map((c) => (typeof c === 'string' ? translate(c) : c)) as React.ReactNode;
}

type RenderFn = (props: Record<string, unknown>, ref: unknown) => React.ReactElement | null;
let installed = false;

// RN Text ve TextInput'u (ve dolayısıyla tüm ekranları, bildirim penceresini, sekme başlıklarını) çeviriye bağlar.
export function installTranslation() {
  if (installed) return;
  installed = true;

  const textType = Text as unknown as { render: RenderFn };
  const origText = textType.render;
  // Her Text dil değişimine abone olur; böylece dil değişince ekranlar yeniden kurulmadan güncellenir.
  textType.render = (props, ref) => {
    React.useSyncExternalStore(subscribe, getLang, getLang);
    return current === 'tr' ? origText(props, ref) : origText({ ...props, children: translateChildren(props.children as React.ReactNode) }, ref);
  };

  const inputType = TextInput as unknown as { render?: RenderFn };
  if (typeof inputType.render === 'function') {
    const origInput = inputType.render;
    inputType.render = (props, ref) => {
      React.useSyncExternalStore(subscribe, getLang, getLang);
      return current === 'tr' || typeof props.placeholder !== 'string'
        ? origInput(props, ref)
        : origInput({ ...props, placeholder: translate(props.placeholder) }, ref);
    };
  }
}

// Geliştirme: tarayıcı konsolundan çevrilmemiş metinler okunabilsin (window.__missing()).
if (__DEV__ && typeof window !== "undefined") (window as unknown as { __missing: () => string[] }).__missing = missingTranslations;
