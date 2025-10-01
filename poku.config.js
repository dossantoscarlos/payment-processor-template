export default {
	testMatch: ['tests/unit/**/*.test.js'],
	coverage: {
		enabled: true,
		reporter: ['text', 'html'],
		include: ['src/services/**/*.js'],
		exclude: ['node_modules/**', 'tests/**']
	},
	module: {
		type: 'esm'
	}
}
