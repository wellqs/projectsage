// src/theme/index.js
import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  colors: {
    brand: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
    },
    accent: {
      500: '#10b981',
      600: '#059669',
    },
    secondary: {
      500: '#8b5cf6',
      600: '#7c3aed',
    },
  },
  semanticTokens: {
    colors: {
      bgCanvas: { default: 'gray.50', _dark: 'gray.900' },
      bgCard: { default: 'white', _dark: 'gray.800' },
      textMuted: { default: 'gray.600', _dark: 'gray.300' },
    },
  },
  styles: {
    global: {
      'html, body, #root': { height: '100%' },
      body: {
        bg: 'bgCanvas',
      },
    },
  },
  components: {
    Button: {
      defaultProps: { colorScheme: 'brand' },
      baseStyle: { borderRadius: 'md' },
    },
    Input: {
      defaultProps: { focusBorderColor: 'brand.400' },
    },
    Select: {
      defaultProps: { focusBorderColor: 'brand.400' },
    },
    Card: {
      baseStyle: {
        container: { borderRadius: 'md', boxShadow: 'sm', bg: 'bgCard' },
      },
    },
    Alert: {
      baseStyle: { container: { borderRadius: 'md' } },
    },
  },
});

export default theme;

