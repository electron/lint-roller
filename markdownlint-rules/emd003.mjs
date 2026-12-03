import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

export const names = ['EMD003', 'no-curly-braces'];
export const description =
  'No unescaped opening curly braces in text (does not play nice with MDX)';
export const tags = ['braces'];

const UNESCAPED_REGEX = /(?<!\\){/g;
// MDX comments, e.g. `{/* truncate */}`, which may span multiple
// lines - the comment body stops at the first `*/` so that a stray
// `{/*` can't run on into a later comment
const MDX_COMMENT_REGEX = /(?<!\\)\{\s*\/\*(?:(?!\*\/)[\s\S])*\*\/\s*\}/g;

// Returns the content with any code (fenced, indented, or inline)
// replaced by spaces, keeping newlines so that offsets don't change.
// Code is never checked for curly braces, but a `{/*` or `*/}` in
// code mustn't start or end an MDX comment that hides real braces.
function blankOutCode(content) {
  const codeRanges = [];

  visit(
    fromMarkdown(content),
    (node) => node.type === 'code' || node.type === 'inlineCode',
    (node) => {
      codeRanges.push([node.position.start.offset, node.position.end.offset]);
    },
  );

  let result = '';
  let lastEnd = 0;

  for (const [start, end] of codeRanges) {
    result += content.slice(lastEnd, start) + content.slice(start, end).replace(/[^\n]/g, ' ');
    lastEnd = end;
  }

  return result + content.slice(lastEnd);
}

// Returns a function which checks if the given line number and
// column (both 1-based) fall inside an MDX comment in the document
function getMdxCommentChecker(lines) {
  const content = lines.join('\n');
  const ranges = [];

  if (content.includes('/*')) {
    for (const match of blankOutCode(content).matchAll(MDX_COMMENT_REGEX)) {
      ranges.push([match.index, match.index + match[0].length]);
    }
  }

  if (ranges.length === 0) {
    return () => false;
  }

  const lineOffsets = [];
  let offset = 0;

  for (const line of lines) {
    lineOffsets.push(offset);
    offset += line.length + 1;
  }

  return (lineNumber, column) => {
    const position = lineOffsets[lineNumber - 1] + column - 1;

    return ranges.some(([rangeStart, rangeEnd]) => position >= rangeStart && position < rangeEnd);
  };
}

function EMD003(params, onError) {
  const tokens = params.parsers.markdownit.tokens.filter((token) => token.type === 'inline');
  const allowMdxComments = params.config?.allow_mdx_comments === true;
  const isInMdxComment = allowMdxComments ? getMdxCommentChecker(params.lines) : () => false;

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
              if (isInMdxComment(childToken.lineNumber, column)) {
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
