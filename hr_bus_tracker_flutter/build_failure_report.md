# Build Failure Report

## Problem Summary
The project is failing to run `dart run build_runner build` due to a **compilation error in the build script**. This stems from an incompatibility between `retrofit`, `retrofit_generator`, and potentially the underlying `analyzer` package used by the build system.

## Specific Error
The error log indicates a pattern matching exhaustiveness check failure:
```
Error: The type 'Parser' is not exhaustively matched by the switch cases...
- 'Parser.DartMappable' is from ...
```
This error typically occurs when the `retrofit_generator` code uses a switch statement over an enum or sealed class from another package (likely internal annotation parsing) that has added a new case (e.g., `DartMappable`), but the generator hasn't updated to handle it.

## Dependency Version Mismatch
- **Current `pubspec.yaml`**:
    - `retrofit`: `^4.4.1` (Resolves to `4.9.2`)
    - `retrofit_generator`: `^9.1.5` (Resolves to `9.7.0`)
- **Root Cause**: `retrofit_generator` v9.7.0 seems to have a regression or an unhandled case with the latest `retrofit` or `json_annotation` related parsing.

## Attempted Solutions
1.  **Upgrading Dependencies**: Tried moving to the latest versions (`retrofit_generator` 9.x, `retrofit` 4.x), but the issue persists.
2.  **Downgrading Dependencies**: Tried `retrofit_generator` 8.x and 6.x, but ran into `pub` resolution conflicts with other packages (likely `riverpod` or `json_serializable`).

## Next Steps
To resolve this, we need to enforce a set of known compatible versions. I recommend:
1.  **Pinning `retrofit` to `4.1.0`** (strictly).
2.  **Pinning `retrofit_generator` to `8.1.0`** (strictly).
3.  **Downgrading `json_serializable` and `json_annotation`** slightly if needed to match strict constraints.

I will now proceed to apply these strict version constraints to eliminate the unstable combination.
