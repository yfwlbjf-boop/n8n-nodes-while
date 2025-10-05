# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Conditional loop support (continue while condition is true)
- Loop counter variable access
- Parallel batch processing
- Loop progress tracking
- Performance optimizations for large datasets

## [1.0.0] - 2025-01-XX

### Added
- 🎉 Initial release of n8n-nodes-while
- ✨ Basic loop functionality to iterate through items
- ✨ Configurable batch size parameter
- ✨ Dual output mechanism (loop and done outputs)
- ✨ Array field support with two modes:
  - Field name string (e.g., `users`)
  - Expression support (e.g., `{{ $json.users }}`)
- ✨ Automatic wrapping of simple values (numbers, strings) into object format
- ✨ Reset option to reinitialize loop state
- ✨ Binary data pass-through support
- ✨ Proper pairedItem tracking for n8n data flow
- 📚 Comprehensive documentation with 5 usage examples
- 📚 Detailed project documentation for AI implementation
- 📚 Complete NPM publish guide

### Technical Details
- Implemented using TypeScript
- Full type definitions included
- Deep cloning of data to prevent reference issues
- Context-based state management for loop persistence
- Support for nested loops
- Handles arrays of objects and simple values

### Features

#### Core Functionality
- Process items one by one or in batches
- Loop through input items automatically
- Extract and loop through arrays from input data
- Maintain loop state across executions
- Clean separation of loop and done outputs

#### Parameters
- **Batch Size**: Control how many items to process per iteration (default: 1)
- **Reset**: Option to reset loop state and reinitialize
- **Array Field Name**: Optional parameter to specify array field or expression

#### Data Handling
- Supports object arrays: `[{id:1}, {id:2}]`
- Supports simple value arrays: `[1, 2, 3]` → `[{value:1}, {value:2}, {value:3}]`
- Supports string arrays: `["a", "b"]` → `[{value:"a"}, {value:"b"}]`
- Preserves binary data throughout the loop
- Proper error handling with clear error messages

### Compatibility
- ✅ Tested with n8n version 1.0.0+
- ✅ Compatible with n8n community nodes API v1

### Known Limitations
- Does not support infinite loops (requires finite item count)
- Loop state resets when workflow is restarted
- Maximum recommended items: 10,000 (for performance)

### Documentation
- README.md with installation and usage instructions
- 5 detailed usage examples
- Common Q&A section
- Development guide for contributors
- Complete NPM publishing guide
- AI implementation documentation

### Files Included
- Compiled node files in `dist/` directory
- Type definitions
- Node metadata (While.node.json)
- Complete documentation

---

## Version History

### How to Read This Changelog

- **[Unreleased]** - Planned features and changes not yet released
- **[X.Y.Z]** - Released versions with date

### Version Number Meaning

Following [Semantic Versioning](https://semver.org/):

- **MAJOR version** (X.0.0) - Incompatible API changes
- **MINOR version** (0.X.0) - Add functionality in a backward compatible manner
- **PATCH version** (0.0.X) - Backward compatible bug fixes

### Change Categories

- **Added** - New features
- **Changed** - Changes in existing functionality
- **Deprecated** - Soon-to-be removed features
- **Removed** - Removed features
- **Fixed** - Bug fixes
- **Security** - Security vulnerability fixes

---

## Future Releases

### [1.1.0] - Planned

#### Planned Features
- Add loop counter variable accessible in expressions
- Add option to limit maximum iterations with custom error message
- Add loop metadata output (current index, total items, etc.)
- Improve error messages with more context
- Add support for custom loop variable names

### [1.0.1] - Planned (Bug Fixes)

#### Potential Fixes
- Performance improvements for large datasets
- Memory optimization for long-running loops
- Better error handling for edge cases

---

## Migration Guides

### Migrating to 1.0.0

This is the initial release, no migration needed.

---

## Development Notes

### Release Process

1. Update version in `package.json`
2. Update CHANGELOG.md with new version and date
3. Commit changes: `git commit -m "Release vX.Y.Z"`
4. Create git tag: `git tag vX.Y.Z`
5. Push changes: `git push && git push --tags`
6. Build project: `npm run build`
7. Publish to npm: `npm publish`

### Testing Checklist

Before each release:

- [ ] All unit tests pass
- [ ] Manual testing with various data types
- [ ] Test with different batch sizes (1, 5, 10, 100)
- [ ] Test array field with field name
- [ ] Test array field with expression
- [ ] Test simple value arrays
- [ ] Test object arrays
- [ ] Test binary data pass-through
- [ ] Test reset functionality
- [ ] Test nested loops
- [ ] Test with n8n latest version
- [ ] Documentation is up-to-date
- [ ] Examples work correctly

---

## Support

- 📖 [Documentation](https://github.com/your-username/n8n-nodes-while#readme)
- 🐛 [Report Bug](https://github.com/your-username/n8n-nodes-while/issues)
- 💡 [Request Feature](https://github.com/your-username/n8n-nodes-while/issues)
- 💬 [Discussions](https://github.com/your-username/n8n-nodes-while/discussions)

---

## Contributors

Thanks to all contributors who have helped make this project better!

<!-- This section will be updated as contributors join -->

---

## Links

- [NPM Package](https://www.npmjs.com/package/n8n-nodes-while)
- [GitHub Repository](https://github.com/your-username/n8n-nodes-while)
- [n8n Official Documentation](https://docs.n8n.io/)
- [n8n Community Nodes](https://docs.n8n.io/integrations/community-nodes/)

---

**[Unreleased]**: https://github.com/your-username/n8n-nodes-while/compare/v1.0.0...HEAD
**[1.0.0]**: https://github.com/your-username/n8n-nodes-while/releases/tag/v1.0.0
