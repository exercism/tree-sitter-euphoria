# tree-sitter-euphoria

This is a [tree-sitter](https://tree-sitter.github.io/) grammar for [Euphoria](https://openeuphoria.org/) 4.x, the version taught on [Exercism's Euphoria track](https://exercism.org/tracks/euphoria). Exercism's representer uses it to parse students' solutions.

## What it covers

The grammar parses:

- `include` (with `as` namespaces), `namespace`, and `with`/`without` directives.
- Functions, procedures and types, with `public`, `export`, `global` and `override` scopes and default parameter values.
- Variable, `constant` and `enum` declarations, at the top level and inside routines.
- Assignments (`=`, `+=`, `-=`, `*=`, `/=`, `&=`) to variables, subscripts and slices, and multiple assignment (`{a, ?, c} = s`).
- `if`/`elsif`/`else`, `ifdef`/`elsifdef`/`elsedef`, `while` (with `with entry` and `label`), `for ... by`, `loop ... until`, `switch` (with `with fallthru` and `case else`), and `return`, `exit`, `continue`, `retry`, `break`, `goto` and `label`.
- Expressions with Euphoria's operator precedence, calls (including namespaced calls such as `re:new()`), subscripts, slices and `$`.
- Integers (decimal, `#FF`, `0x`, `0b`, `0t`, `0d`, with `_` separators), floats, strings with escapes, backtick and `"""` raw strings, characters, sequences, and `--`, `/* */` and `#!` comments.

## Limitations

The grammar doesn't parse these yet:

- `enum type ... end type`.

Euphoria has no statement terminator, so a bare `return` followed by a statement that starts with an expression (such as `return` then `x = 1` on the next line) parses as `return x = 1`. Code after a bare `return` in the same block can't run, so this rarely matters.

## Building and testing

```sh
npx -y tree-sitter-cli@0.25.10 generate
npx -y tree-sitter-cli@0.25.10 test
```

The corpus tests are in `test/corpus/`, one file per area of the language.

## Licence

MIT. See [LICENSE](LICENSE).
