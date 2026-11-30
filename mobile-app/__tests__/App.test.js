import React from 'react';
import { render, screen } from '@testing-library/react-native';
import App from '../App';

describe('App', () => {
  test('renders initial IoT Multi-Site Monitor screen', async () => {
    await render(<App />);
    expect(screen.getByText('IoT Multi-Site Monitor')).toBeTruthy();
    expect(screen.getByText(/API: http:\/\/10\.0\.2\.2:5000/)).toBeTruthy();
  });
});
