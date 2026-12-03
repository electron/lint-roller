Not a comment {/* a */ x} but this is {/* b */}.

```js
const fn = ({ /* options */ ...rest }) => rest;
```

{/* truncate */}

{/* stray opener */ x} which wraps
onto another line before {/* a real comment */}.

{/* closed without a brace */ and then {foo}

{/* this one is never closed, so {bar} is still reported

# Foo {/* #bar /*}
