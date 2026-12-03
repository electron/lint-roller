{/* truncate */}

An MDX comment {/* comment */} does not excuse {foo} on the same line.

{ not a comment }

But {foo} before an MDX comment {/* comment */} is not fine.

{/* see {foo} */} does not excuse {bar} either.

{/*
  A multi-line comment with {braces} in it
*/} followed by {baz}.

{/*
  {/* this inner comment ends the outer one */}
  so {qux} is not inside a comment
*/}

## Heading {/* #bar */} with {baz}

## Heading with a custom ID {/* comment */} {#custom-id}

<!-- markdownlint-disable-next-line MD003 -->
Setext heading {/* comment */} with {qux}
-----------------------------------------
