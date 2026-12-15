import HSCollapse from './core';

window.addEventListener('load', () => {
	HSCollapse.autoInit();
});

if (typeof window !== 'undefined') {
	window.HSCollapse = HSCollapse;
}
