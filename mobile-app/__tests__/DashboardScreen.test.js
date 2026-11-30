import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import DashboardScreen from '../src/screens/DashboardScreen';
import * as locationsService from '../src/services/locationsService';
import { MOCK_LOCATIONS, MOCK_STATS_BY_LOCATION } from '../src/services/mockData';

describe('DashboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders site cards with OK and Alerte badges and navigates on click', async () => {
    const getLocationsSpy = jest
      .spyOn(locationsService, 'getLocations')
      .mockResolvedValue(MOCK_LOCATIONS);
    const getStatsSpy = jest
      .spyOn(locationsService, 'getLocationStats')
      .mockImplementation(async (id, period) => MOCK_STATS_BY_LOCATION[id][period]);

    const mockNavigation = { navigate: jest.fn() };

    await render(<DashboardScreen navigation={mockNavigation} />);

    await waitFor(() => {
      expect(screen.getByText('Entrepôt Nord')).toBeTruthy();
      expect(screen.getByText('Salle Serveurs Lyon')).toBeTruthy();
    });

    expect(screen.getByText('OK')).toBeTruthy();
    expect(screen.getByText('Alerte')).toBeTruthy();
    expect(screen.getByText('21.4 °C')).toBeTruthy();
    expect(screen.getByText('27.8 °C')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('site-card-2'));

    expect(mockNavigation.navigate).toHaveBeenCalledWith('SiteDetail', {
      locationId: 2,
      locationName: 'Salle Serveurs Lyon',
      initialPeriod: '24h',
    });

    getLocationsSpy.mockRestore();
    getStatsSpy.mockRestore();
  });

  test('switches period between 24h and 7j and reloads stats', async () => {
    const getLocationsSpy = jest
      .spyOn(locationsService, 'getLocations')
      .mockResolvedValue(MOCK_LOCATIONS);
    const getStatsSpy = jest
      .spyOn(locationsService, 'getLocationStats')
      .mockImplementation(async (id, period) => MOCK_STATS_BY_LOCATION[id][period]);

    await render(<DashboardScreen navigation={{ navigate: jest.fn() }} />);

    await waitFor(() => {
      expect(screen.getByText(/Moy\. 24h : 20\.8 °C/)).toBeTruthy();
    });

    await fireEvent.press(screen.getByTestId('period-button-7d'));

    await waitFor(() => {
      expect(getStatsSpy).toHaveBeenCalledWith(1, '7d');
      expect(screen.getByText(/Moy\. 7j : 20\.1 °C/)).toBeTruthy();
    });

    getLocationsSpy.mockRestore();
    getStatsSpy.mockRestore();
  });

  test('displays error state and retries when API fails', async () => {
    const getLocationsSpy = jest
      .spyOn(locationsService, 'getLocations')
      .mockRejectedValueOnce(new Error('Network Error'))
      .mockResolvedValueOnce(MOCK_LOCATIONS);
    const getStatsSpy = jest
      .spyOn(locationsService, 'getLocationStats')
      .mockResolvedValue(MOCK_STATS_BY_LOCATION[1]['24h']);

    await render(<DashboardScreen navigation={{ navigate: jest.fn() }} />);

    await waitFor(() => {
      expect(screen.getByTestId('dashboard-error')).toBeTruthy();
    });

    await fireEvent.press(screen.getByText('Réessayer'));

    await waitFor(() => {
      expect(screen.getByText('Entrepôt Nord')).toBeTruthy();
    });

    getLocationsSpy.mockRestore();
    getStatsSpy.mockRestore();
  });
});
