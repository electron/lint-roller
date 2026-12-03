<!-- markdownlint-disable MD046 -->

Start a comment with `{/*`, not {foo}, and end it with `*/}`.

```mdx
{/* an unclosed comment in a code block
```

This {bar} is not inside a comment */}

    {/* an unclosed comment in an indented code block

Nor is this {baz} */}

A real comment {/* comment */} after `code` is fine.

{/* truncate */}
