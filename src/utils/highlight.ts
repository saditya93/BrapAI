import type { HighlighterCore } from 'shiki/core';

export type HighlightLanguage = 'python' | 'bash' | 'json' | 'markdown' | 'xml' | 'text';

let highlighterPromise: Promise<HighlighterCore> | null = null;

async function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = (async () => {
      const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
        import('shiki/core'),
        import('shiki/engine/javascript'),
      ]);

      return createHighlighterCore({
        themes: [
          import('shiki/themes/github-dark.mjs'),
          import('shiki/themes/github-light.mjs'),
        ],
        langs: [
          import('shiki/langs/python.mjs'),
          import('shiki/langs/bash.mjs'),
          import('shiki/langs/json.mjs'),
          import('shiki/langs/markdown.mjs'),
          import('shiki/langs/xml.mjs'),
        ],
        engine: createJavaScriptRegexEngine(),
      });
    })();
  }
  return highlighterPromise;
}

export async function highlightCode(
  code: string,
  language: HighlightLanguage,
  theme: 'dark' | 'light'
): Promise<string> {
  if (language === 'text') return '';
  const highlighter = await getHighlighter();
  const shikiTheme = theme === 'dark' ? 'github-dark' : 'github-light';
  return highlighter.codeToHtml(code, {
    lang: language,
    theme: shikiTheme,
    colorReplacements:
      theme === 'dark'
        ? { '#24292e': 'transparent' }
        : { '#fff': 'transparent', '#ffffff': 'transparent' },
  });
}
