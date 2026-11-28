/**
 * @file Tree-sitter grammar for Euphoria 4, used by Exercism's representer
 * @author Exercism
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  logical: 1,
  compare: 2,
  concat: 3,
  additive: 4,
  multiplicative: 5,
  unary: 6,
  postfix: 7,
};

const commaSep1 = (rule) => seq(rule, repeat(seq(',', rule)));
const commaSep = (rule) => optional(commaSep1(rule));

module.exports = grammar({
  name: 'euphoria',

  word: $ => $.identifier,

  extras: $ => [/\s/, $.comment],


  rules: {
    source_file: $ => seq(optional($.shebang), repeat($._top_level)),

    shebang: _ => token(seq('#!', /.*/)),

    _top_level: $ => choice(
      $.include_statement,
      $.namespace_statement,
      $.with_directive,
      $.function_definition,
      $.procedure_definition,
      $.type_definition,
      $.constant_declaration,
      $.enum_declaration,
      $.variable_declaration,
      $._statement,
    ),

    scope: _ => choice('public', 'export', 'global', 'override'),

    include_statement: $ => seq(
      optional($.scope),
      'include',
      field('path', choice($.string, $.include_path)),
      optional(seq('as', field('namespace', $.identifier))),
    ),

    include_path: _ => /[^\s"]+/,

    namespace_statement: $ => seq('namespace', field('name', $.identifier)),

    with_directive: $ => prec.right(seq(
      choice('with', 'without'),
      $.identifier,
      optional(choice(
        $.sequence,
        seq(choice('=', '+=', '&='), $.sequence),
      )),
    )),

    // Routines

    function_definition: $ => seq(
      optional($.scope),
      'function',
      field('name', $.identifier),
      field('parameters', $.parameter_list),
      field('body', optional($.block)),
      'end', 'function',
    ),

    procedure_definition: $ => seq(
      optional($.scope),
      'procedure',
      field('name', $.identifier),
      field('parameters', $.parameter_list),
      field('body', optional($.block)),
      'end', 'procedure',
    ),

    type_definition: $ => seq(
      optional($.scope),
      'type',
      field('name', $.identifier),
      field('parameters', $.parameter_list),
      field('body', optional($.block)),
      'end', 'type',
    ),

    parameter_list: $ => seq('(', commaSep($.parameter), ')'),

    parameter: $ => seq(
      field('type', $._type),
      field('name', $.identifier),
      optional(seq('=', field('default', $._expression))),
    ),

    _type: $ => choice($.identifier, $.qualified_identifier),

    block: $ => repeat1($._block_item),

    _block_item: $ => choice(
      $.variable_declaration,
      $.constant_declaration,
      $.enum_declaration,
      $.with_directive,
      $._statement,
    ),

    // Declarations

    variable_declaration: $ => seq(
      optional($.scope),
      field('type', $._type),
      commaSep1($.variable_declarator),
    ),

    variable_declarator: $ => seq(
      field('name', $.identifier),
      optional(seq('=', field('value', $._expression))),
    ),

    constant_declaration: $ => seq(
      optional($.scope),
      'constant',
      commaSep1($.constant_declarator),
      optional(seq(',', '$')),
    ),

    constant_declarator: $ => seq(
      field('name', $.identifier),
      '=',
      field('value', $._expression),
    ),

    enum_declaration: $ => seq(
      optional($.scope),
      'enum',
      optional(seq('by', optional(choice('+', '-', '*', '/')), $._expression)),
      commaSep1($.enum_member),
      optional(seq(',', '$')),
    ),

    enum_member: $ => seq(
      field('name', $.identifier),
      optional(seq('=', field('value', $._expression))),
    ),

    // Statements

    _statement: $ => choice(
      $.assignment_statement,
      $.multiple_assignment,
      $.call_statement,
      $.print_statement,
      $.if_statement,
      $.ifdef_statement,
      $.while_statement,
      $.for_statement,
      $.loop_statement,
      $.switch_statement,
      $.return_statement,
      $.exit_statement,
      $.continue_statement,
      $.retry_statement,
      $.break_statement,
      $.goto_statement,
      $.label_statement,
      $.entry_statement,
    ),

    lvalue: $ => seq(
      choice($.identifier, $.qualified_identifier),
      repeat(choice($.index, $.slice)),
    ),

    assignment_statement: $ => seq(
      field('left', $.lvalue),
      field('operator', choice('=', '+=', '-=', '*=', '/=', '&=')),
      field('right', $._expression),
    ),

    multiple_assignment: $ => seq(
      '{',
      commaSep1(choice($.identifier, alias('?', $.placeholder))),
      '}',
      '=',
      field('right', $._expression),
    ),

    call_statement: $ => $.call,

    print_statement: $ => seq('?', $._expression),

    if_statement: $ => seq(
      'if', field('condition', $._expression), 'then',
      field('consequence', optional($.block)),
      repeat($.elsif_clause),
      optional($.else_clause),
      'end', 'if',
    ),

    elsif_clause: $ => seq(
      'elsif', field('condition', $._expression), 'then',
      field('consequence', optional($.block)),
    ),

    else_clause: $ => seq('else', field('body', optional($.block))),

    ifdef_statement: $ => seq(
      'ifdef', field('condition', $._expression), 'then',
      repeat($._top_level),
      repeat(seq('elsifdef', $._expression, 'then', repeat($._top_level))),
      optional(seq('elsedef', repeat($._top_level))),
      'end', 'ifdef',
    ),

    _loop_options: $ => repeat1(choice(
      seq('with', 'entry'),
      seq('label', $.string),
    )),

    while_statement: $ => seq(
      'while', field('condition', $._expression),
      optional($._loop_options),
      'do',
      field('body', optional($.block)),
      'end', 'while',
    ),

    for_statement: $ => seq(
      'for', field('variable', $.identifier), '=',
      field('start', $._expression),
      'to', field('end', $._expression),
      optional(seq('by', field('step', $._expression))),
      optional($._loop_options),
      'do',
      field('body', optional($.block)),
      'end', 'for',
    ),

    loop_statement: $ => seq(
      'loop',
      optional($._loop_options),
      'do',
      field('body', optional($.block)),
      'until', field('condition', $._expression),
      'end', 'loop',
    ),

    entry_statement: _ => 'entry',

    switch_statement: $ => seq(
      'switch', field('value', $._expression),
      optional(seq('with', 'fallthru')),
      optional(seq('label', $.string)),
      'do',
      repeat($.case_clause),
      'end', 'switch',
    ),

    case_clause: $ => seq(
      'case',
      choice(
        'else',
        seq(commaSep1($._expression), 'then'),
      ),
      field('body', optional($.block)),
    ),

    return_statement: $ => prec.right(seq('return', optional($._expression))),

    exit_statement: $ => prec.right(seq('exit', optional(choice($.string, $.integer)))),

    continue_statement: $ => prec.right(seq('continue', optional(choice($.string, $.integer)))),

    retry_statement: $ => prec.right(seq('retry', optional(choice($.string, $.integer)))),

    break_statement: $ => prec.right(seq('break', optional(choice($.string, $.integer)))),

    goto_statement: $ => seq('goto', $.string),

    label_statement: $ => seq('label', $.string),

    // Expressions

    _expression: $ => choice(
      $.identifier,
      $.qualified_identifier,
      $.integer,
      $.float,
      $.string,
      $.raw_string,
      $.character,
      $.sequence,
      $.dollar,
      $.call,
      $.subscript_expression,
      $.slice_expression,
      $.unary_expression,
      $.binary_expression,
      $.parenthesized_expression,
    ),

    qualified_identifier: $ => seq(
      field('namespace', $.identifier),
      token.immediate(':'),
      field('name', alias(token.immediate(/[A-Za-z_][A-Za-z0-9_]*/), $.identifier)),
    ),

    dollar: _ => '$',

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    call: $ => prec(PREC.postfix, seq(
      field('function', choice($.identifier, $.qualified_identifier)),
      field('arguments', $.argument_list),
    )),

    argument_list: $ => seq(
      '(',
      optional(seq(
        optional($._expression),
        repeat(seq(',', optional($._expression))),
      )),
      ')',
    ),

    index: $ => seq('[', $._expression, ']'),

    slice: $ => seq('[', field('start', $._expression), '..', field('end', $._expression), ']'),

    subscript_expression: $ => prec(PREC.postfix, seq(
      field('value', $._expression),
      $.index,
    )),

    slice_expression: $ => prec(PREC.postfix, seq(
      field('value', $._expression),
      $.slice,
    )),

    unary_expression: $ => prec(PREC.unary, seq(
      field('operator', choice('-', '+', 'not')),
      field('operand', $._expression),
    )),

    binary_expression: $ => {
      const table = [
        [PREC.logical, choice('and', 'or', 'xor')],
        [PREC.compare, choice('=', '!=', '<', '>', '<=', '>=')],
        [PREC.concat, '&'],
        [PREC.additive, choice('+', '-')],
        [PREC.multiplicative, choice('*', '/')],
      ];
      return choice(...table.map(([p, op]) => prec.left(p, seq(
        field('left', $._expression),
        field('operator', op),
        field('right', $._expression),
      ))));
    },

    sequence: $ => seq(
      '{',
      optional(seq(
        commaSep1($._expression),
        optional(','),
      )),
      '}',
    ),

    // Literals

    identifier: _ => /[A-Za-z_][A-Za-z0-9_]*/,

    integer: _ => token(choice(
      /[0-9][0-9_]*/,
      /#[0-9A-Fa-f_]+/,
      /0[xX][0-9A-Fa-f_]+/,
      /0[bB][01_]+/,
      /0[tToO][0-7_]+/,
      /0[dD][0-9_]+/,
    )),

    float: _ => token(choice(
      /[0-9][0-9_]*\.[0-9][0-9_]*([eE][+-]?[0-9]+)?/,
      /\.[0-9][0-9_]*([eE][+-]?[0-9]+)?/,
      /[0-9][0-9_]*[eE][+-]?[0-9]+/,
    )),

    string: $ => seq(
      '"',
      repeat(choice($.string_content, $.escape_sequence)),
      token.immediate('"'),
    ),

    string_content: _ => token.immediate(prec(1, /[^"\\\n]+/)),

    escape_sequence: _ => token.immediate(seq(
      '\\',
      choice(
        /x[0-9A-Fa-f]{2}/,
        /u[0-9A-Fa-f]{4}/,
        /U[0-9A-Fa-f]{8}/,
        /[^xuU]/,
      ),
    )),

    raw_string: _ => token(choice(
      seq('`', /[^`]*/, '`'),
      seq('"""', /([^"]|"[^"]|""[^"])*/, '"""'),
    )),

    character: $ => seq(
      '\'',
      choice(
        alias(token.immediate(/[^'\\]/), $.character_content),
        $.escape_sequence,
      ),
      token.immediate('\''),
    ),

    comment: _ => token(choice(
      seq('--', /.*/),
      seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/'),
    )),
  },
});
