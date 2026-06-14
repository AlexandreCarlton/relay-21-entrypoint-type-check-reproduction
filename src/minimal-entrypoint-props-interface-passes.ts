type OperationType = { response: unknown; variables: unknown };
type ComponentType<TProps> = (props: TProps) => unknown;
type JSResourceReference<TModule> = { load(): Promise<TModule> };

type PreloadedQueries<TPreloadedQueries> = TPreloadedQueries extends Record<string, OperationType>
	? { [T in keyof TPreloadedQueries]: TPreloadedQueries[T]['response'] }
	: never;

interface EntryPointProps<
	TPreloadedQueries,
	_TNestedEntryPoints,
	TRuntimeProps,
	_TExtraProps,
> extends Readonly<{
	props: TRuntimeProps;
	queries: PreloadedQueries<TPreloadedQueries>;
}> {}

type EntryPointComponent<
	TPreloadedQueries extends Record<string, OperationType>,
	TNestedEntryPoints extends Record<string, unknown>,
	TRuntimeProps extends Record<string, unknown>,
	TExtraProps extends Record<string, unknown> | null,
> = ComponentType<EntryPointProps<TPreloadedQueries, TNestedEntryPoints, TRuntimeProps, TExtraProps>>;

function acceptRoot<Root>(
	value: Root extends JSResourceReference<
		EntryPointComponent<infer PreloadedQueries, infer NestedEntryPoints, infer RuntimeProps, infer ExtraProps>
	>
		? { root: Root }
		: never,
): unknown {
	return value;
}

type UserQuery = {
	response: { user: { name: string } };
	variables: { id: string };
};

type Props = EntryPointProps<
	{ userQuery: UserQuery },
	Record<string, never>,
	Record<string, never>,
	Record<string, never>
>;

const Component = (_props: Props) => null;
const root: JSResourceReference<typeof Component> = { load: async () => Component };

export const example = acceptRoot({ root });
