#!/usr/bin/env bash
set -u

TS_VERSION="6.0.3"
TSC_FLAGS=(--noEmit --skipLibCheck --strict --target ES2022 --module NodeNext --moduleResolution NodeNext)
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STATUS=0

check_should_fail() {
	local label="$1"
	shift
	echo
	echo "== ${label} should fail =="
	if "$@"; then
		echo "Unexpected pass: ${label}"
		STATUS=1
	else
		echo "Expected failure observed: ${label}"
	fi
}

check_should_pass() {
	local label="$1"
	shift
	echo
	echo "== ${label} should pass =="
	if "$@"; then
		echo "Expected success observed: ${label}"
	else
		echo "Unexpected failure: ${label}"
		STATUS=1
	fi
}

run_minimal_tsc() {
	npx -p "typescript@${TS_VERSION}" tsc "${TSC_FLAGS[@]}" "$1"
}

echo "Using TypeScript ${TS_VERSION} for every typecheck."

echo
echo "== Install Relay 21 bundled-types scenario =="
cd "${ROOT}/scenarios/relay-21-bundled-types" || exit 1
npm install --silent --no-audit --no-fund || exit 1
check_should_fail "Relay 21 direct EntryPoint" npm run --silent typecheck:entrypoint
check_should_fail "Relay 21 conditional root inference" npm run --silent typecheck:conditional-root

echo
echo "== Install Relay 20 DefinitelyTyped scenario =="
cd "${ROOT}/scenarios/relay-20-definitelytyped-types" || exit 1
npm install --silent --no-audit --no-fund || exit 1
check_should_pass "Relay 20 direct EntryPoint" npm run --silent typecheck:entrypoint
check_should_pass "Relay 20 conditional root inference" npm run --silent typecheck:conditional-root

cd "${ROOT}" || exit 1
check_should_fail "InternalEntryPointRepresentation alias" run_minimal_tsc src/minimal-alias-fails.ts
check_should_pass "InternalEntryPointRepresentation interface" run_minimal_tsc src/minimal-interface-passes.ts
check_should_fail "EntryPointProps alias" run_minimal_tsc src/minimal-entrypoint-props-alias-fails.ts
check_should_pass "EntryPointProps interface" run_minimal_tsc src/minimal-entrypoint-props-interface-passes.ts
check_should_pass "PreloadProps alias" run_minimal_tsc src/minimal-preload-props-alias-passes.ts
check_should_pass "PreloadProps interface" run_minimal_tsc src/minimal-preload-props-interface-passes.ts

echo
if [[ "${STATUS}" -eq 0 ]]; then
	echo "All expected outcomes observed."
else
	echo "One or more outcomes were unexpected."
fi

exit "${STATUS}"
