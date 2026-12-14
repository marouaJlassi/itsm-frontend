import { render, screen } from '@testing-library/react';
import { Badge, errMsg, initials, label } from './ui';

describe('ui helpers', () => {
  it('label() humanises enum values', () => expect(label('IN_PROGRESS')).toBe('In progress'));
  it('initials()', () => { expect(initials('Jane Q Doe')).toBe('JQ'); expect(initials(undefined)).toBe('?'); });
  it('errMsg()', () => {
    expect(errMsg({ response: { data: { message: ['a', 'b'] } } })).toBe('a, b');
    expect(errMsg({})).toBe('Something went wrong.');
  });
  it('Badge renders', () => {
    render(<Badge value="CRITICAL" />);
    expect(screen.getByText('Critical')).toHaveClass('b-CRITICAL');
  });
});