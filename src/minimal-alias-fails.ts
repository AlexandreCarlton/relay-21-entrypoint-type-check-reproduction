type EntryPointComponent<
	TNestedEntryPoints extends Record<string, EntryPoint<any, any> | undefined>,
> = {
	entryPoints: TNestedEntryPoints;
};

type InternalEntryPointRepresentation<
	TParams extends Record<string, unknown>,
	TNestedEntryPoints extends Record<string, EntryPoint<any, any> | undefined>,
> = {
	root: EntryPointComponent<TNestedEntryPoints>;
	params: TParams;
};

export type EntryPoint<
	TComponent,
	TParams extends Record<string, unknown> = Record<string, unknown>,
> = InternalEntryPointRepresentation<
	TParams,
	TComponent extends EntryPointComponent<infer TNestedEntryPoints>
		? TNestedEntryPoints
		: never
>;

type Root = EntryPointComponent<Record<string, never>>;

export type Fails = EntryPoint<Root, Record<string, never>>;
