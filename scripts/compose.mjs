import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { checkbox, confirm, input, select } from '@inquirer/prompts'
import { dump } from 'js-yaml'
import { slug } from 'github-slugger'

const authors = (await readdir('data/authors'))
  .filter((name) => name.endsWith('.mdx'))
  .map((name) => basename(name, '.mdx'))
const layouts = (await readdir('layouts'))
  .filter((name) => name.startsWith('Post') && name.endsWith('.tsx'))
  .map((name) => basename(name, '.tsx'))

const title = await input({ message: 'Post title', required: true })
const selectedAuthors = await checkbox({
  message: 'Authors (leave blank for default)',
  choices: authors,
})
const summary = await input({ message: 'Summary' })
const draft = await confirm({ message: 'Save as draft?', default: true })
const tags = await input({ message: 'Tags (comma separated)' })
const layout = await select({ message: 'Layout', choices: layouts, default: 'PostLayout' })
const canonicalUrl = await input({ message: 'Canonical URL (optional)' })
const date = new Date().toLocaleDateString('sv-SE')
const fields = {
  title,
  date,
  tags: tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean),
  draft,
  summary,
  layout,
  ...(selectedAuthors.length && { authors: selectedAuthors }),
  ...(canonicalUrl && { canonicalUrl }),
}

const file = `data/blog/${slug(title) || 'untitled'}.mdx`
await mkdir('data/blog', { recursive: true })
await writeFile(file, `---\n${dump(fields)}---\n\n`, { flag: 'wx' })
console.log(`Created ${file}`)
