/**
 * Safe serialization for JSON-LD blocks.
 *
 * `set:html` writes its argument into the document verbatim — that is the whole
 * point of the directive, and it is why Astro makes you type `set:html` rather
 * than letting it happen by accident. Everywhere else in this codebase Astro
 * escapes interpolated values automatically; inside these two structured-data
 * scripts it does not.
 *
 * `JSON.stringify` alone is NOT sufficient there, which is easy to get wrong
 * because it looks like it should be. It escapes quotes and backslashes, but it
 * has no reason to escape `<` or `/` — they are ordinary characters in a JSON
 * string. So a title containing the literal text `</script>` serializes
 * unchanged, and an HTML parser scanning for the end of the script element
 * stops there, ends the block early, and treats everything after it as markup:
 *
 *   { "name": "Camp </script><script>alert(1)</script>" }
 *                    ^ the script element ends here, not where Astro intended
 *
 * Verified 9 August 2026 with Node: `JSON.stringify` leaves the sequence intact.
 *
 * TODAY THIS IS NOT EXPLOITABLE, and it is worth being precise about why rather
 * than overstating it. Every value reaching these blocks is authored by the
 * officer team in `src/content/` and reviewed before `publishState` flips to
 * `published`; none of it comes from a visitor, a query string, or an API. The
 * site is static, so there is no request-time input at all.
 *
 * It is fixed anyway because the cost is one function and the assumption it
 * depends on is invisible at the call site. Nothing in a Markdown page title
 * warns an author that certain characters escape into executable markup, and
 * "the input happens to be trusted" is a property of today's content, not of
 * the code. If a future contributor wires a program title through from a form,
 * a CMS, or a partner feed, this stops being theoretical — and nobody will
 * remember to revisit it.
 *
 * The escaping below is the standard treatment and does not change what the
 * JSON means: `<` and `>` parse back to `<` and `>` identically, and
 * the U+2028/U+2029 pair are line terminators that are legal in JSON but not in
 * JavaScript string literals.
 */
export function jsonLdScript(data: unknown): string {
  /*
    U+2028 and U+2029 are built with String.fromCharCode rather than typed as
    literal characters. They ARE line terminators to a JavaScript parser, so
    pasting them straight into a regex literal ends the literal mid-expression.
    That is not hypothetical — the first version of this file did exactly that
    and the build died with "Unterminated regular expression". Constructing them
    by code point keeps the source plain ASCII and impossible to break by a
    copy-paste or an editor that normalises whitespace.
  */
  const LINE_SEPARATORS = new RegExp(
    `[${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]`,
    'g'
  );

  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(LINE_SEPARATORS, (c) =>
      c === String.fromCharCode(0x2028) ? '\\u2028' : '\\u2029'
    );
}
