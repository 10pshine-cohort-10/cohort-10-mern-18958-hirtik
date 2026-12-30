module.exports = {
  testEnvironment: "jsdom",
  setupFiles: ["<rootDir>/src/jestPolyfills.cjs"],
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.ts"],
  moduleNameMapper: {
    "\\.(css|less|scss|sass)$": "identity-obj-proxy",
    "^.*/config/env$": "<rootDir>/src/__mocks__/env.ts",
  },
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: {
          target: "ES2022",
          jsx: "react-jsx",
          module: "commonjs",
          esModuleInterop: true,
          verbatimModuleSyntax: false,
          types: ["jest", "node", "vite/client"],
        },
      },
    ],
  },
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/main.tsx",
    "!src/vite-env.d.ts",
    "!src/config/env.ts",
    "!src/__mocks__/**",
    "!src/setupTests.ts",
  ],
  coverageReporters: ["lcov", "text"],
};
