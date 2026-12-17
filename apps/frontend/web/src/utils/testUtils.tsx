/**
 * This utility file provides a custom render function for testing React components with necessary providers.
 *
 * References:
 * - [StackOverflow: Using React Testing Library with Providers](https://stackoverflow.com/questions/77403631/using-react-testing-library-how-to-wrap-all-my-test-component-with-providers)
 */

import { MantineProvider } from '@mantine/core';
import { render, type RenderOptions } from '@testing-library/react';
import { type ReactElement } from 'react';

import theme, { resolver } from '../theme';

const BaseProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <MantineProvider theme={theme} cssVariablesResolver={resolver}>
      {children}
    </MantineProvider>
  );
};

/**
 * Custom render function that wraps the UI component with necessary providers for testing.
 * This ensures that the component has access to the required context and theme during tests.
 *
 * @param ui - The React element to render.
 * @param options - Optional render options to customize the rendering behavior.
 * @returns The result of the render function from React Testing Library.
 */
const customRender = (ui: ReactElement, options?: RenderOptions) =>
  render(ui, { wrapper: BaseProviders, ...options });

export * from '@testing-library/react';

export { customRender as render };
