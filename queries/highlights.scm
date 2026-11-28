; Keywords

[
  "and" "as" "break" "by" "case" "constant" "continue" "do" "else" "elsedef"
  "elsif" "elsifdef" "end" "entry" "enum" "exit" "fallthru" "for" "function"
  "goto" "if" "ifdef" "include" "label" "loop" "namespace" "not" "or"
  "procedure" "retry" "return" "switch" "then" "to" "type" "until" "while"
  "with" "without" "xor"
] @keyword

(scope) @keyword.modifier
(entry_statement) @keyword

; Definitions

(function_definition name: (identifier) @function)
(procedure_definition name: (identifier) @function)
(type_definition name: (identifier) @type.definition)
(parameter name: (identifier) @variable.parameter)
(parameter type: (identifier) @type)
(variable_declaration type: (identifier) @type)
(constant_declarator name: (identifier) @constant)
(enum_member name: (identifier) @constant)

; Calls

(call function: (identifier) @function.call)
(call function: (qualified_identifier name: (identifier) @function.call))

(qualified_identifier namespace: (identifier) @module)
(include_statement namespace: (identifier) @module)
(namespace_statement name: (identifier) @module)

((identifier) @type.builtin
  (#any-of? @type.builtin "atom" "integer" "sequence" "object"))

; Literals

(integer) @number
(float) @number.float
(string) @string
(raw_string) @string
(include_path) @string.special.path
(escape_sequence) @string.escape
(character) @character
(dollar) @constant.builtin

(comment) @comment
(shebang) @comment

; Operators and punctuation

[
  "=" "!=" "<" ">" "<=" ">=" "+" "-" "*" "/" "&"
  "+=" "-=" "*=" "/=" "&=" "?" ".."
] @operator

["(" ")" "[" "]" "{" "}"] @punctuation.bracket
"," @punctuation.delimiter

(identifier) @variable
