import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner.tsx';

describe('LoadingSpinner', () => {
  it('renders spinner container', () => {
    const { container } = render(<LoadingSpinner />);

    expect(container.firstChild).toHaveClass('flex', 'items-center', 'justify-center');
  });

  it('renders spinning element', () => {
    const { container } = render(<LoadingSpinner />);

    const spinner = container.querySelector('.w-12.h-12');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('border-4', 'rounded-full');
  });

  it('has minimum height', () => {
    const { container } = render(<LoadingSpinner />);

    expect(container.firstChild).toHaveClass('min-h-[200px]');
  });
});
