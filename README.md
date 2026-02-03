# npm-view

CLI to list NPM package versions with optional semver filters. Uses `npm view <package> versions` under the hood and lets you restrict results (e.g. from a minimum version, within a major version, or by semver range).

## Installation

```bash
npm install
# optional: global usage
npm install -g .
```

## Usage

```bash
npm-view <package> [options]
```

### Examples

- List all stable versions of `react` (prereleases excluded by default):

  ```bash
  npm-view react
  ```

- Only versions from 18.0.0 onward:

  ```bash
  npm-view react --from 18.0.0
  ```

- Only versions within major 2 (2.x.x):

  ```bash
  npm-view react --major 2
  ```

- Arbitrary semver range:

  ```bash
  npm-view react --range "^18.0.0"
  npm-view react --range ">=17.0.0 <19.0.0"
  ```

- Include prerelease versions:

  ```bash
  npm-view react --prerelease
  ```

- Latest version per major:

  ```bash
  npm-view react --latest-per-major
  ```

- Limit output and JSON:

  ```bash
  npm-view react --limit 10 --json
  ```

- Show help and all options:

  ```bash
  npm-view --help
  ```

## Options

| Option | Short | Description |
|--------|-------|-------------|
| `--from <version>` | `-f` | Only versions >= this version |
| `--to <version>` | `-t` | Only versions <= this version |
| `--major <number>` | `-M` | Only versions within this major (e.g. `2` for 2.x.x) |
| `--range <range>` | `-r` | Semver range (e.g. `^2.0.0` or `>=1.0.0 <2.0.0`) |
| `--prerelease` | | Include prerelease versions (default: excluded) |
| `--limit <number>` | `-n` | Maximum number of versions to output |
| `--sort <order>` | | `asc` (oldest first) or `desc` (newest first). Default: `desc` |
| `--json` | | Output as JSON array |
| `--latest-per-major` | | Show only the latest version per major version |
| `--valid-only` | | Skip invalid semver entries from registry |
| `--registry <url>` | | Use custom registry URL |
| `--help` | `-h` | Display help |

## Errors

On failure the tool prints a message prefixed with `npm-view:` and exits with code 1, for example:

- Package not found (404)
- No versions returned
- Invalid version or range in options
- No versions match the given filters

## License

MIT
