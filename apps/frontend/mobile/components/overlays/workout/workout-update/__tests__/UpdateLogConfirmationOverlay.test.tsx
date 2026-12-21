import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '../../../../../utils/testUtils';

import { sampleWorkoutLogs } from '@cwt/mocks';
import { WorkoutLogResponse } from '@cwt/schema/workouts';
import type {
  WorkoutContextType,
  WorkoutLogDetailContextType,
} from '@cwt/context';
import type { WorkoutLibrarySlice, WorkoutDraftSlice } from '@cwt/state/stores';

import UpdateLogConfirmationOverlay from '../UpdateLogConfirmationOverlay';
import * as workoutsService from '../../../../../services/workoutsService';

// ---- Mocks for React Navigation and Context Hooks --//
const mockReplace = jest.fn();
const mockUseWorkoutContextMobile = jest.fn();
const mockUseWorkoutLogDetailContextMobile = jest.fn();
const mockUseAuthStore = jest.fn();
const mockUseWorkoutLibraryStore = jest.fn();
const mockUseWorkoutDraftStore = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    replace: mockReplace,
  }),
}));

jest.mock('@cwt/hooks', () => ({
  useWorkoutContextMobile: () => mockUseWorkoutContextMobile(),
  useWorkoutLogDetailContextMobile: () =>
    mockUseWorkoutLogDetailContextMobile(),
}));

// ---- Mocks for State Management Hooks --//
jest.mock('@cwt/state/stores', () => ({
  useAuthStore: (selector: unknown) => mockUseAuthStore(selector),
  useWorkoutLibraryStore: (selector: unknown) =>
    mockUseWorkoutLibraryStore(selector),
  useWorkoutDraftStore: (selector: unknown) =>
    mockUseWorkoutDraftStore(selector),
}));

let isUpdateOverlayOpened: boolean;
let setIsUpdateLogOverlayVisibleSpy: NonNullable<
  WorkoutContextType['mobileOverlayHandlers']
>['setIsUpdateLogOverlayVisible'];
let setWorkoutSpy: WorkoutLogDetailContextType['setWorkout'];
let workoutToSave: WorkoutLogResponse | null;
let updateWorkoutSpy: WorkoutLibrarySlice['updateWorkout'];
let session: { access_token: string } | null;
let setModeSpy: WorkoutDraftSlice['setMode'];

describe('UpdateLogConfirmationOverlay', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    isUpdateOverlayOpened = true;
    setIsUpdateLogOverlayVisibleSpy = jest.fn();
    setWorkoutSpy = jest.fn();
    workoutToSave = sampleWorkoutLogs[0];
    updateWorkoutSpy = jest.fn();
    session = { access_token: 'test-token' };
    setModeSpy = jest.fn();

    mockUseWorkoutContextMobile.mockReturnValue({
      mobileOverlayHandlers: {
        isUpdateLogOverlayVisible: isUpdateOverlayOpened,
        setIsUpdateLogOverlayVisible: setIsUpdateLogOverlayVisibleSpy,
      },
    });

    mockUseWorkoutLogDetailContextMobile.mockReturnValue({
      setWorkout: setWorkoutSpy,
    });

    mockUseAuthStore.mockImplementation((selector: any) => {
      const mockState = { session };
      return typeof selector === 'function' ? selector(mockState) : mockState;
    });

    mockUseWorkoutLibraryStore.mockImplementation((selector: any) => {
      const mockState = { updateWorkout: updateWorkoutSpy };
      return typeof selector === 'function' ? selector(mockState) : mockState;
    });

    mockUseWorkoutDraftStore.mockImplementation((selector: any) => {
      const mockState = {
        setMode: setModeSpy,
        workoutToSave: workoutToSave,
      };
      return typeof selector === 'function' ? selector(mockState) : mockState;
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders when isUpdateLogOverlayVisible is true', () => {
    render(<UpdateLogConfirmationOverlay />);

    const title = screen.getByText(/Save Changes\?/i);
    const message = screen.getByText(
      /Do you want to save the updates to this workout log?/i,
    );

    expect(title).toBeOnTheScreen();
    expect(message).toBeOnTheScreen();
  });

  it('updates the workout, sets detail workout state, and navigates workout detail screen on success', async () => {
    const updateWorkoutLogSpy = jest
      .spyOn(workoutsService, 'updateWorkoutLog')
      .mockResolvedValueOnce(workoutToSave);

    render(<UpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText(/^Save$/i, { exact: true }));

    await waitFor(() => {
      expect(updateWorkoutLogSpy).toHaveBeenCalledWith(
        'test-token',
        JSON.stringify(sampleWorkoutLogs[0]),
      );
      expect(updateWorkoutSpy).toHaveBeenCalledWith(sampleWorkoutLogs[0]);
      expect(setWorkoutSpy).toHaveBeenCalledWith(workoutToSave);
      expect(setModeSpy).toHaveBeenCalledWith('read');
      expect(mockReplace).toHaveBeenCalledWith('WorkoutDetails');
    });
  });

  it('logs an error and does not render overlay if workoutToSave is null', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    workoutToSave = null;

    render(<UpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText(/^Save$/, { exact: true }));

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error: Cannot find log');
    });
  });

  it('logs an error and does not update state when the API call fails', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const updateWorkoutLogSpy = jest
      .spyOn(workoutsService, 'updateWorkoutLog')
      .mockRejectedValueOnce(new Error('Update log failed'));

    render(<UpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText(/^Save$/, { exact: true }));

    await waitFor(() => {
      expect(updateWorkoutLogSpy).toHaveBeenCalledWith(
        'test-token',
        JSON.stringify(sampleWorkoutLogs[0]),
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error updating log:',
        expect.any(Error),
      );
    });

    expect(updateWorkoutSpy).not.toHaveBeenCalled();
    expect(setWorkoutSpy).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('logs an error and does not call the API when there is no session', async () => {
    session = null;
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const updateWorkoutLogSpy = jest.spyOn(workoutsService, 'updateWorkoutLog');

    render(<UpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText(/^Save$/, { exact: true }));

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error: Session not found');
    });

    expect(updateWorkoutLogSpy).not.toHaveBeenCalled();
    expect(updateWorkoutSpy).not.toHaveBeenCalled();
    expect(setWorkoutSpy).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
