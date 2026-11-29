module.exports = {
	testEnvironment: 'node',
	testMatch: ['<rootDir>/src/**/*.test.ts'],
	transform: {
		'^.+\\.ts$': 'ts-jest'
	},
	collectCoverageFrom: [
		'<rootDir>/src/**/*.ts',
		'!<rootDir>/src/**/*.test.ts',
		'!<rootDir>/src/**/test_utils.ts'
	]
};
