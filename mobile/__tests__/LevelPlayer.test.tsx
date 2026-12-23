import React from 'react';
import { fireEvent, render, screen, act } from '@testing-library/react-native';
import { LevelPlayer } from '../src/components/game/LevelPlayer';
import { getLevel } from '../src/game/levels';
import { ThemeProvider } from '../src/theme/ThemeContext';

jest.mock('expo-router', () => ({ useRouter: () => ({ replace: jest.fn(), push: jest.fn() }), useFocusEffect: jest.fn() }));
jest.mock('../src/auth/AuthContext', () => ({ useAuth: () => ({ applyProgress: jest.fn() }) }));
const mockSaveProgress = jest.fn();
jest.mock('../src/api/endpoints', () => ({ gameApi: { saveProgress: (...a: unknown[]) => mockSaveProgress(...a) } }));
jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(() => Promise.resolve(null)), setItem: jest.fn() }));

const renderLevel = async () =>
  await render(<ThemeProvider><LevelPlayer levelId="arrays" topic="arrays" stages={getLevel('arrays')!} mode="story" /></ThemeProvider>);

beforeEach(() => { jest.useFakeTimers(); mockSaveProgress.mockReset(); });
afterEach(() => jest.useRealTimers());

test('wrong answers cost hearts, right answers move on, and finishing saves progress once with only id + mode', async () => {
  mockSaveProgress.mockResolvedValue({ success: true, xpAwarded: 100, leveledUp: false, xp: 100, level: 2, streak: 1, completedLevels: ['arrays'] });
  await renderLevel();
  expect(screen.getByLabelText('5 hearts left')).toBeTruthy();

  await fireEvent.press(screen.getByText('Continue'));                 // intro -> puzzle
  await fireEvent.press(screen.getByLabelText('Item 🍎'));              // wrong (index 0)
  expect(screen.getByLabelText('4 hearts left')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Item 🍇'));              // right (index 2)
  await act(async () => { jest.advanceTimersByTime(1000); });

  await fireEvent.press(screen.getByLabelText('5'));                    // wrong quiz answer
  expect(screen.getByLabelText('3 hearts left')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('4'));                    // right
  await act(async () => { jest.advanceTimersByTime(1000); });

  expect(await screen.findByText('Level complete!')).toBeTruthy();
  expect(await screen.findByText('+100 XP')).toBeTruthy();
  expect(mockSaveProgress).toHaveBeenCalledTimes(1);
  expect(mockSaveProgress).toHaveBeenCalledWith('arrays', 'story');
});

test('running out of hearts offers a restart', async () => {
  await renderLevel();
  await fireEvent.press(screen.getByText('Continue'));
  for (const label of ['Item 🍎', 'Item 🍌', 'Item 🍊']) await fireEvent.press(screen.getByLabelText(label));
  await fireEvent.press(screen.getByLabelText('Item 🍎'));
  await fireEvent.press(screen.getByLabelText('Item 🍌'));
  expect(screen.getByText('Out of hearts')).toBeTruthy();
  await fireEvent.press(screen.getByText('Try again'));
  expect(screen.getByText('What is an Array?')).toBeTruthy();
});
