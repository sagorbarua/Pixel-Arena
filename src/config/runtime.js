export function resolveMode(env) {
    const mode = env.VITE_APP_MODE || (env.DEV ? 'demo' : 'disabled');
    return mode === 'demo' ? 'demo' : 'disabled';
}
