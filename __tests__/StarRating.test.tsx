import { fireEvent, render, screen } from '@testing-library/react-native';

import StarRating from '../src/components/StarRating';

// The real icon font needs native assets; render the icon name as text instead.
jest.mock('@expo/vector-icons/Ionicons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return ({ name }: { name: string }) => React.createElement(Text, { testID: 'star-icon' }, name);
});

const iconNames = () => screen.getAllByTestId('star-icon').map((node) => node.props.children);

describe('StarRating (display)', () => {
  it('shows filled, half and empty stars with an accessible label', async () => {
    await render(<StarRating value={3.5} />);
    expect(iconNames()).toEqual(['star', 'star', 'star', 'star-half', 'star-outline']);
    expect(screen.getByLabelText('Rated 3.5 out of 5')).toBeTruthy();
  });

  it('rounds to the nearest half star', async () => {
    await render(<StarRating value={4.3} />);
    expect(iconNames()).toEqual(['star', 'star', 'star', 'star', 'star-half']);
  });

  it('shows five empty stars when there are no ratings', async () => {
    await render(<StarRating value={0} />);
    expect(iconNames()).toEqual(Array(5).fill('star-outline'));
    expect(screen.getByLabelText('Not rated yet')).toBeTruthy();
  });

  it('is not pressable', async () => {
    await render(<StarRating value={2} />);
    expect(screen.queryByLabelText('Rate 3 stars')).toBeNull();
  });
});

describe('StarRating (interactive)', () => {
  it('reports the whole-number rating that was pressed', async () => {
    const onChange = jest.fn();
    await render(<StarRating value={0} onChange={onChange} />);
    await fireEvent.press(screen.getByLabelText('Rate 4 stars'));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('labels one star in the singular and marks the current rating as selected', async () => {
    await render(<StarRating value={2} onChange={() => {}} />);
    expect(screen.getByLabelText('Rate 1 star')).toBeTruthy();
    expect(screen.getByLabelText('Rate 2 stars').props.accessibilityState.selected).toBe(true);
    expect(iconNames()).toEqual(['star', 'star', 'star-outline', 'star-outline', 'star-outline']);
  });

  it('ignores presses while disabled', async () => {
    const onChange = jest.fn();
    await render(<StarRating value={0} onChange={onChange} disabled />);
    await fireEvent.press(screen.getByLabelText('Rate 5 stars'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
