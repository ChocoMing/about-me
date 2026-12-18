import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { withBase } from './paths';

const EXPERIENCES_DIR = path.resolve(process.cwd(), 'content/experiences');
const SITE_JSON_PATH = path.resolve(process.cwd(), 'src/data/site.json');
const CATEGORIES_JSON_PATH = path.resolve(process.cwd(), 'src/data/categories.json');

export interface SocialLink {
  label: string;
  url: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface ResumeHighlight {
  period: string;
  title: string;
  detail: string;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  intro: string;
  siteUrl: string;
  defaultOgImage?: string;
  email?: string;
  location?: string;
  resumePdf?: string;
  footerNote?: string;
  skills: SkillGroup[];
  socials: SocialLink[];
  highlights: ResumeHighlight[];
}

export interface CategoryMeta {
  label?: string;
  order?: number;
  description?: string;
}

export type CategoryMetaMap = Record<string, CategoryMeta>;

export interface BreadcrumbItem {
  path: string;
  label: string;
}

export interface ExperienceItem {
  slug: string;
  title: string;
  date: string;
  role: string;
  tags: string[];
  cover?: string;
  summary: string;
  featured: boolean;
  order: number;
  categoryPath: string;
  breadcrumbs: BreadcrumbItem[];
  body: string;
}

export interface CategoryNode {
  path: string;
  name: string;
  label: string;
  order: number;
  description: string;
  depth: number;
  breadcrumbs: BreadcrumbItem[];
  directItems: ExperienceItem[];
  totalCount: number;
  children: CategoryNode[];
}

interface ScannedData {
  tree: CategoryNode[];
  flatCategories: CategoryNode[];
  experiences: ExperienceItem[];
}

const DEFAULT_SITE: SiteConfig = {
  name: '個人作品集',
  tagline: '靜態網站',
  intro: '請於 src/data/site.json 填入你的自我介紹。',
  siteUrl: 'https://chocoming.github.io/about-me',
  skills: [],
  socials: [],
  highlights: [],
};

function readJson<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
  } catch (err) {
    console.warn(`[content] 讀取 ${filePath} 失敗，改用預設值：`, err);
    return fallback;
  }
}

const toPosix = (val: string): string => val.split(path.sep).join('/');

function normalizeDate(raw: unknown): string {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10);
  }
  return typeof raw === 'string' ? raw.trim() : '';
}

function normalizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((t) => String(t).trim()).filter(Boolean);
}

function resolveMeta(relPath: string, folderName: string, map: CategoryMetaMap) {
  const chosen = map[relPath] ?? map[folderName];
  return {
    label: chosen?.label?.trim() || folderName,
    order:
      typeof chosen?.order === 'number' && Number.isFinite(chosen.order)
        ? chosen.order
        : 999,
    description: chosen?.description?.trim() || '',
  };
}

const sortItems = (list: ExperienceItem[]): ExperienceItem[] =>
  [...list].sort((a, b) => {
    const d = b.date.localeCompare(a.date);
    if (d !== 0) return d;
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title, 'zh-Hant');
  });

const sortNodes = (nodes: CategoryNode[]): CategoryNode[] =>
  [...nodes].sort((a, b) =>
    a.order !== b.order ? a.order - b.order : a.label.localeCompare(b.label, 'zh-Hant')
  );

let cachedSite: SiteConfig | null = null;
let cachedData: ScannedData | null = null;

export function getSiteConfig(): SiteConfig {
  if (import.meta.env.PROD && cachedSite) return cachedSite;
  const loaded = readJson<Partial<SiteConfig>>(SITE_JSON_PATH, {});
  const merged: SiteConfig = {
    ...DEFAULT_SITE,
    ...loaded,
    skills: Array.isArray(loaded.skills) ? loaded.skills : [],
    socials: Array.isArray(loaded.socials) ? loaded.socials : [],
    highlights: Array.isArray(loaded.highlights) ? loaded.highlights : [],
  };
  if (import.meta.env.PROD) cachedSite = merged;
  return merged;
}

function scanAll(): ScannedData {
  if (import.meta.env.PROD && cachedData) return cachedData;
  if (!fs.existsSync(EXPERIENCES_DIR)) {
    return { tree: [], flatCategories: [], experiences: [] };
  }

  const metaMap = readJson<CategoryMetaMap>(CATEGORIES_JSON_PATH, {});
  const allItems: ExperienceItem[] = [];
  const flatCategories: CategoryNode[] = [];

  function buildCrumbs(segments: string[]): BreadcrumbItem[] {
    return segments.map((seg, i) => {
      const segPath = segments.slice(0, i + 1).join('/');
      return { path: segPath, label: resolveMeta(segPath, seg, metaMap).label };
    });
  }

  function walk(dir: string, depth: number) {
    const directItems: ExperienceItem[] = [];
    const childNodes: CategoryNode[] = [];

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(dir, entry.name);
      const relPath = toPosix(path.relative(EXPERIENCES_DIR, fullPath));

      if (entry.isDirectory()) {
        const sub = walk(fullPath, depth + 1);
        if (sub.totalCount === 0) continue;

        const segments = relPath.split('/').filter(Boolean);
        const meta = resolveMeta(relPath, entry.name, metaMap);
        childNodes.push({
          path: relPath,
          name: entry.name,
          label: meta.label,
          order: meta.order,
          description: meta.description,
          depth,
          breadcrumbs: buildCrumbs(segments),
          directItems: sortItems(sub.directItems),
          totalCount: sub.totalCount,
          children: sortNodes(sub.childNodes),
        });
      } else if (entry.isFile() && /\.(md|markdown)$/i.test(entry.name)) {
        const { data, content } = matter(fs.readFileSync(fullPath, 'utf-8'));
        const slug = relPath.replace(/\.(md|markdown)$/i, '');
        const rawDir = toPosix(path.relative(EXPERIENCES_DIR, dir));
        const categoryPath = rawDir === '.' ? '' : rawDir;
        const segments = categoryPath ? categoryPath.split('/').filter(Boolean) : [];
        const fallbackTitle = entry.name.replace(/\.(md|markdown)$/i, '');

        const item: ExperienceItem = {
          slug,
          title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : fallbackTitle,
          date: normalizeDate(data.date),
          role: typeof data.role === 'string' ? data.role.trim() : '',
          tags: normalizeTags(data.tags),
          cover: typeof data.cover === 'string' && data.cover.trim() ? data.cover.trim() : undefined,
          summary: typeof data.summary === 'string' ? data.summary.trim() : '',
          featured: Boolean(data.featured),
          order: typeof data.order === 'number' && Number.isFinite(data.order) ? data.order : 999,
          categoryPath,
          breadcrumbs: buildCrumbs(segments),
          body: content,
        };
        directItems.push(item);
        allItems.push(item);
      }
    }

    const totalCount =
      directItems.length + childNodes.reduce((sum, node) => sum + node.totalCount, 0);
    return { directItems, childNodes, totalCount };
  }

  const root = walk(EXPERIENCES_DIR, 0);
  const tree = sortNodes(root.childNodes);

  const flatten = (nodes: CategoryNode[]): void => {
    for (const node of nodes) {
      flatCategories.push(node);
      flatten(node.children);
    }
  };
  flatten(tree);

  const result: ScannedData = { tree, flatCategories, experiences: sortItems(allItems) };
  if (import.meta.env.PROD) cachedData = result;
  return result;
}

export const getCategoryTree = (): CategoryNode[] => scanAll().tree;
export const getAllCategoriesFlat = (): CategoryNode[] => scanAll().flatCategories;
export const getAllExperiences = (): ExperienceItem[] => scanAll().experiences;

export function getExperiencesInCategory(catPath: string): ExperienceItem[] {
  const all = scanAll().experiences;
  if (!catPath) return all;
  return all.filter(
    (item) => item.categoryPath === catPath || item.categoryPath.startsWith(`${catPath}/`)
  );
}

export const getFeaturedExperiences = (limit = 4): ExperienceItem[] =>
  scanAll().experiences.filter((item) => item.featured).slice(0, limit);

export const getLatestExperiences = (limit = 6): ExperienceItem[] =>
  scanAll().experiences.slice(0, limit);

export function getAdjacentExperiences(slug: string) {
  const list = scanAll().experiences;
  const idx = list.findIndex((item) => item.slug === slug);
  return {
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null,
  };
}

export async function renderMarkdownToHtml(markdown: string): Promise<string> {
  const html = await marked.parse(markdown, { gfm: true, breaks: false });
  return html
    .replace(
      /(<pre\b[\s\S]*?<\/pre>|<code\b[\s\S]*?<\/code>)|(<(?:img|a)\b[^>]*?\b(?:src|href)=["'])(\/(?!\/)[^"']*)(["'])/gi,
      (
        match: string,
        codeBlock: string | undefined,
        prefix: string | undefined,
        urlPath: string | undefined,
        quote: string | undefined
      ) => {
        if (codeBlock || !prefix || !urlPath || !quote) return match;
        return `${prefix}${withBase(urlPath)}${quote}`;
      }
    )
    .replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');
}
