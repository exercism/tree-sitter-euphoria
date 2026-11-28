package tree_sitter_euphoria_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_euphoria "github.com/exercism/tree-sitter-euphoria/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_euphoria.Language())
	if language == nil {
		t.Errorf("Error loading Euphoria grammar")
	}
}
