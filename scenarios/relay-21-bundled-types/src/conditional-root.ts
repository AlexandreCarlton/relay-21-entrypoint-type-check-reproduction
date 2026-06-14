import type { EntryPointComponent, EntryPointProps, JSResourceReference } from 'react-relay';

const Component = (
	_props: EntryPointProps<
		Record<string, never>,
		Record<string, never>,
		Record<string, never>,
		Record<string, never>
	>,
) => null;

const root = {} as JSResourceReference<typeof Component>;

function acceptRoot<Root>(
	value: Root extends JSResourceReference<EntryPointComponent<any, any, any, any>>
		? { root: Root }
		: never,
): unknown {
	return value;
}

export const example = acceptRoot({ root });
