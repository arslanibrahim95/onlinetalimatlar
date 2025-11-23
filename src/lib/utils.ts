import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sanitizeHtml(html: string): string {
  if (!html) return ''
  const allowedTags = new Set([
    'h1','h2','h3','h4','h5','h6',
    'p','br','strong','em','u','i','span','div','blockquote',
    'ul','ol','li',
    'table','thead','tbody','tr','th','td'
  ])
  const allowedClasses = ['warning','info','important','note']
  const doc = document.implementation.createHTMLDocument('')
  const container = doc.createElement('div')
  container.innerHTML = html
  const walker = doc.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, null)
  const toRemove: Element[] = []
  while (walker.nextNode()) {
    const el = walker.currentNode as Element
    if (!allowedTags.has(el.tagName.toLowerCase())) {
      toRemove.push(el)
      continue
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase()
      if (name === 'class') {
        const cls = attr.value.split(/\s+/).filter(c => allowedClasses.includes(c))
        if (cls.length) el.setAttribute('class', cls.join(' '))
        else el.removeAttribute('class')
      } else if (name === 'id' && (el.tagName === 'H2' || el.tagName === 'H3')) {
        continue
      } else if (name.startsWith('on') || name === 'style' || name === 'data' || name.startsWith('aria-')) {
        el.removeAttribute(name)
      } else {
        el.removeAttribute(name)
      }
    }
  }
  toRemove.forEach(el => el.remove())
  Array.from(container.querySelectorAll('script, style')).forEach(n => n.remove())
  return container.innerHTML.trim()
}