import type { EntryPoint, EntryPointComponent } from 'react-relay';

type NoQueries = Record<string, never>;
type NoNestedEntryPoints = Record<string, never>;
type NoRuntimeProps = Record<string, never>;
type NoExtraProps = Record<string, never>;
type NoParams = Record<string, never>;

type RootComponent = EntryPointComponent<
	NoQueries,
	NoNestedEntryPoints,
	NoRuntimeProps,
	NoExtraProps
>;

export type ExampleEntryPoint = EntryPoint<RootComponent, NoParams>;
