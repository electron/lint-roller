This blog post has a summary before the truncate marker.

{/* truncate */}

Inline MDX comments {/* like this one */} are fine, as are
{/*comments without spaces*/} and {  /* extra whitespace */  }.

{/*
  MDX comments can also span
  multiple lines
*/}

> {/* quoted comment */}

- {/* list item comment */}

Braces inside a comment {/* see {foo} */} are fine too.

{/*
  <Foo bar={1} />
*/}

{/*
  A multi-line comment with {braces} in it
*/}

{/* {a} and {b} */}

Two comments {/* one */} on one line {/* two */}.

{/* comments don't nest, so this {/* is all one comment */}

{/*
  <Foo bar={{ a: 1 }} />
  {notes}
*/}
