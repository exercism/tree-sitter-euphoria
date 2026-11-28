; Scopes

(source_file) @local.scope
(function_definition) @local.scope
(procedure_definition) @local.scope
(type_definition) @local.scope
(for_statement) @local.scope

; Definitions

(function_definition name: (identifier) @local.definition.function)
(procedure_definition name: (identifier) @local.definition.function)
(type_definition name: (identifier) @local.definition.type)
(parameter name: (identifier) @local.definition.parameter)
(variable_declarator name: (identifier) @local.definition.var)
(constant_declarator name: (identifier) @local.definition.constant)
(enum_member name: (identifier) @local.definition.constant)
(for_statement variable: (identifier) @local.definition.var)
(include_statement namespace: (identifier) @local.definition.namespace)

; References

(identifier) @local.reference
