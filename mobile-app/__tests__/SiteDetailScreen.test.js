import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import SiteDetailScreen from '../src/screens/SiteDetailScreen';
import * as locationsService from '../src/services/locationsService';
import { MOCK_LOCATIONS, MOCK_STATS_BY_LOCATION } from '../src/services/mockData';

describe('SiteDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders thresholds, highlights out-of-threshold readings, and shows timestamped history', async () => {
    const getSiteSpy = jest
      .spyOn(locationsService, 'getLocationById')
      .mockResolvedValue(MOCK_LOCATIONS[1]); // Salle Serveurs Lyon: 18-24 C, 35-55 %
    const getStatsSpy = jest
      .spyOn(locationsService, 'getLocationStats')
      .mockResolvedValue(MOCK_STATS_BY_LOCATION[2]['24h']); // reading 102 has temp 27.8 C (> 24 C)

    await render(
      <SiteDetailScreen route={{ params: { locationId: 2, initialPeriod: '24h' } }} />
    );

    await waitFor(() => {
      expect(screen.getByText('Salle Serveurs Lyon')).toBeTruthy();
    });

    expect(screen.getByText(/Température : 18 °C – 24 °C/)).toBeTruthy();
    expect(screen.getByText(/Humidité : 35 % – 55 %/)).toBeTruthy();
    expect(screen.getByTestId('readings-chart-container')).toBeTruthy();
    expect(screen.getByTestId('reading-alert-badge-102')).toBeTruthy();
    expect(screen.getByText(/2026-11-30 14:05 UTC/)).toBeTruthy();

    getSiteSpy.mockRestore();
    getStatsSpy.mockRestore();
  });

  test('switches period between 24h and 7j', async () => {
    const getSiteSpy = jest
      .spyOn(locationsService, 'getLocationById')
      .mockResolvedValue(MOCK_LOCATIONS[0]);
    const getStatsSpy = jest
      .spyOn(locationsService, 'getLocationStats')
      .mockImplementation(async (id, period) => MOCK_STATS_BY_LOCATION[id][period]);

    await render(
      <SiteDetailScreen route={{ params: { locationId: 1, initialPeriod: '24h' } }} />
    );

    await waitFor(() => {
      expect(screen.getByText('Entrepôt Nord')).toBeTruthy();
    });

    await fireEvent.press(screen.getByTestId('detail-period-7d'));

    await waitFor(() => {
      expect(getStatsSpy).toHaveBeenCalledWith(1, '7d');
    });

    getSiteSpy.mockRestore();
    getStatsSpy.mockRestore();
  });

  test('renders empty state when no readings exist for period', async () => {
    const getSiteSpy = jest
      .spyOn(locationsService, 'getLocationById')
      .mockResolvedValue(MOCK_LOCATIONS[0]);
    const getStatsSpy = jest
      .spyOn(locationsService, 'getLocationStats')
      .mockResolvedValue({
        locationId: 1,
        period: '24h',
        tempAvg: 0,
        tempMin: 0,
        tempMax: 0,
        humidityAvg: 0,
        humidityMin: 0,
        humidityMax: 0,
        readings: [],
      });

    await render(
      <SiteDetailScreen route={{ params: { locationId: 1, initialPeriod: '24h' } }} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('site-detail-empty')).toBeTruthy();
    });
    expect(screen.getByText('Aucune mesure enregistrée')).toBeTruthy();

    getSiteSpy.mockRestore();
    getStatsSpy.mockRestore();
  });
});
