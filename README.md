# Relay 21 EntryPoint Type Reproduction

**Author's note:** Generated with Codex (GPT 5.5).

This isolates the `react-relay@21.0.1` `EntryPoint` declaration issue.

The direct comparison is under `scenarios/`:

- `scenarios/relay-21-bundled-types` installs `react-relay@21.0.1` and uses its bundled TypeScript declarations. It fails.
- `scenarios/relay-20-definitelytyped-types` installs `react-relay@20.1.1` plus `@types/react-relay@18.2.1`. It passes.

Both scenario folders use the same TypeScript 6.0.3 compiler flags. They include:

- `src/entrypoint.ts` for direct `EntryPoint<...>` usage.
- `src/conditional-root.ts` for conditional inference through `EntryPointComponent`.

These two files cover separate public type surfaces that Relay should support:

- `entrypoint.ts` represents consumers explicitly annotating an entrypoint object as
  `EntryPoint<EntryPointComponent<...>, Params>`. Relay exports `EntryPoint` as a generic type, so
  direct generic instantiation is expected to work. This is also the most direct manifestation of
  the circular alias problem.
- `conditional-root.ts` represents libraries that accept a `JSResourceReference` and infer whether
  its module is an `EntryPointComponent<...>`. That is the shape used by entrypoint helper APIs:
  they infer query, nested entrypoint, runtime prop, and extra prop types from the root component
  instead of making callers repeat them. This case matters even when user code does not spell
  `EntryPoint<...>` directly, because a broken `EntryPointProps` declaration makes the conditional
  parameter collapse to `never`.

## Run Everything

From this folder, run:

```sh
./run-checks.sh
```

A successful script run means all expected outcomes were observed:

- Relay 21 bundled types fail with `Type 'EntryPoint' is not generic` for direct `EntryPoint<...>`.
- Relay 21 bundled types fail with a `never` parameter for conditional inference through `EntryPointComponent`.
- Relay 20 plus DefinitelyTyped passes both package checks.
- `InternalEntryPointRepresentation` as a type alias fails.
- `InternalEntryPointRepresentation` as an interface passes.
- `EntryPointProps` as a type alias fails in the reduced conditional-inference shape.
- `EntryPointProps` as an interface passes.

## Run The Package Comparison Manually

From this folder:

```sh
cd scenarios/relay-21-bundled-types
npm install
npm run typecheck

cd ../relay-20-definitelytyped-types
npm install
npm run typecheck
```

## Minimal Shape

The root-level minimal files split the issue into smaller pieces.

The direct circularity is:

`EntryPointComponent` -> nested entrypoint constraint -> `EntryPoint<any, any>` -> `InternalEntryPointRepresentation` -> `EntryPointComponent`

The meaningful difference between these files is the declaration form of `InternalEntryPointRepresentation`:

- `src/minimal-alias-fails.ts` uses a `type` alias and fails.
- `src/minimal-interface-passes.ts` uses an `interface` with the same object shape and passes.

The `EntryPointProps` inference reduction uses a generic `acceptRoot` function with a conditional parameter over `JSResourceReference<EntryPointComponent<...>>`:

- `src/minimal-entrypoint-props-alias-fails.ts` uses `EntryPointProps` as a `type` alias and fails with a `never` parameter.
- `src/minimal-entrypoint-props-interface-passes.ts` uses `EntryPointProps` as an `interface` and passes.

The `PreloadProps` comparison keeps `EntryPointProps` as an interface and changes only `PreloadProps`:

- `src/minimal-preload-props-alias-passes.ts` keeps `PreloadProps` as a `type` alias and passes.
- `src/minimal-preload-props-interface-passes.ts` uses `PreloadProps` as an `interface` and also passes.

That is why the candidate upstream patch only changes `InternalEntryPointRepresentation` and `EntryPointProps`, not `PreloadProps`. The helper script runs all minimal checks with the same TypeScript 6.0.3 compiler flags.

## Candidate Upstream Patch

`upstream-relay-21-entrypoint-types.patch` contains the minimal candidate patch against `ReactRelayTypes.d.ts`.
