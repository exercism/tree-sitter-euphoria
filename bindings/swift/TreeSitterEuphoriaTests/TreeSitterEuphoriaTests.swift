import XCTest
import SwiftTreeSitter
import TreeSitterEuphoria

final class TreeSitterEuphoriaTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_euphoria())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Euphoria grammar")
    }
}
