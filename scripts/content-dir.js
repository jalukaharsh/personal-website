// Content (posts, quotes, cities) lives in the private personal-website-content repo, not here.
// Point CONTENT_DIR at a checkout of it; by default it's expected next to this repo.
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const CONTENT_DIR = resolve(repoRoot, process.env.CONTENT_DIR || '../personal-website-content');
