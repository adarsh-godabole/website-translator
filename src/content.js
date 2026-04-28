const SKIP_TAGS = new Set([
  'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE', 'SVG', 'MATH', 'INPUT'
])

let originalTexts = []

function getSourceLang() {
  const lang = document.documentElement.lang
  if (lang) return lang.split('-')[0].toLowerCase()
  return 'en'
}

function getTextNodes(root) {
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const parent = node.parentElement
        if (!parent) return NodeFilter.FILTER_REJECT
        if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT
        if (node.textContent.trim().length < 2) return NodeFilter.FILTER_SKIP
        return NodeFilter.FILTER_ACCEPT
      }
    }
  )
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  return nodes
}

async function translateText(text, sourceLang, targetLang) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`
  const res = await fetch(url)
  const data = await res.json()
  if (data.responseStatus === 200) return data.responseData.translatedText
  return text
}

async function runWithConcurrency(tasks, limit) {
  const results = new Array(tasks.length)
  let index = 0

  async function worker() {
    while (index < tasks.length) {
      const i = index++
      results[i] = await tasks[i]()
    }
  }

  const workers = Array.from({ length: limit }, worker)
  await Promise.all(workers)
  return results
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.action === 'translate') {
    const nodes = getTextNodes(document.body)
    originalTexts = nodes.map(n => ({ node: n, text: n.textContent }))

    const sourceLang = getSourceLang()
    const tasks = originalTexts.map(({ node, text }) => async () => {
      const translated = await translateText(text.trim(), sourceLang, msg.lang)
      node.textContent = translated
    })

    runWithConcurrency(tasks, 3).then(() => {
      sendResponse({ ok: true, count: tasks.length })
    })

    return true
  }

  if (msg.action === 'restore') {
    originalTexts.forEach(({ node, text }) => {
      node.textContent = text
    })
    originalTexts = []
    sendResponse({ ok: true })
  }
})
