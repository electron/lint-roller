import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

export const names = ['EMD003', 'no-curly-braces'];
export const description =
  'No unescaped opening curly braces in text (does not play nice with MDX)';
export const tags = ['braces'];

const UNESCAPED_REGEX = /(?<!\\){/g;
// MDX comments, e.g. `{/* truncate */}`, which may span multiple lines
const MDX_COMMENT_REGEX = /(?<!\\)\{\s*\/\*[\s\S]*?\*\/\s*\}/g;

// Returns the positions of the opening curly brace of each
// MDX comment in the document, as `${lineNumber}:${column}`
function getMdxCommentStarts(lines) {
  const starts = new Set();
  const content = lines.join('\n');

  if (!content.includes('/*')) {
    return starts;
  }

  let lineNumber = 1;
  let lineStart = 0;

  for (const match of content.matchAll(MDX_COMMENT_REGEX)) {
    let newline = content.indexOf('\n', lineStart);

    while (newline !== -1 && newline < match.index) {
      lineNumber++;
      lineStart = newline + 1;
      newline = content.indexOf('\n', lineStart);
    }

    starts.add(`${lineNumber}:${match.index - lineStart + 1}`);
  }

  return starts;
}

function EMD003(params, onError) {
  const tokens = params.parsers.markdownit.tokens.filter((token) => token.type === 'inline');
  const allowMdxComments = params.config?.allow_mdx_comments === true;
  const mdxCommentStarts = allowMdxComments ? getMdxCommentStarts(params.lines) : new Set();

  for (const token of tokens) {
    for (const childToken of token.children) {
      // childToken.line has the raw content, but may also contain
      // more content than just childToken.content. Since we need
      // the raw content to detect escaped curly braces, parse
      // the raw content of any match a second time to avoid any
      // false positives.
      if (
        childToken.type === 'text' &&
        childToken.markup !== '&#123;' &&
        childToken.content.includes('{') &&
        childToken.line.match(UNESCAPED_REGEX) !== null
      ) {
        // The AST produced by mdast is easier to work with here
        // since it gives position data within the line
        const tree = fromMarkdown(childToken.line);

        visit(
          tree,
          (node) => node.type === 'text',
          (node) => {
            const rawContent = childToken.line.slice(
              node.position.start.offset,
              node.position.end.offset,
            );

            const matches = rawContent.matchAll(UNESCAPED_REGEX);

            for (const match of matches) {
              const column = node.position.start.offset + 1 + match.index;

              // MDX comments are fine if allowed, they don't need to be escaped
              if (mdxCommentStarts.has(`${childToken.lineNumber}:${column}`)) {
                continue;
              }

              onError({
                lineNumber: childToken.lineNumber,
                detail: 'Unescaped opening curly brace',
                range: [column, 1],
              });
            }
          },
        );
      }
    }
  }
}

export { EMD003 as function };
