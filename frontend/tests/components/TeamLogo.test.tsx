import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TeamLogo } from '../../src/components/TeamLogo.tsx';

describe('TeamLogo', () => {
  it('renders with src', () => {
    render(<TeamLogo src="/images/team.png" alt="Test Team" />);

    const img = screen.getByRole('img', { name: 'Test Team' });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/images/team.png');
  });

  it('renders fallback when no src', () => {
    render(<TeamLogo src={null} alt="No Logo Team" />);

    // Should show initial letter fallback
    expect(screen.getByText('N')).toBeInTheDocument();
  });

  it('renders fallback when src is undefined', () => {
    render(<TeamLogo src={undefined} alt="Undefined Team" />);

    expect(screen.getByText('U')).toBeInTheDocument();
  });

  it('applies size classes correctly', () => {
    const { container, rerender } = render(<TeamLogo src="/test.png" alt="Test" size="sm" />);
    expect(container.firstChild).toHaveClass('w-8', 'h-8');

    rerender(<TeamLogo src="/test.png" alt="Test" size="md" />);
    expect(container.firstChild).toHaveClass('w-12', 'h-12');

    rerender(<TeamLogo src="/test.png" alt="Test" size="lg" />);
    expect(container.firstChild).toHaveClass('w-16', 'h-16');

    rerender(<TeamLogo src="/test.png" alt="Test" size="xl" />);
    expect(container.firstChild).toHaveClass('w-24', 'h-24');
  });

  it('applies custom className', () => {
    const { container } = render(<TeamLogo src="/test.png" alt="Test" className="custom-class" />);

    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('hides fallback when showFallback is false', () => {
    const { container } = render(<TeamLogo src={null} alt="Hidden" showFallback={false} />);

    // Returns empty fragment, so no visible children
    expect(container.children.length).toBe(0);
  });

  it('shows first letter of alt in fallback', () => {
    render(<TeamLogo src={null} alt="Arsenal" />);

    expect(screen.getByText('A')).toBeInTheDocument();
  });
});
