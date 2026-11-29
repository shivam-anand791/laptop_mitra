module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.ts', '**/*.test.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.json' }],
  },
  moduleNameMapper: {
    '^react-native$': '<rootDir>/src/__mocks__/react-native.ts',
    '^@expo/vector-icons$': '<rootDir>/src/__mocks__/expo-vector-icons.ts',
    '^expo-constants$': '<rootDir>/src/__mocks__/expo-constants.ts',
    '^expo-device$': '<rootDir>/src/__mocks__/expo-device.ts',
    '^expo-secure-store$': '<rootDir>/src/__mocks__/expo-secure-store.ts',
    '^expo-notifications$': '<rootDir>/src/__mocks__/expo-notifications.ts',
    '^@expo-google-fonts/(.*)$': '<rootDir>/src/__mocks__/expo-google-fonts.ts',
    '^expo-font$': '<rootDir>/src/__mocks__/expo-google-fonts.ts',
    '^expo-haptics$': '<rootDir>/src/__mocks__/expo-haptics.ts',
    '^expo-status-bar$': '<rootDir>/src/__mocks__/expo-status-bar.ts',
    '^expo-linear-gradient$': '<rootDir>/src/__mocks__/expo-linear-gradient.ts',
    '^phosphor-react-native$': '<rootDir>/src/__mocks__/phosphor-react-native.ts',
    '^react-native-svg$': '<rootDir>/src/__mocks__/react-native-svg.ts',
  },
};
