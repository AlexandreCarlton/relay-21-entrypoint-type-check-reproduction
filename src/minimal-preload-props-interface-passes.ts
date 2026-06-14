type OperationType = { response: unknown; variables: unknown };
type ComponentType<TProps> = (props: TProps) => unknown;
type JSResourceReference<TModule> = { load(): Promise<TModule> };

type ThinQueryParams<TQuery extends OperationType> = {
	variables: TQuery['variables'];
};

type ThinQueryParamsObject<TPreloadedQueries extends Record<string, OperationType>> = {
	[K in keyof TPreloadedQueries]: ThinQueryParams<TPreloadedQueries[K]>;
};

type PreloadedQueries<TPreloadedQueries> = TPreloadedQueries extends Record<string, OperationType>
	? { [T in keyof TPreloadedQueries]: TPreloadedQueries[T]['response'] }
	: never;

interface PreloadProps<
	_TPreloadParams extends Record<string, unknown>,
	TPreloadedQueries extends Record<string, OperationType>,
	_TNestedEntryPoints extends Record<string, unknown>,
	_TExtraProps extends Record<string, unknown> | null,
> extends Readonly<{
	queries?: ThinQueryParamsObject<TPreloadedQueries>;
}> {}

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

function acceptEntryPoint<Root>(
	value: Root extends JSResourceReference<
		EntryPointComponent<infer PreloadedQueries, infer NestedEntryPoints, infer RuntimeProps, infer ExtraProps>
	>
		? {
				getPreloadProps: () => PreloadProps<
					Record<string, never>,
					PreloadedQueries,
					NestedEntryPoints,
					ExtraProps
				>;
				root: Root;
			}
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

export const example = acceptEntryPoint({
	root,
	getPreloadProps: () => ({
		queries: {
			userQuery: {
				variables: { id: '1' },
			},
		},
	}),
});
