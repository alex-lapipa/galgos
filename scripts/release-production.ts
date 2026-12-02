// The prior bootstrap mutated production from application compilation.
// Keep the command fail-closed until the separate publication workflow has
// passed the Neon preview rehearsal.
console.error('Production database release is disabled pending a reviewed migration and publication workflow.');
process.exitCode = 1;
